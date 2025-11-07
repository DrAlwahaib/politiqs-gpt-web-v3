// Shared types used across client and server

export interface User {
  id: number;
  openId?: string | null;
  name?: string | null;
  email: string;
  password?: string | null;
  loginMethod?: string | null;
  role: 'user' | 'admin';
  subscriptionPlanId: number;
  planStartedAt?: Date | null;
  planExpiresAt?: Date | null;
  analysesUsedThisMonth: number;
  emailVerified: number;
  createdAt: Date;
  updatedAt: Date;
  lastSignedIn: Date;
  subscriptionPlan?: SubscriptionPlan;
}

export interface SubscriptionPlan {
  id: number;
  name: string;
  price: number;
  description?: string | null;
  durationDays: number;
  politicalAnalysisAccess: number;
  politicalAnalysisReportLimit: number;
  politicalAnalysisDurationDays: number;
  indicatorsAccess: number;
  indicatorsDurationDays: number;
  eventAnalysisAccess: number;
  eventAnalysisSearchLimit: number;
  eventAnalysisDurationDays: number;
  eventsRepositoryAccess: number;
  eventsRepositoryDurationDays: number;
  isActive: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ApiKey {
  id: number;
  keyName: string;
  keyValue: string;
  description?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface DataAndFacts {
  actors?: string[];
  events?: string[];
  locations?: string[];
  dates?: string[];
  [key: string]: any;
}

export interface Background {
  title?: string;
  content?: string;
  [key: string]: any;
}

export interface Analysis {
  mainPoints?: string[];
  insights?: string[];
  [key: string]: any;
}

export interface Pattern {
  type?: string;
  description?: string;
  [key: string]: any;
}

export interface PowerAssessment {
  actors?: Array<{ name: string; power: number; influence: string }>;
  [key: string]: any;
}

export interface TimelineEvent {
  date?: string;
  event?: string;
  [key: string]: any;
}

export interface Scenario {
  title?: string;
  probability?: number;
  description?: string;
  [key: string]: any;
}

export interface Recommendation {
  title?: string;
  description?: string;
  priority?: string;
  [key: string]: any;
}

export interface Source {
  title?: string;
  url?: string;
  date?: string;
  [key: string]: any;
}

export interface SourceStatistics {
  total?: number;
  byType?: Record<string, number>;
  [key: string]: any;
}

export interface PoliticalAnalysis {
  id: number;
  userId?: number | null;
  title: string;
  inputText: string;
  inputType: 'text' | 'url' | 'pdf' | 'word';
  inputSource?: string | null;
  executiveSummary?: string | null;
  dataAndFacts?: DataAndFacts | null;
  backgrounds?: Background[] | null;
  analysis?: Analysis | null;
  patterns?: Pattern[] | null;
  powerAssessment?: PowerAssessment | null;
  timeline?: TimelineEvent[] | null;
  scenarios?: Scenario[] | null;
  recommendations?: Recommendation[] | null;
  sources?: Source[] | null;
  sourceStatistics?: SourceStatistics | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Event {
  id: number;
  title: string;
  description?: string | null;
  summary?: string | null;
  category?: string | null;
  eventType?: string | null;
  startDate?: Date | null;
  endDate?: Date | null;
  articleCount?: number | null;
  sources?: string | null;
  isAnalyzed?: number | null;
  lastUpdatedAt?: Date | null;
  updateCount?: number | null;
  status?: 'ACTIVE' | 'ARCHIVED' | 'MONITORING';
  createdAt: Date;
  updatedAt: Date;
}

export interface NewsArticle {
  id: number;
  sourceId?: number | null;
  jobId?: number | null;
  eventId?: number | null;
  eventUpdateId?: number | null;
  title: string;
  content?: string | null;
  url: string;
  author?: string | null;
  publishedAt?: Date | null;
  scrapedAt: Date;
  analysisId?: number | null;
  isAnalyzed?: number | null;
  category?: string | null;
  contentHash: string;
  isUpdate?: number | null;
  addedAt: Date;
  createdAt: Date;
}

export interface Entity {
  id: number;
  analysisId: number;
  eventId?: number | null;
  name: string;
  type: string;
  aliases?: string | null;
  confidence: number;
  canonicalName?: string | null;
  synonyms?: string | null;
  entityType?: 'STATE' | 'NON_STATE_ACTOR' | 'INDIVIDUAL' | 'ORGANIZATION' | 'OTHER' | null;
  subType?: string | null;
  isGeneric?: number | null;
  mergedInto?: number | null;
  createdAt: Date;
}

export interface Behavior {
  id: number;
  analysisId: number;
  eventId?: number | null;
  entityName: string;
  actorRole: string;
  actionCategories?: string | null;
  description: string;
  targetEntities?: string | null;
  bias: string;
  confidence: number;
  meansUsed?: string | null;
  powerType?: string | null;
  dominanceType?: string | null;
  actionType?: string | null;
  movementType?: string | null;
  interests?: string | null;
  externalIncentives?: string | null;
  internalIncentives?: string | null;
  createdAt: Date;
}

export interface Factor {
  id: number;
  analysisId: number;
  eventId?: number | null;
  entityName: string;
  factorCategory: string;
  description: string;
  strength: number;
  permanence: number;
  evidence?: string | null;
  createdAt: Date;
}

export interface Analysis {
  id: number;
  eventId?: number | null;
  userId?: number | null;
  analysisType?: string | null;
  summary?: string | null;
  extractedData?: any;
  createdAt: Date;
  updatedAt: Date;
}

export interface NewsSource {
  id: number;
  name: string;
  url: string;
  country?: string | null;
  language?: string | null;
  isActive: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CollectionJob {
  id: number;
  keywords: string;
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED';
  articlesCollected?: number | null;
  startedAt?: Date | null;
  completedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface EventUpdate {
  id: number;
  eventId: number;
  updateType?: string | null;
  updateSummary?: string | null;
  newArticlesCount?: number | null;
  createdAt: Date;
}

export interface EntityRelationship {
  id: number;
  analysisId: number;
  sourceEntityId: number;
  targetEntityId: number;
  relationshipType?: string | null;
  strength?: number | null;
  createdAt: Date;
}
