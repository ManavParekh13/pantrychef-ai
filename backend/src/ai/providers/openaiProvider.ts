import axios from 'axios';
import { CookingRequirements } from '../../types';

export class OpenAIProvider {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  public async generateRecipe(requirements: CookingRequirements): Promise<any> {
    const prompt = `You are a professional chef AI. Create a personalized recipe using available ingredients: ${requirements.availableIngredients?.join(', ') || 'Pantry ingredients'}. Return ONLY a JSON object matching the standard PantryChef AI recipe schema.`;

    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
        temperature: 0.7
      },
      {
        headers: { Authorization: `Bearer ${this.apiKey}` },
        timeout: 15000
      }
    );

    const content = response.data?.choices?.[0]?.message?.content;
    return JSON.parse(content);
  }
}
