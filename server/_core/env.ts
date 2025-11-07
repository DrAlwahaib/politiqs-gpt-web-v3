// Environment variables configuration
import dotenv from 'dotenv';

// Load .env file
dotenv.config();

export const env = {
  // Database
  DATABASE_URL: process.env.DATABASE_URL || '',

  // Authentication & Security
  JWT_SECRET: process.env.JWT_SECRET || 'default-jwt-secret-change-in-production',
  OAUTH_SERVER_URL: process.env.OAUTH_SERVER_URL || '',
  VITE_OAUTH_PORTAL_URL: process.env.VITE_OAUTH_PORTAL_URL || '',
  VITE_APP_ID: process.env.VITE_APP_ID || '',
  OWNER_OPEN_ID: process.env.OWNER_OPEN_ID || '',
  OWNER_NAME: process.env.OWNER_NAME || '',

  // External APIs
  BRAVE_API_KEY: process.env.BRAVE_API_KEY || '',
  OPENAI_API_KEY: process.env.OPENAI_API_KEY || '',
  BUILT_IN_FORGE_API_KEY: process.env.BUILT_IN_FORGE_API_KEY || '',
  BUILT_IN_FORGE_API_URL: process.env.BUILT_IN_FORGE_API_URL || '',

  // Runtime
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT || '3000', 10),
} as const;

export function validateEnv() {
  const required = ['DATABASE_URL', 'JWT_SECRET'];
  const missing = required.filter((key) => !env[key as keyof typeof env]);

  if (missing.length > 0) {
    console.warn(`Warning: Missing environment variables: ${missing.join(', ')}`);
  }
}
