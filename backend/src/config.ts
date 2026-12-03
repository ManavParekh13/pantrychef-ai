import 'dotenv/config';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const pkg = require('../package.json') as { version: string };

const isProduction = process.env.NODE_ENV === 'production';

const resolveJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET;
  if (secret && secret.length >= 32) return secret;
  if (isProduction) {
    throw new Error('JWT_SECRET must be set to at least 32 characters in production.');
  }
  // Development/test only: a per-process secret, so tokens die on restart.
  return secret || `dev-only-${process.pid}-${Date.now()}`;
};

/** Comma-separated FRONTEND_URL values; localhost is allowed outside production only. */
const resolveAllowedOrigins = (): string[] => {
  const configured = (process.env.FRONTEND_URL || '')
    .split(',')
    .map(o => o.trim().replace(/\/$/, ''))
    .filter(Boolean);
  const dev = isProduction ? [] : ['http://localhost:3000', 'http://127.0.0.1:3000'];
  return Array.from(new Set([...configured, ...dev]));
};

export const config = {
  isProduction,
  jwtSecret: resolveJwtSecret(),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  allowedOrigins: resolveAllowedOrigins(),
  /** 1-click demo login; on unless ENABLE_DEMO_LOGIN=false. */
  demoLoginEnabled: (process.env.ENABLE_DEMO_LOGIN ?? 'true').toLowerCase() !== 'false',
  version: `${pkg.version}${process.env.VERCEL_GIT_COMMIT_SHA ? `+${process.env.VERCEL_GIT_COMMIT_SHA.slice(0, 7)}` : ''}`
};
