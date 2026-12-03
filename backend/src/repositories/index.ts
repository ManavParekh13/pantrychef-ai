import bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';
import { DataRepository } from './types';
import { MemoryRepository } from './memoryRepository';

export type DataStoreMode = 'memory' | 'postgres';

/**
 * DATA_STORE picks the backend explicitly. When it is unset, a DATABASE_URL
 * means Postgres; otherwise the in-memory demo store is used.
 */
export const resolveDataStoreMode = (env = process.env): DataStoreMode => {
  const explicit = env.DATA_STORE?.trim().toLowerCase();
  if (explicit === 'memory' || explicit === 'postgres') return explicit;
  if (explicit) throw new Error(`DATA_STORE must be "memory" or "postgres", got "${env.DATA_STORE}"`);
  return env.DATABASE_URL ? 'postgres' : 'memory';
};

/**
 * The demo account's password comes from DEMO_USER_PASSWORD. Without it the
 * account gets a random password nobody knows (1-click demo login still works
 * when enabled).
 */
export const demoPasswordHash = () =>
  bcrypt.hashSync(process.env.DEMO_USER_PASSWORD || randomBytes(24).toString('hex'), 10);

const create = (): DataRepository => {
  if (resolveDataStoreMode() === 'postgres') {
    // Loaded lazily so memory mode never needs a generated Prisma client.
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { prisma } = require('../db');
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { PrismaRepository } = require('./prismaRepository');
    return new PrismaRepository(prisma);
  }
  return new MemoryRepository(demoPasswordHash());
};

export const repo: DataRepository = create();
export * from './types';
