import { PrismaClient } from '@prisma/client';

// One client per process (tsx watch re-imports modules in development).
const globalWithPrisma = globalThis as typeof globalThis & { prisma?: PrismaClient };

export const prisma: PrismaClient =
  globalWithPrisma.prisma ??
  new PrismaClient({ log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'] });

if (process.env.NODE_ENV !== 'production') globalWithPrisma.prisma = prisma;
