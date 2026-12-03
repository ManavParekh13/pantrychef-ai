import { describe, it, before, afterEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import './setupEnv';
import app from '../src/app';
import { aiService, FALLBACK_TAG, AI_TAG } from '../src/ai/aiService';
import { geminiClient } from '../src/ai/geminiClient';

const validRecipe = {
  title: 'Spinach Dal',
  description: 'A quick lentil curry with spinach and cumin.',
  cuisine: 'Indian',
  difficulty: 'Beginner',
  prepTime: 10,
  cookTime: 20,
  servings: 2,
  estimatedCost: 90,
  nutrition: { calories: 320, protein: 16, carbs: 40, fat: 8, fiber: 9, sugar: 3, sodium: 400 },
  ingredients: [
    { name: 'Toor Dal', quantity: 150, unit: 'g', category: 'Pulses' },
    { name: 'Spinach', quantity: 1, unit: 'bunch', category: 'Vegetables' }
  ],
  instructions: [{ step: 1, instruction: 'Pressure cook the dal.', timerSeconds: 600 }],
  substitutions: [],
  tags: ['Vegetarian']
};

// Smallest valid PNG signature + padding; the model is mocked, so content does not matter.
const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(64)]);
const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(64)]);

const withKey = () => { process.env.GEMINI_API_KEY = 'test-key-not-real'; };

afterEach(() => {
  mock.restoreAll();
  process.env.GEMINI_API_KEY = '';
});

describe('aiService.generateRecipe', () => {
  it('uses the labelled rule-based fallback when no key is configured, without calling the model', async () => {
    const call = mock.method(geminiClient, 'generateJson', async () => validRecipe);
    const res = await aiService.generateRecipe({ availableIngredients: ['Onion', 'Potato'] });
    assert.equal(res.source, 'fallback');
    assert.match(res.fallbackReason!, /GEMINI_API_KEY/);
    assert.ok(res.recipe.tags.includes(FALLBACK_TAG));
    assert.equal(call.mock.callCount(), 0);
  });

  it('returns the model recipe, tagged AI Generated, when it validates', async () => {
    withKey();
    const call = mock.method(geminiClient, 'generateJson', async () => validRecipe);
    const res = await aiService.generateRecipe({ availableIngredients: ['Spinach'] }, ['Peanuts'], ['Vegetarian']);
    assert.equal(res.source, 'ai');
    assert.equal(res.recipe.title, 'Spinach Dal');
    assert.ok(res.recipe.tags.includes(AI_TAG));
    assert.ok(!res.recipe.tags.includes(FALLBACK_TAG));
    const prompt = (call.mock.calls[0].arguments[0] as Array<{ text: string }>)[0].text;
    assert.match(prompt, /Spinach/);
    assert.match(prompt, /NEVER include these allergens.*Peanuts/);
  });

  it('falls back when the model output does not match the schema', async () => {
    withKey();
    mock.method(geminiClient, 'generateJson', async () => ({ title: 'x' }));
    const res = await aiService.generateRecipe({ availableIngredients: ['Onion'] });
    assert.equal(res.source, 'fallback');
    assert.match(res.fallbackReason!, /schema validation/);
  });

  it('falls back when the model ignores an allergy', async () => {
    withKey();
    mock.method(geminiClient, 'generateJson', async () => ({
      ...validRecipe,
      ingredients: [...validRecipe.ingredients, { name: 'Roasted Peanuts', quantity: 30, unit: 'g' }]
    }));
    const res = await aiService.generateRecipe({ availableIngredients: ['Onion'] }, ['Peanuts']);
    assert.equal(res.source, 'fallback');
    assert.match(res.fallbackReason!, /safety/);
    assert.ok(!res.recipe.ingredients.some(i => /peanut/i.test(i.name)));
  });

  it('falls back on a timeout or network error', async () => {
    withKey();
    mock.method(geminiClient, 'generateJson', async () => { throw Object.assign(new Error('timeout of 20000ms exceeded'), { code: 'ECONNABORTED' }); });
    const res = await aiService.generateRecipe({ availableIngredients: ['Onion'] });
    assert.equal(res.source, 'fallback');
    assert.match(res.fallbackReason!, /Gemini request failed/);
  });

  it('never builds the fallback from an allergen in the pantry', async () => {
    const res = await aiService.generateRecipe({ availableIngredients: ['Peanuts', 'Onion'] }, ['Peanut']);
    assert.ok(!res.recipe.ingredients.some(i => /peanut/i.test(i.name)));
  });
});

