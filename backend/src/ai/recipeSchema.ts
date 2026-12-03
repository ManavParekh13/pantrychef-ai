import { z } from 'zod';

const num = (min: number, max: number) => z.coerce.number().finite().min(min).max(max);

/** Shape the model must return for a generated recipe. Anything else is rejected. */
export const aiRecipeSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(10).max(600),
  cuisine: z.string().trim().min(2).max(40),
  difficulty: z.enum(['Beginner', 'Intermediate', 'Advanced']),
  prepTime: num(0, 240),
  cookTime: num(0, 480),
  servings: num(1, 20),
  estimatedCost: num(0, 10000),
  nutrition: z.object({
    calories: num(0, 3000),
    protein: num(0, 300),
    carbs: num(0, 500),
    fat: num(0, 300),
    fiber: num(0, 100),
    sugar: num(0, 300),
    sodium: num(0, 10000).optional()
  }),
  ingredients: z.array(z.object({
    name: z.string().trim().min(1).max(80),
    quantity: num(0, 10000),
    unit: z.string().trim().max(20),
    category: z.string().trim().max(40).optional(),
    optional: z.boolean().optional()
  })).min(1).max(30),
  instructions: z.array(z.object({
    step: num(1, 50),
    instruction: z.string().trim().min(3).max(600),
    timerSeconds: num(0, 14400).optional(),
    tip: z.string().max(300).optional()
  })).min(1).max(25),
  substitutions: z.array(z.object({
    original: z.string(),
    replacement: z.string(),
    ratio: z.string(),
    tasteImpact: z.string(),
    textureImpact: z.string(),
    dietaryFit: z.array(z.string())
  })).max(10).default([]),
  tags: z.array(z.string().max(40)).max(12).default([])
});

export type AiRecipe = z.infer<typeof aiRecipeSchema>;

export const RECIPE_JSON_SHAPE = `{
  "title": string, "description": string, "cuisine": string,
  "difficulty": "Beginner" | "Intermediate" | "Advanced",
  "prepTime": minutes, "cookTime": minutes, "servings": number, "estimatedCost": rupees,
  "nutrition": { "calories": number, "protein": g, "carbs": g, "fat": g, "fiber": g, "sugar": g, "sodium": mg },
  "ingredients": [{ "name": string, "quantity": number, "unit": string, "category": string, "optional": boolean }],
  "instructions": [{ "step": number, "instruction": string, "timerSeconds": number, "tip": string }],
  "substitutions": [{ "original": string, "replacement": string, "ratio": string, "tasteImpact": string, "textureImpact": string, "dietaryFit": [string] }],
  "tags": [string]
}`;

/** What the vision model must return for a pantry photo. */
export const scanResultSchema = z.object({
  ingredients: z.array(z.object({
    name: z.string().trim().min(1).max(60),
    quantity: z.coerce.number().finite().positive().max(10000).catch(1),
    unit: z.string().trim().max(20).catch('pcs'),
    category: z.string().trim().max(40).catch('Other'),
    confidence: z.coerce.number().finite().min(0).max(1),
    expiryDays: z.coerce.number().int().min(0).max(730).catch(7)
  })).max(40)
});

export type ScanResult = z.infer<typeof scanResultSchema>;
