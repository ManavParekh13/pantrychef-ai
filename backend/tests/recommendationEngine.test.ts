import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { RecommendationEngine } from '../src/services/recommendationEngine';
import { ingredientNamesMatch, mentionsAllergen } from '../src/services/ingredientMatcher';
import { DietaryPreferences, PantryItemRecord, RecipeModel } from '../src/types';

const DAY = 24 * 60 * 60 * 1000;

const prefs = (overrides: Partial<DietaryPreferences> = {}): DietaryPreferences => ({
  diet: [],
  allergies: [],
  cuisines: [],
  skillLevel: 'Intermediate',
  budget: 'Medium',
  defaultServings: 2,
  preferredCookingTime: 30,
  spicePreference: 'Medium',
  macroFocus: 'Balanced',
  ...overrides,
});

let seq = 0;
const pantry = (name: string, daysToExpiry = 30, unit = 'pcs'): PantryItemRecord => ({
  id: `p_${++seq}`,
  userId: 'u1',
  ingredientName: name,
  quantity: 1,
  unit,
  category: 'Other',
  expiryDate: new Date(Date.now() + daysToExpiry * DAY),
  status: 'Fresh',
  createdAt: new Date(),
  updatedAt: new Date(),
});

const recipe = (overrides: Partial<RecipeModel> = {}): RecipeModel => ({
  id: 'r1',
  title: 'Test Curry',
  description: 'A test recipe',
  cuisine: 'Indian',
  difficulty: 'Beginner',
  prepTime: 10,
  cookTime: 10,
  servings: 2,
  estimatedCost: 100,
  calories: 300,
  imageUrl: '',
  nutrition: { calories: 300, protein: 10, carbs: 30, fat: 10, fiber: 3, sugar: 2 },
  ingredients: [
    { name: 'Paneer', quantity: 200, unit: 'g' },
    { name: 'Tomatoes', quantity: 2, unit: 'pcs' },
    { name: 'Onion', quantity: 1, unit: 'pcs' },
    { name: 'Lemon Juice', quantity: 1, unit: 'tbsp', optional: true },
  ],
  instructions: [{ step: 1, instruction: 'Cook.' }],
  substitutions: [],
  tags: ['Vegetarian'],
  ...overrides,
});

const score = (r: RecipeModel, items: PantryItemRecord[], p = prefs(), req = {}, fav = false) =>
  RecommendationEngine.scoreRecipe(r, items, req, p, fav);

describe('pantry match scoring', () => {
  it('uses every required ingredient from a full pantry and lands in HIGH_MATCH', () => {
    const res = score(recipe(), [pantry('Paneer'), pantry('Tomatoes'), pantry('Onion')]);
    assert.deepEqual(res.pantryIngredientsUsed, ['Paneer', 'Tomatoes', 'Onion']);
    assert.deepEqual(res.missingIngredients, []);
    assert.equal(res.tier, 'HIGH_MATCH');
    assert.ok((res.matchReasons).includes('Uses 3 of 3 required ingredients already in your pantry'));
  });

  it('lists exactly the missing required ingredients and ignores optional ones', () => {
    const res = score(recipe(), [pantry('Paneer')]);
    assert.deepEqual(res.pantryIngredientsUsed, ['Paneer']);
    assert.deepEqual(res.missingIngredients, ['Tomatoes', 'Onion']);
    assert.ok(!(res.missingIngredients).includes('Lemon Juice'));
  });

  it('scores strictly higher when more of the recipe is in the pantry', () => {
    const none = score(recipe(), []).score;
    const one = score(recipe(), [pantry('Paneer')]).score;
    const all = score(recipe(), [pantry('Paneer'), pantry('Tomatoes'), pantry('Onion')]).score;
    assert.ok(one > none);
    assert.ok(all > one);
  });

  it('handles an empty pantry: everything missing, no pantry reason, score still in range', () => {
    const res = score(recipe(), []);
    assert.deepEqual(res.pantryIngredientsUsed, []);
    assert.deepEqual(res.missingIngredients, ['Paneer', 'Tomatoes', 'Onion']);
    assert.equal(res.matchReasons.some(r => r.startsWith('Uses ')), false);
    assert.ok(res.score >= 0);
    assert.ok(res.score <= 100);
    assert.notEqual(res.tier, 'HIGH_MATCH');
  });

  it('handles a recipe whose ingredients are all optional without dividing by zero', () => {
    const res = score(recipe({ ingredients: [{ name: 'Salt', quantity: 1, unit: 'pinch', optional: true }] }), []);
    assert.equal(Number.isFinite(res.score), true);
    assert.deepEqual(res.missingIngredients, []);
  });

  it('matches regardless of unknown or mismatched units', () => {
    const res = score(recipe(), [pantry('Paneer', 30, 'handful'), pantry('Tomatoes', 30, '???'), pantry('Onion', 30, '')]);
    assert.deepEqual(res.missingIngredients, []);
  });

  it('does not let a blank pantry entry match every ingredient', () => {
    const res = score(recipe(), [pantry('   ')]);
    assert.deepEqual(res.pantryIngredientsUsed, []);
  });

  it('caps the score at 100 and floors it at 0', () => {
    const best = score(recipe({ tags: ['Vegetarian', 'High Protein'] }), [pantry('Paneer', 1), pantry('Tomatoes', 2), pantry('Onion', 1)], prefs({ cuisines: ['Indian'] }), {}, true);
    assert.ok(best.score <= 100);
    const worst = score(recipe(), [], prefs({ allergies: ['Paneer'] }));
    assert.equal(worst.score, 0);
  });
});

