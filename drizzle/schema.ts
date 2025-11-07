import { mysqlTable, int, varchar, text, timestamp, json, mysqlEnum } from 'drizzle-orm/mysql-core';

// ============================================================================
// 1. AUTHENTICATION & SUBSCRIPTION TABLES
// ============================================================================

export const users = mysqlTable('users', {
  id: int('id').primaryKey().autoincrement(),
  openId: varchar('openId', { length: 64 }).unique(),
  name: text('name'),
  email: varchar('email', { length: 320 }).notNull().unique(),
  password: varchar('password', { length: 255 }),
  loginMethod: varchar('loginMethod', { length: 64 }).notNull().default('email'),
  role: mysqlEnum('role', ['user', 'admin']).notNull().default('user'),
  subscriptionPlanId: int('subscriptionPlanId').notNull().default(1),
  planStartedAt: timestamp('planStartedAt'),
  planExpiresAt: timestamp('planExpiresAt'),
  analysesUsedThisMonth: int('analysesUsedThisMonth').notNull().default(0),
  emailVerified: int('emailVerified').notNull().default(1),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow().onUpdateNow(),
  lastSignedIn: timestamp('lastSignedIn').notNull().defaultNow(),
});

export const subscriptionPlans = mysqlTable('subscriptionPlans', {
  id: int('id').primaryKey().autoincrement(),
  name: varchar('name', { length: 100 }).notNull(),
  price: int('price').notNull().default(0),
  description: text('description'),
  durationDays: int('durationDays').notNull().default(30),
  politicalAnalysisAccess: int('politicalAnalysisAccess').notNull().default(0),
  politicalAnalysisReportLimit: int('politicalAnalysisReportLimit').notNull().default(0),
  politicalAnalysisDurationDays: int('politicalAnalysisDurationDays').notNull().default(0),
  indicatorsAccess: int('indicatorsAccess').notNull().default(0),
  indicatorsDurationDays: int('indicatorsDurationDays').notNull().default(0),
  eventAnalysisAccess: int('eventAnalysisAccess').notNull().default(0),
  eventAnalysisSearchLimit: int('eventAnalysisSearchLimit').notNull().default(0),
  eventAnalysisDurationDays: int('eventAnalysisDurationDays').notNull().default(0),
  eventsRepositoryAccess: int('eventsRepositoryAccess').notNull().default(0),
  eventsRepositoryDurationDays: int('eventsRepositoryDurationDays').notNull().default(0),
  isActive: int('isActive').notNull().default(1),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow().onUpdateNow(),
});

