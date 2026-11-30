import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { dataStore } from '../services/dataStore';

export const getPreferences = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId || 'usr_manav_demo_101';
    const prefs = dataStore.getPreferences(userId);
    return res.json(prefs);
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to retrieve kitchen preferences.' });
  }
};

export const updatePreferences = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId || 'usr_manav_demo_101';
    const updated = dataStore.updatePreferences(userId, req.body);
    return res.json({
      message: 'Kitchen profile updated successfully.',
      preferences: updated
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to update preferences.' });
  }
};
