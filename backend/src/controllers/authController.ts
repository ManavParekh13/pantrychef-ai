import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { repo } from '../repositories';
import { DEFAULT_USER } from '../repositories/seedData';
import { AuthenticatedRequest } from '../middleware/auth';

import { config } from '../config';

const JWT_SECRET = config.jwtSecret;

const signToken = (user: { id: string; email: string }) =>
  jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, { expiresIn: config.jwtExpiresIn as jwt.SignOptions['expiresIn'] });

export const register = async (req: Request, res: Response) => {
  try {
    const { name, password } = req.body;
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';

    if (typeof name !== 'string' || !name.trim() || !email || typeof password !== 'string' || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters.' });
    }

    const existing = await repo.getUserByEmail(email);
    if (existing) {
      return res.status(400).json({ error: 'User with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await repo.createUser(name.trim(), email, passwordHash);

    const token = signToken(user);

    return res.status(201).json({
      message: 'Account created successfully.',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatarUrl: user.avatarUrl
      }
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Failed to register user.' });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { password } = req.body;
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';

    if (!email || typeof password !== 'string' || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await repo.getUserByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = signToken(user);

    return res.json({
      message: 'Login successful.',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatarUrl: user.avatarUrl
      }
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Login failed.' });
  }
};

export const demoLogin = async (_req: Request, res: Response) => {
  try {
    if (!config.demoLoginEnabled) {
      return res.status(403).json({ error: 'Demo login is disabled on this server.' });
    }
    // The demo account must exist in the active store (seeded in Postgres).
    const user = await repo.getUserById(DEFAULT_USER.id);
    if (!user) {
      return res.status(503).json({ error: 'Demo account is not seeded yet. Run `npm run seed`.' });
    }
    const token = signToken(user);

    return res.json({
      message: 'Logged in to the shared demo account.',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatarUrl: user.avatarUrl
      }
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed demo login.' });
  }
};

export const getMe = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized.' });
    }

    const user = await repo.getUserById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const preferences = await repo.getPreferences(userId);

    return res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatarUrl: user.avatarUrl
      },
      preferences
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to fetch user profile.' });
  }
};

export const logout = async (_req: Request, res: Response) => {
  return res.json({ message: 'Logged out successfully.' });
};