describe('ingredient name matching', () => {
  ([
    ['Tomatoes', 'Tomato', true],
    ['Basmati Rice', 'Rice', true],
    ['Curd (Yogurt)', 'Greek Yogurt', true],
    ['Capsicum (Bell Pepper)', 'Capsicum', true],
    ['Wheat Flour (Atta)', 'Wheat Flour (Atta) / Pasta', true],
    ['Unsalted Butter', 'Salt', false],
    ['Milk', 'Coconut', false],
    ['', 'Onion', false],
    ['  ', 'Onion', false],
  ] as const).forEach(([a, b, expected]) => {
    it(`${JSON.stringify(a)} vs ${JSON.stringify(b)} -> ${expected}`, () => {
      assert.equal(ingredientNamesMatch(a, b), expected);
    });
  });
});

describe('expiry urgency', () => {
  it('reports items expiring within 3 days and rewards using them', () => {
    const fresh = score(recipe(), [pantry('Paneer', 30), pantry('Tomatoes', 30), pantry('Onion', 30)]);
    const urgent = score(recipe(), [pantry('Paneer', 1), pantry('Tomatoes', 2), pantry('Onion', 30)]);
    assert.equal((urgent.expiringIngredientsUsed).length, 2);
    assert.match(urgent.expiringIngredientsUsed[0], /^Paneer \(\d+d left\)$/);
    assert.ok(urgent.score > fresh.score);
  });

  it('does not count already-expired items as rescues', () => {
    const res = score(recipe(), [pantry('Paneer', -2), pantry('Tomatoes'), pantry('Onion')]);
    assert.deepEqual(res.expiringIngredientsUsed, []);
  });
});

describe('dietary filters and allergies', () => {
  it('hard-excludes a recipe containing a user allergen (score 0)', () => {
    const res = score(recipe(), [pantry('Paneer')], prefs({ allergies: ['paneer'] }));
    assert.equal(res.score, 0);
  });

  it('catches plural allergens against singular ingredient names', () => {
    const r = recipe({ ingredients: [{ name: 'Peanut Butter', quantity: 2, unit: 'tbsp' }] });
    assert.equal(score(r, [], prefs({ allergies: ['Peanuts'] })).score, 0);
    assert.equal(mentionsAllergen('peanut butter', 'Peanuts'), true);
  });

  it('request-level allergies override saved preferences', () => {
    const res = score(recipe(), [], prefs({ allergies: [] }), { allergies: ['Onion'] });
    assert.equal(res.score, 0);
  });

  it('penalises a meat recipe for a vegetarian user', () => {
    const meat = recipe({ tags: ['Meat'] });
    const veg = recipe({ tags: ['Vegetarian'] });
    const items = [pantry('Paneer')];
    const p = prefs({ diet: ['Vegetarian'] });
    assert.ok(score(veg, items, p).score - score(meat, items, p).score >= 12);
  });

  it('penalises a dairy recipe for a vegan user', () => {
    const dairy = recipe({ tags: ['Dairy'] });
    const vegan = recipe({ tags: ['Vegan'] });
    const p = prefs({ diet: ['Vegan'] });
    assert.ok(score(dairy, [], p).score < score(vegan, [], p).score);
  });
});

describe('other factors and tiers', () => {
  it('penalises recipes far over the time limit', () => {
    const quick = score(recipe(), [], prefs(), { timeLimit: 30 });
    const slow = score(recipe({ prepTime: 40, cookTime: 40 }), [], prefs(), { timeLimit: 30 });
    assert.ok(slow.score < quick.score);
  });

  it('penalises advanced recipes for beginners', () => {
    const p = prefs({ skillLevel: 'Beginner' });
    assert.ok(score(recipe({ difficulty: 'Advanced' }), [], p).score < score(recipe(), [], p).score);
  });

  it('adds a favourites reason', () => {
    const res = score(recipe(), [], prefs(), {}, true);
    assert.ok((res.matchReasons).includes('Matches your favorited recipes and cooking style'));
  });

  it('assigns tiers by the 80 / 50 thresholds', () => {
    for (const items of [[], [pantry('Paneer')], [pantry('Paneer'), pantry('Tomatoes'), pantry('Onion')]]) {
      const res = score(recipe(), items);
      const expected = res.score >= 80 ? 'HIGH_MATCH' : res.score >= 50 ? 'PARTIAL_MATCH' : 'CREATIVE_FALLBACK';
      assert.equal(res.tier, expected);
    }
  });
});
