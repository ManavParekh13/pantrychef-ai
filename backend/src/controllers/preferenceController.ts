import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { repo, pickPreferences } from '../repositories';

export const getPreferences = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const prefs = await repo.getPreferences(userId);
    return res.json(prefs);
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to retrieve kitchen preferences.' });
  }
};

export const updatePreferences = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const updated = await repo.updatePreferences(userId, pickPreferences(req.body));
    return res.json({
      message: 'Kitchen profile updated successfully.',
      preferences: updated
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to update preferences.' });
  }
};
