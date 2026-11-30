import { Request, Response } from 'express';
import { youtubeService } from '../services/youtubeService';

export const searchVideos = async (req: Request, res: Response) => {
  try {
    const q = (req.query.q as string) || 'paneer recipe tutorial';
    const videos = await youtubeService.searchRecipeVideos(q);
    return res.json({ videos, query: q });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to search YouTube videos.' });
  }
};
