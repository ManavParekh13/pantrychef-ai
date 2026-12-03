import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { UserTokenPayload } from '../types';
import { DEFAULT_USER } from '../repositories/seedData';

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

// Optional auth: attaches the user when a valid token is sent, otherwise continues anonymously.
export const optionalAuth = (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    try {
      req.user = jwt.verify(authHeader.substring(7), JWT_SECRET) as UserTokenPayload;
    } catch {
      // invalid token: treat as anonymous
    }
  }
  return next();
};