export const apiKeys = mysqlTable('apiKeys', {
  id: int('id').primaryKey().autoincrement(),
  keyName: varchar('keyName', { length: 100 }).notNull().unique(),
  keyValue: text('keyValue').notNull(),
  description: text('description'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow().onUpdateNow(),
});

// ============================================================================
// 2. POLITICAL ANALYSIS TABLE
// ============================================================================

export const politicalAnalyses = mysqlTable('politicalAnalyses', {
  id: int('id').primaryKey().autoincrement(),
  userId: int('userId'),
  title: varchar('title', { length: 500 }).notNull(),
  inputText: text('inputText').notNull(),
  inputType: mysqlEnum('inputType', ['text', 'url', 'pdf', 'word']).notNull().default('text'),
  inputSource: text('inputSource'),
  executiveSummary: text('executiveSummary'),
  dataAndFacts: json('dataAndFacts'),
  backgrounds: json('backgrounds'),
  analysis: json('analysis'),
  patterns: json('patterns'),
  powerAssessment: json('powerAssessment'),
  timeline: json('timeline'),
  scenarios: json('scenarios'),
  recommendations: json('recommendations'),
  sources: json('sources'),
  sourceStatistics: json('sourceStatistics'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow().onUpdateNow(),
});

// ============================================================================
// 3. EVENT DISCOVERY & ANALYSIS TABLES
// ============================================================================

export const events = mysqlTable('events', {
  id: int('id').primaryKey().autoincrement(),
  title: varchar('title', { length: 500 }).notNull(),
  description: text('description'),
  summary: text('summary'),
  category: varchar('category', { length: 100 }),
  eventType: varchar('eventType', { length: 100 }),
  startDate: timestamp('startDate'),
  endDate: timestamp('endDate'),
  articleCount: int('articleCount').default(0),
  sources: text('sources'),
  isAnalyzed: int('isAnalyzed').default(0),
  lastUpdatedAt: timestamp('lastUpdatedAt'),
  updateCount: int('updateCount').default(0),
  status: mysqlEnum('status', ['ACTIVE', 'ARCHIVED', 'MONITORING']).default('ACTIVE'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow().onUpdateNow(),
});

export const newsSources = mysqlTable('newsSources', {
  id: int('id').primaryKey().autoincrement(),
  name: varchar('name', { length: 255 }).notNull(),
  url: varchar('url', { length: 1000 }).notNull(),
  country: varchar('country', { length: 100 }),
  language: varchar('language', { length: 50 }),
  isActive: int('isActive').notNull().default(1),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow().onUpdateNow(),
});

export const collectionJobs = mysqlTable('collectionJobs', {
  id: int('id').primaryKey().autoincrement(),
  keywords: text('keywords').notNull(),
  status: mysqlEnum('status', ['PENDING', 'RUNNING', 'COMPLETED', 'FAILED']).notNull().default('PENDING'),
  articlesCollected: int('articlesCollected').default(0),
  startedAt: timestamp('startedAt'),
  completedAt: timestamp('completedAt'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow().onUpdateNow(),
});

export const newsArticles = mysqlTable('newsArticles', {
  id: int('id').primaryKey().autoincrement(),
  sourceId: int('sourceId'),
  jobId: int('jobId'),
  eventId: int('eventId'),
  eventUpdateId: int('eventUpdateId'),
  title: text('title').notNull(),
  content: text('content'),
  url: varchar('url', { length: 1000 }).notNull(),
  author: varchar('author', { length: 255 }),
  publishedAt: timestamp('publishedAt'),
  scrapedAt: timestamp('scrapedAt').notNull().defaultNow(),
  analysisId: int('analysisId'),
  isAnalyzed: int('isAnalyzed').default(0),
  category: varchar('category', { length: 100 }),
  contentHash: varchar('contentHash', { length: 64 }).notNull().unique(),
  isUpdate: int('isUpdate').default(0),
  addedAt: timestamp('addedAt').notNull().defaultNow(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
});

export const analyses = mysqlTable('analyses', {
  id: int('id').primaryKey().autoincrement(),
  eventId: int('eventId'),
  userId: int('userId'),
  analysisType: varchar('analysisType', { length: 100 }),
  summary: text('summary'),
  extractedData: json('extractedData'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow().onUpdateNow(),
});

export const eventUpdates = mysqlTable('eventUpdates', {
  id: int('id').primaryKey().autoincrement(),
  eventId: int('eventId').notNull(),
  updateType: varchar('updateType', { length: 100 }),
  updateSummary: text('updateSummary'),
  newArticlesCount: int('newArticlesCount').default(0),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
});

export const entityRelationships = mysqlTable('entityRelationships', {
  id: int('id').primaryKey().autoincrement(),
  analysisId: int('analysisId').notNull(),
  sourceEntityId: int('sourceEntityId').notNull(),
  targetEntityId: int('targetEntityId').notNull(),
  relationshipType: varchar('relationshipType', { length: 100 }),
  strength: int('strength'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
});

// ============================================================================
// 4. EXTRACTED DATA TABLES
// ============================================================================

export const entities = mysqlTable('entities', {
  id: int('id').primaryKey().autoincrement(),
  analysisId: int('analysisId').notNull(),
  eventId: int('eventId'),
  name: varchar('name', { length: 255 }).notNull(),
  type: varchar('type', { length: 50 }).notNull(),
  aliases: text('aliases'),
  confidence: int('confidence').notNull(),
  canonicalName: varchar('canonicalName', { length: 255 }),
  synonyms: text('synonyms'),
  entityType: mysqlEnum('entityType', ['STATE', 'NON_STATE_ACTOR', 'INDIVIDUAL', 'ORGANIZATION', 'OTHER']),
  subType: varchar('subType', { length: 100 }),
  isGeneric: int('isGeneric').default(0),
  mergedInto: int('mergedInto'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
});

export const behaviors = mysqlTable('behaviors', {
  id: int('id').primaryKey().autoincrement(),
  analysisId: int('analysisId').notNull(),
  eventId: int('eventId'),
  entityName: varchar('entityName', { length: 255 }).notNull(),
  actorRole: varchar('actorRole', { length: 50 }).notNull(),
  actionCategories: text('actionCategories'),
  description: text('description').notNull(),
  targetEntities: text('targetEntities'),
  bias: varchar('bias', { length: 50 }).notNull(),
  confidence: int('confidence').notNull(),
  meansUsed: text('meansUsed'),
  powerType: varchar('powerType', { length: 50 }),
  dominanceType: varchar('dominanceType', { length: 50 }),
  actionType: varchar('actionType', { length: 50 }),
  movementType: varchar('movementType', { length: 50 }),
  interests: text('interests'),
  externalIncentives: text('externalIncentives'),
  internalIncentives: text('internalIncentives'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
});

export const factors = mysqlTable('factors', {
  id: int('id').primaryKey().autoincrement(),
  analysisId: int('analysisId').notNull(),
  eventId: int('eventId'),
  entityName: varchar('entityName', { length: 255 }).notNull(),
  factorCategory: varchar('factorCategory', { length: 50 }).notNull(),
  description: text('description').notNull(),
  strength: int('strength').notNull(),
  permanence: int('permanence').notNull(),
  evidence: text('evidence'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
});
