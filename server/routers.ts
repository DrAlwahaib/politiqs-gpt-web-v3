import { router } from './_core/trpc.js';
import { authRouter } from './authRouter.js';
import { adminRouter } from './adminRouter.js';
import { politicalAnalysisRouter } from './politicalAnalysisRouter.js';
import { subscriptionRouter } from './subscriptionRouter.js';
import { eventsRouter } from './eventsRouter.js';
import { rebuiltSystemsRouter } from './rebuiltSystemsRouter.js';
import { newsRouter } from './newsRouter.js';
import { politiqsRouter } from './politiqsRouter.js';

// Main application router combining all sub-routers
export const appRouter = router({
  auth: authRouter,
  admin: adminRouter,
  politicalAnalysis: politicalAnalysisRouter,
  subscription: subscriptionRouter,
  events: eventsRouter,
  rebuiltSystems: rebuiltSystemsRouter,
  news: newsRouter,
  politiqs: politiqsRouter,
});

// Export type definition for use in client
export type AppRouter = typeof appRouter;
