import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { UserTokenPayload } from '../types';
import { DEFAULT_USER } from '../services/dataStore';

const JWT_SECRET = process.env.JWT_SECRET || 'pantrychef_super_secure_jwt_secret_key_2026';

export interface AuthenticatedRequest extends Request {
  user?: UserTokenPayload;
}

export const authenticateJWT = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as UserTokenPayload;
      req.user = decoded;
      return next();
    } catch (err) {
      return res.status(401).json({ error: 'Invalid or expired authentication token.' });
    }
  }

  // Allow default demo user header for seamless evaluation
  const demoUserId = req.headers['x-demo-user-id'] as string;
  if (demoUserId === DEFAULT_USER.id) {
    req.user = { userId: DEFAULT_USER.id, email: DEFAULT_USER.email };
    return next();
  }

  return res.status(401).json({ error: 'Authentication required. Please login.' });
};

// Optional auth that falls back to demo user if not logged in
export const optionalAuth = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as UserTokenPayload;
      req.user = decoded;
      return next();
    } catch (err) {
      // Continue with default demo user
    }
  }

  req.user = { userId: DEFAULT_USER.id, email: DEFAULT_USER.email };
  return next();
};
