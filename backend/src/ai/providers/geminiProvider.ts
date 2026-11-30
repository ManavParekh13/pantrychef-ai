import axios from 'axios';
import { CookingRequirements } from '../../types';

export class GeminiAIProvider {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  public async generateRecipe(requirements: CookingRequirements): Promise<any> {
    const prompt = `You are a world-class culinary AI chef. Create a personalized recipe based on these exact constraints:
- Available ingredients: ${requirements.availableIngredients?.join(', ') || 'Various pantry items'}
- Servings: ${requirements.servings || 2}
- Time limit: ${requirements.timeLimit || 30} minutes
- Budget: ${requirements.budget || 'Medium'}
- Preferred cuisine: ${requirements.cuisine || 'Any'}
- Dietary restrictions: ${requirements.dietaryRestrictions?.join(', ') || 'None'}
- Allergies to strictly avoid: ${requirements.allergies?.join(', ') || 'None'}
- Skill level: ${requirements.skillLevel || 'Beginner'}
- Meal type: ${requirements.mealType || 'Dinner'}

Return ONLY a valid JSON object matching this schema without any surrounding markdown code fences:
{
  "title": "string",
  "description": "string",
  "cuisine": "string",
  "difficulty": "Beginner | Intermediate | Advanced",
  "prepTime": number,
  "cookTime": number,
  "servings": number,
  "estimatedCost": number,
  "calories": number,
  "imageUrl": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
  "nutrition": {
    "calories": number,
    "protein": number,
    "carbs": number,
    "fat": number,
    "fiber": number,
    "sugar": number,
    "sodium": number
  },
  "ingredients": [
    { "name": "string", "quantity": number, "unit": "string", "category": "string", "optional": boolean }
  ],
  "instructions": [
    { "step": number, "instruction": "string", "timerSeconds": number, "tip": "string" }
  ],
  "substitutions": [
    { "original": "string", "replacement": "string", "ratio": "string", "tasteImpact": "string", "textureImpact": "string", "dietaryFit": ["string"] }
  ],
  "tags": ["string"]
}`;

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${this.apiKey}`;
    const response = await axios.post(
      url,
      {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.7
        }
      },
      { timeout: 15000 }
    );

    const rawText = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) throw new Error('Empty response received from Gemini API');

    return JSON.parse(rawText.replace(/```json\n?|\n?```/g, '').trim());
  }
}
