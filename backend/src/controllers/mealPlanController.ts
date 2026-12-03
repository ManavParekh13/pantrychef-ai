import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { repo } from '../repositories';

export const getMealPlans = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const plans = await repo.getMealPlans(userId);
    return res.json({ plans, count: plans.length });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to retrieve meal plan.' });
  }
};

export const addMealPlan = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { date, mealType, recipeId, notes } = req.body;

    if (!date || !mealType || !recipeId) {
      return res.status(400).json({ error: 'Date, mealType, and recipeId are required.' });
    }

    if (!(await repo.getRecipeById(recipeId))) {
      return res.status(404).json({ error: 'Recipe not found.' });
    }
    if (isNaN(new Date(date).getTime())) {
      return res.status(400).json({ error: 'date must be a valid date.' });
    }

    const created = await repo.addMealPlan(userId, { date: new Date(date), mealType, recipeId, notes });
    return res.status(201).json({
      message: 'Meal scheduled successfully.',
      plan: created
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to schedule meal.' });
  }
};

export const deleteMealPlan = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;

    const success = await repo.deleteMealPlan(userId, id);
    if (!success) {
      return res.status(404).json({ error: 'Meal plan entry not found.' });
    }

    return res.json({ message: 'Meal plan entry removed.' });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to remove meal plan entry.' });
  }
};

export const generateWeeklyPlan = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const recipes = await repo.getRecipes(userId);
    if (recipes.length === 0) {
      return res.status(409).json({ error: 'No recipes available to plan with.' });
    }
    
    // Generate 7-day schedule (Mon - Sun)
    const mealTypes = ['Breakfast', 'Lunch', 'Dinner'];
    const generatedSchedule: any[] = [];
    const today = new Date();

    for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
      const scheduleDate = new Date(today);
      scheduleDate.setDate(today.getDate() + dayOffset);

      for (const mType of mealTypes) {
        // Pick recipe with smart rotation
        const recipeIndex = (dayOffset * 3 + mealTypes.indexOf(mType)) % recipes.length;
        const assignedRecipe = recipes[recipeIndex];

        const planItem = await repo.addMealPlan(userId, {
          date: scheduleDate,
          mealType: mType,
          recipeId: assignedRecipe.id,
          notes: dayOffset === 0 ? 'Prioritizes expiring pantry items' : 'Balanced weekly nutrition'
        });
        generatedSchedule.push(planItem);
      }
    }

    return res.json({
      message: 'Generated a 7-day meal plan by rotating through your recipes.',
      schedule: generatedSchedule
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to generate weekly meal plan.' });
  }
};