describe('POST /api/pantry/scan-image', () => {
  let token = '';
  const auth = () => ({ Authorization: `Bearer ${token}` });

  before(async () => {
    const r = await request(app).post('/api/auth/register').send({ name: 'Scanner', email: `scan_${Date.now()}@example.com`, password: 'longenough1' });
    token = r.body.token;
  });

  it('requires an image', async () => {
    const res = await request(app).post('/api/pantry/scan-image').set(auth());
    assert.equal(res.status, 400);
  });

  it('rejects files that are not JPEG/PNG/WebP, whatever their declared type', async () => {
    const res = await request(app).post('/api/pantry/scan-image').set(auth())
      .attach('image', Buffer.from('GIF89a not really'), { filename: 'x.png', contentType: 'image/png' });
    assert.equal(res.status, 415);
  });

  it('rejects images over 4 MB', async () => {
    const big = Buffer.concat([JPEG, Buffer.alloc(4 * 1024 * 1024)]);
    const res = await request(app).post('/api/pantry/scan-image').set(auth())
      .attach('image', big, { filename: 'big.jpg', contentType: 'image/jpeg' });
    assert.equal(res.status, 413);
  });

  it('returns 503 (no fake results) when vision is not configured', async () => {
    const call = mock.method(geminiClient, 'generateJson', async () => ({ ingredients: [] }));
    const res = await request(app).post('/api/pantry/scan-image').set(auth())
      .attach('image', PNG, { filename: 'fridge.png', contentType: 'image/png' });
    assert.equal(res.status, 503);
    assert.equal(res.body.code, 'VISION_NOT_CONFIGURED');
    assert.equal(call.mock.callCount(), 0);
  });

  it('sends the image to the model and returns validated, de-duplicated detections without touching the pantry', async () => {
    withKey();
    const call = mock.method(geminiClient, 'generateJson', async () => ({
      ingredients: [
        { name: 'Tomato', quantity: 3, unit: 'pcs', category: 'Vegetables', confidence: 0.7, expiryDays: 4 },
        { name: 'Milk', quantity: 1, unit: 'l', category: 'Dairy', confidence: 0.95, expiryDays: 3 },
        { name: 'tomato', quantity: 2, unit: 'pcs', category: 'Vegetables', confidence: 0.9, expiryDays: 4 }
      ]
    }));
    const before = await request(app).get('/api/pantry').set(auth());
    const res = await request(app).post('/api/pantry/scan-image').set(auth())
      .attach('image', JPEG, { filename: 'fridge.jpg', contentType: 'image/jpeg' });
    assert.equal(res.status, 200);
    assert.deepEqual(res.body.detectedIngredients.map((d: any) => [d.name, d.confidence]), [['Milk', 0.95], ['tomato', 0.9]]);

    const parts = call.mock.calls[0].arguments[0] as any[];
    assert.equal(parts[1].inline_data.mime_type, 'image/jpeg');
    assert.equal(parts[1].inline_data.data, JPEG.toString('base64'));

    const after = await request(app).get('/api/pantry').set(auth());
    assert.equal(after.body.items.length, before.body.items.length);
  });

  it('returns 502 when the model answer is unusable', async () => {
    withKey();
    mock.method(geminiClient, 'generateJson', async () => ({ ingredients: [{ name: 'Egg', confidence: 7 }] }));
    const res = await request(app).post('/api/pantry/scan-image').set(auth())
      .attach('image', PNG, { filename: 'fridge.png', contentType: 'image/png' });
    assert.equal(res.status, 502);
  });
});

describe('creative recommendations', () => {
  it('only generates when asked, and reports whether the model or the fallback made it', async () => {
    const r = await request(app).post('/api/auth/register').send({ name: 'Creative', email: `cr_${Date.now()}@example.com`, password: 'longenough1' });
    const auth = { Authorization: `Bearer ${r.body.token}` };

    const call = mock.method(geminiClient, 'generateJson', async () => validRecipe);
    const plain = await request(app).post('/api/recommendations').set(auth).send({});
    assert.equal(plain.body.creative, undefined);

    withKey();
    const res = await request(app).post('/api/recommendations').set(auth).send({ forceCreativeAI: true });
    assert.equal(res.status, 200);
    assert.equal(res.body.creative.source, 'ai');
    assert.equal(res.body.allRecommendations[0].recipe.title, 'Spinach Dal');
    assert.equal(call.mock.callCount(), 1);
  });
});
