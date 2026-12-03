import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { UserTokenPayload } from '../types';
import { config } from '../config';

const JWT_SECRET = config.jwtSecret;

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
