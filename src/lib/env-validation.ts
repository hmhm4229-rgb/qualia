/**
 * Environment variable validation for production
 * This file validates that critical environment variables are set
 * in production environments to prevent silent failures.
 */

const REQUIRED_IN_PRODUCTION = [
  'DATABASE_URL',
  'NEXTAUTH_URL',
  'NEXTAUTH_SECRET',
] as const;

const RECOMMENDED = [
  'GOOGLE_CLIENT_ID',
  'GOOGLE_CLIENT_SECRET',
  'LINE_CLIENT_ID',
  'LINE_CLIENT_SECRET',
] as const;

/**
 * Validates that required environment variables are set in production.
 * Throws an error if critical variables are missing.
 */
export function validateEnvironment() {
  // Only enforce strict validation in production
  if (process.env.NODE_ENV !== 'production') {
    return;
  }

  const missing: string[] = [];

  for (const key of REQUIRED_IN_PRODUCTION) {
    if (!process.env[key]) {
      missing.push(key);
    }
  }

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables in production: ${missing.join(', ')}\n` +
      'Application cannot start safely without these variables.'
    );
  }

  // Warn about recommended variables
  const missingRecommended: string[] = [];
  for (const key of RECOMMENDED) {
    if (!process.env[key]) {
      missingRecommended.push(key);
    }
  }

  if (missingRecommended.length > 0) {
    console.warn(
      `⚠️  Missing recommended environment variables: ${missingRecommended.join(', ')}\n` +
      'Some features may not work correctly.'
    );
  }
}
