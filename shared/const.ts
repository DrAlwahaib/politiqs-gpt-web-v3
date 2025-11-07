// Shared constants

export const DEFAULT_SUBSCRIPTION_PLAN_ID = 1; // Free plan

export const SUBSCRIPTION_PLANS = {
  FREE: 1,
  BASIC: 2,
  PRO: 3,
  ENTERPRISE: 4,
} as const;

export const USER_ROLES = {
  USER: 'user',
  ADMIN: 'admin',
} as const;

export const LOGIN_METHODS = {
  EMAIL: 'email',
  OAUTH: 'oauth',
} as const;

export const INPUT_TYPES = {
  TEXT: 'text',
  URL: 'url',
  PDF: 'pdf',
  WORD: 'word',
} as const;

export const EVENT_STATUS = {
  ACTIVE: 'ACTIVE',
  ARCHIVED: 'ARCHIVED',
  MONITORING: 'MONITORING',
} as const;

export const JOB_STATUS = {
  PENDING: 'PENDING',
  RUNNING: 'RUNNING',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED',
} as const;

export const ENTITY_TYPES = {
  STATE: 'STATE',
  NON_STATE_ACTOR: 'NON_STATE_ACTOR',
  INDIVIDUAL: 'INDIVIDUAL',
  ORGANIZATION: 'ORGANIZATION',
  OTHER: 'OTHER',
} as const;

// API Configuration
export const API_TIMEOUTS = {
  DATABASE_KEY_FETCH: 2000, // 2 seconds
  BRAVE_SEARCH: 30000, // 30 seconds
  OPENAI_API: 120000, // 2 minutes
  GDELT_API: 15000, // 15 seconds
} as const;

// Analysis Configuration
export const ANALYSIS_CONFIG = {
  MIN_SOURCES: 120,
  MAX_SOURCES: 150,
  SUPPORTED_LANGUAGES: ['ar', 'en', 'fr', 'es', 'de', 'ru', 'zh-hans'],
  SUPPORTED_COUNTRIES: ['ar', 'us', 'fr', 'es', 'de', 'ru', 'cn'],
  GDELT_TIMESPAN: '3m', // 3 months
  GDELT_MAX_RECORDS: 250,
} as const;

// JWT Configuration
export const JWT_CONFIG = {
  EXPIRY_DAYS: 30,
  COOKIE_NAME: 'auth_token',
  COOKIE_OPTIONS: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days in milliseconds
  },
} as const;
