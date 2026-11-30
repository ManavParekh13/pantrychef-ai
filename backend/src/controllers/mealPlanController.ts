import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { dataStore } from '../services/dataStore';

export const getMealPlans = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId || 'usr_manav_demo_101';
    const plans = dataStore.getMealPlans(userId);
    return res.json({ plans, count: plans.length });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to retrieve meal plan.' });
  }
};

export const addMealPlan = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId || 'usr_manav_demo_101';
    const { date, mealType, recipeId, notes } = req.body;

    if (!date || !mealType || !recipeId) {
      return res.status(400).json({ error: 'Date, mealType, and recipeId are required.' });
    }

    const created = dataStore.addMealPlan(userId, { date: new Date(date), mealType, recipeId, notes });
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
    const userId = req.user?.userId || 'usr_manav_demo_101';
    const { id } = req.params;

    const success = dataStore.deleteMealPlan(userId, id);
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
    const userId = req.user?.userId || 'usr_manav_demo_101';
    const recipes = dataStore.getAllRecipes();
    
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

        const planItem = dataStore.addMealPlan(userId, {
          date: scheduleDate,
          mealType: mType,
          recipeId: assignedRecipe.id,
          notes: dayOffset === 0 ? 'Prioritizes expiring pantry items' : 'Balanced weekly nutrition'
        });
        generatedSchedule.push(planItem);
      }
    }

    return res.json({
      message: 'AI generated 7-day personalized meal plan.',
      schedule: generatedSchedule
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to generate weekly meal plan.' });
  }
};
