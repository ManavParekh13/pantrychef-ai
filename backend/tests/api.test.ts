import { describe, it, before } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import './setupEnv';
import app from '../src/app';

const api = () => request(app);

describe('API', () => {
  let token = '';
  let demoToken = '';
  const auth = () => ({ Authorization: `Bearer ${token}` });
  const email = `tester_${Date.now()}@example.com`;

  before(async () => {
    const res = await api().post('/api/auth/register').send({ name: 'Tester', email, password: 'correct horse battery' });
    assert.equal(res.status, 201);
    token = res.body.token;
    const demo = await api().post('/api/auth/demo-login');
    assert.equal(demo.status, 200);
    demoToken = demo.body.token;
  });

  describe('health', () => {
    it('GET /api/health returns ok', async () => {
      const res = await api().get('/api/health');
      assert.equal(res.status, 200);
      assert.equal(res.body.status, 'ok');
    });
  });

  describe('auth', () => {
    it('rejects registration with missing fields', async () => {
      const res = await api().post('/api/auth/register').send({ email: 'x@example.com' });
      assert.equal(res.status, 400);
    });

    it('rejects a duplicate email', async () => {
      const res = await api().post('/api/auth/register').send({ name: 'Dup', email, password: 'whatever123' });
      assert.equal(res.status, 400);
    });

    it('logs in with the right password and not with a wrong one', async () => {
      const ok = await api().post('/api/auth/login').send({ email, password: 'correct horse battery' });
      assert.equal(ok.status, 200);
      assert.ok(ok.body.token);
      assert.equal(ok.body.user.passwordHash, undefined);
      const bad = await api().post('/api/auth/login').send({ email, password: 'wrong' });
      assert.equal(bad.status, 401);
    });

    it('GET /api/auth/me needs a valid token', async () => {
      assert.equal((await api().get('/api/auth/me')).status, 401);
      assert.equal((await api().get('/api/auth/me').set('Authorization', 'Bearer not-a-jwt')).status, 401);
      const me = await api().get('/api/auth/me').set(auth());
      assert.equal(me.status, 200);
      assert.equal(me.body.user.email, email);
      assert.ok(Array.isArray(me.body.preferences.diet));
    });
  });

  describe('pantry', () => {
    let itemId = '';

    it('requires auth', async () => {
      assert.equal((await api().get('/api/pantry')).status, 401);
    });

    it('validates required fields', async () => {
      const res = await api().post('/api/pantry').set(auth()).send({ ingredientName: 'Rice' });
      assert.equal(res.status, 400);
    });

    it('adds, lists, updates and deletes an item', async () => {
      const expiry = new Date(Date.now() + 2 * 86400000).toISOString();
      const add = await api().post('/api/pantry').set(auth())
        .send({ ingredientName: 'Spinach', quantity: 1, unit: 'bunch', category: 'Vegetables', expiryDate: expiry });
      assert.equal(add.status, 201);
      itemId = add.body.item.id;
      assert.equal(add.body.item.status, 'Expiring Soon');

      const list = await api().get('/api/pantry').set(auth());
      assert.equal(list.status, 200);
      assert.ok(list.body.items.some((i: any) => i.id === itemId));
      assert.equal(list.body.summary.expiringSoonCount, 1);

      const upd = await api().put(`/api/pantry/${itemId}`).set(auth()).send({ quantity: 3 });
      assert.equal(upd.status, 200);
      assert.equal(upd.body.item.quantity, 3);

      const del = await api().delete(`/api/pantry/${itemId}`).set(auth());
      assert.equal(del.status, 200);
      const after = await api().get('/api/pantry').set(auth());
      assert.ok(!after.body.items.some((i: any) => i.id === itemId));
    });

    it('returns 404 for an item that is not yours', async () => {
      const demoPantry = await api().get('/api/pantry').set('Authorization', `Bearer ${demoToken}`);
      const demoItemId = demoPantry.body.items[0].id;
      assert.equal((await api().put(`/api/pantry/${demoItemId}`).set(auth()).send({ quantity: 9 })).status, 404);
      assert.equal((await api().delete(`/api/pantry/${demoItemId}`).set(auth())).status, 404);
    });

    it('filters by search text', async () => {
      const res = await api().get('/api/pantry?search=paneer').set('Authorization', `Bearer ${demoToken}`);
      assert.equal(res.status, 200);
      assert.ok(res.body.items.length >= 1);
      assert.ok(res.body.items.every((i: any) => /paneer/i.test(i.ingredientName + i.category + (i.notes || ''))));
    });
  });

  describe('recommendations', () => {
    it('returns tiers sorted by score, excluding allergens', async () => {
      const res = await api().post('/api/recommendations').set('Authorization', `Bearer ${demoToken}`).send({ allergies: ['Paneer'] });
      assert.equal(res.status, 200);
      const all = res.body.allRecommendations;
      assert.ok(all.length > 0);
      for (let i = 1; i < all.length; i++) assert.ok(all[i - 1].score >= all[i].score || all[i - 1].tier === 'CREATIVE_FALLBACK');
      assert.ok(all.every((r: any) => !r.recipe.ingredients.some((ing: any) => /paneer/i.test(ing.name))));
      assert.equal(res.body.summary.totalRecommendations, all.length);
    });

    it('works for a user with an empty pantry', async () => {
      const res = await api().post('/api/recommendations').set(auth()).send({});
      assert.equal(res.status, 200);
      assert.equal(res.body.highMatches.length, 0);
      assert.ok(res.body.allRecommendations.every((r: any) => r.pantryIngredientsUsed.length === 0 || r.tier === 'CREATIVE_FALLBACK'));
    });
  });

  describe('recipes', () => {
    it('lists recipes and filters by cuisine', async () => {
      const res = await api().get('/api/recipes?cuisine=Indian');
      assert.equal(res.status, 200);
      assert.ok(res.body.count > 0);
      assert.ok(res.body.recipes.every((r: any) => r.cuisine === 'Indian'));
    });

    it('returns detail with scaled servings', async () => {
      const base = await api().get('/api/recipes/rec_paneer_tikka').set('Authorization', `Bearer ${demoToken}`);
      const scaled = await api().get('/api/recipes/rec_paneer_tikka?servings=4').set('Authorization', `Bearer ${demoToken}`);
      assert.equal(scaled.status, 200);
      assert.equal(scaled.body.recipe.servings, 4);
      const ratio = scaled.body.recipe.ingredients[0].quantity / base.body.recipe.ingredients[0].quantity;
      assert.equal(ratio, 4 / base.body.recipe.servings);
      assert.ok(Array.isArray(scaled.body.tutorialVideos));
    });

    it('404s for an unknown recipe', async () => {
      assert.equal((await api().get('/api/recipes/does_not_exist')).status, 404);
    });
  });

  describe('favorites', () => {
    it('toggles a favourite on and off', async () => {
      const on = await api().post('/api/favorites/toggle').set(auth()).send({ recipeId: 'rec_veg_pulao' });
      assert.equal(on.body.isFavorite, true);
      const list = await api().get('/api/favorites').set(auth());
      assert.ok(list.body.favorites.some((r: any) => r.id === 'rec_veg_pulao'));
      const off = await api().post('/api/favorites/toggle').set(auth()).send({ recipeId: 'rec_veg_pulao' });
      assert.equal(off.body.isFavorite, false);
    });

    it('requires a recipeId', async () => {
      assert.equal((await api().post('/api/favorites/toggle').set(auth()).send({})).status, 400);
    });
  });

  describe('grocery', () => {
    it('adds, completes, consolidates and deletes items', async () => {
      const a = await api().post('/api/grocery').set(auth()).send({ ingredientName: 'Lentils', quantity: 1, unit: 'kg' });
      assert.equal(a.status, 201);
      await api().post('/api/grocery').set(auth()).send({ ingredientName: 'lentils ', quantity: 2, unit: 'kg' });

      const upd = await api().put(`/api/grocery/${a.body.item.id}`).set(auth()).send({ completed: true });
      assert.equal(upd.body.item.completed, true);

      const list = await api().get('/api/grocery').set(auth());
      assert.equal(list.body.summary.totalItems, 2);
      assert.equal(list.body.summary.completedCount, 1);

      const opt = await api().post('/api/grocery/optimize').set(auth());
      const lentils = opt.body.optimizedItems.filter((i: any) => i.ingredientName.trim().toLowerCase() === 'lentils');
      assert.equal(lentils.length, 1);
      assert.equal(lentils[0].quantity, 3);

      assert.equal((await api().delete(`/api/grocery/${a.body.item.id}`).set(auth())).status, 200);
      assert.equal((await api().delete(`/api/grocery/${a.body.item.id}`).set(auth())).status, 404);
    });

    it('imports missing ingredients from a recipe', async () => {
      const res = await api().post('/api/grocery/import-from-recipe').set(auth())
        .send({ recipeId: 'rec_paneer_tikka', missingIngredients: ['Paneer', 'Curd (Yogurt)'] });
      assert.equal(res.status, 201);
      assert.equal(res.body.items.length, 2);
    });
  });

  describe('meal plan', () => {
    it('validates, adds and deletes an entry', async () => {
      assert.equal((await api().post('/api/meal-plan').set(auth()).send({ mealType: 'Lunch' })).status, 400);
      const add = await api().post('/api/meal-plan').set(auth())
        .send({ date: new Date().toISOString(), mealType: 'Lunch', recipeId: 'rec_veg_pulao' });
      assert.equal(add.status, 201);
      assert.equal(add.body.plan.recipe.id, 'rec_veg_pulao');
      assert.equal((await api().delete(`/api/meal-plan/${add.body.plan.id}`).set(auth())).status, 200);
    });

    it('generates a 7-day plan with 3 meals a day', async () => {
      const res = await api().post('/api/meal-plan/generate').set(auth());
      assert.equal(res.status, 200);
      assert.equal(res.body.schedule.length, 21);
    });
  });

  describe('sustainability', () => {
    it('logs a cooked meal and updates the metrics', async () => {
      const before = await api().get('/api/sustainability/metrics').set(auth());
      assert.equal(before.status, 200);
      const log = await api().post('/api/sustainability/log-cook').set(auth())
        .send({ recipeId: 'rec_veg_pulao', ingredientsUsed: ['Rice', 'Onion'] });
      assert.equal(log.status, 201);
      assert.equal(log.body.updatedMetrics.recipesCookedCount, before.body.recipesCookedCount + 1);
      assert.equal(log.body.updatedMetrics.totalIngredientsSaved, before.body.totalIngredientsSaved + 2);
    });

    it('requires a recipeId', async () => {
      assert.equal((await api().post('/api/sustainability/log-cook').set(auth()).send({})).status, 400);
    });
  });

  describe('preferences', () => {
    it('reads and updates preferences', async () => {
      const upd = await api().put('/api/preferences').set(auth()).send({ diet: ['Vegan'], allergies: ['Soy'] });
      assert.equal(upd.status, 200);
      const get = await api().get('/api/preferences').set(auth());
      assert.deepEqual(get.body.diet, ['Vegan']);
      assert.deepEqual(get.body.allergies, ['Soy']);
    });
  });

  describe('data integrity', () => {
    it('ignores attempts to reassign a pantry item to another user', async () => {
      const add = await api().post('/api/pantry').set(auth()).send({ ingredientName: 'Carrot', quantity: 2, unit: 'pcs' });
      const id = add.body.item.id;
      const upd = await api().put(`/api/pantry/${id}`).set(auth()).send({ userId: 'usr_manav_demo_101', id: 'hijack', quantity: 5 });
      assert.equal(upd.status, 200);
      assert.equal(upd.body.item.id, id);
      assert.equal(upd.body.item.userId, add.body.item.userId);
      const mine = await api().get('/api/pantry').set(auth());
      assert.ok(mine.body.items.some((i: any) => i.id === id && i.quantity === 5));
    });

    it('derives pantry status from the expiry date', async () => {
      const past = new Date(Date.now() - 86400000).toISOString();
      const add = await api().post('/api/pantry').set(auth()).send({ ingredientName: 'Old Bread', quantity: 1, unit: 'loaf', expiryDate: past });
      assert.equal(add.body.item.status, 'Expired');
      const upd = await api().put(`/api/pantry/${add.body.item.id}`).set(auth())
        .send({ expiryDate: new Date(Date.now() + 10 * 86400000).toISOString() });
      assert.equal(upd.body.item.status, 'Fresh');
    });

    it('rejects a non-positive quantity and an invalid expiry date', async () => {
      assert.equal((await api().post('/api/pantry').set(auth()).send({ ingredientName: 'Rice', quantity: -1, unit: 'kg' })).status, 400);
      assert.equal((await api().post('/api/pantry').set(auth()).send({ ingredientName: 'Rice', quantity: 1, unit: 'kg', expiryDate: 'soon' })).status, 400);
    });

    it('starts a new account with zero impact metrics (no padded numbers)', async () => {
      const fresh = await api().post('/api/auth/register').send({ name: 'Fresh', email: `fresh_${Date.now()}@example.com`, password: 'longenough1' });
      const res = await api().get('/api/sustainability/metrics').set('Authorization', `Bearer ${fresh.body.token}`);
      assert.equal(res.body.recipesCookedCount, 0);
      assert.equal(res.body.totalIngredientsSaved, 0);
      assert.equal(res.body.totalWasteAvoidedCost, 0);
    });

    it('keeps AI-generated recipes private to the user who generated them', async () => {
      const gen = await api().post('/api/recipes/generate').set(auth()).send({ availableIngredients: ['Carrot', 'Onion'] });
      assert.equal(gen.status, 201);
      const id = gen.body.recipe.id;
      assert.equal((await api().get(`/api/recipes/${id}`).set(auth())).status, 200);
      assert.equal((await api().get(`/api/recipes/${id}`).set('Authorization', `Bearer ${demoToken}`)).status, 404);
      const demoList = await api().get('/api/recipes').set('Authorization', `Bearer ${demoToken}`);
      assert.ok(!demoList.body.recipes.some((r: any) => r.id === id));
    });

    it('requires auth for recommendations and recipe generation', async () => {
      assert.equal((await api().post('/api/recommendations').send({})).status, 401);
      assert.equal((await api().post('/api/recipes/generate').send({})).status, 401);
    });

    it('404s when favouriting or logging an unknown recipe', async () => {
      assert.equal((await api().post('/api/favorites/toggle').set(auth()).send({ recipeId: 'nope' })).status, 404);
      assert.equal((await api().post('/api/sustainability/log-cook').set(auth()).send({ recipeId: 'nope' })).status, 404);
    });
  });

  describe('youtube', () => {
    it('returns curated videos when no API key is set', async () => {
      const res = await api().get('/api/youtube/search?q=paneer');
      assert.equal(res.status, 200);
      assert.ok(res.body.videos.length > 0);
    });
  });
});

describe('production hardening', () => {
  it('health reports db, version and store', async () => {
    const res = await request(app).get('/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.db, 'ok');
    assert.ok(res.body.version);
    assert.equal(res.body.store, 'postgres' === process.env.DATA_STORE ? 'postgres' : 'memory');
  });

  it('only allows the configured frontend origin via CORS', async () => {
    const ok = await request(app).get('/api/health').set('Origin', 'http://localhost:3000');
    assert.equal(ok.headers['access-control-allow-origin'], 'http://localhost:3000');
    const bad = await request(app).get('/api/health').set('Origin', 'https://evil.example');
    assert.equal(bad.headers['access-control-allow-origin'], undefined);
  });

  it('no longer accepts the x-demo-user-id header as authentication', async () => {
    const res = await request(app).get('/api/pantry').set('x-demo-user-id', 'usr_manav_demo_101');
    assert.equal(res.status, 401);
  });

  it('returns JSON 404 for unknown API routes', async () => {
    const res = await request(app).get('/api/nope');
    assert.equal(res.status, 404);
    assert.equal(res.body.error, 'Not found.');
  });
});
