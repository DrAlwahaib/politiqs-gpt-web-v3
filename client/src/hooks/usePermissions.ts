import { useAuth } from './useAuth';

export function usePermissions() {
  const { user } = useAuth();

  const plan = user?.subscriptionPlan;

  if (!plan) {
    return {
      hasPoliticalAnalysisAccess: false,
      hasIndicatorsAccess: false,
      hasEventAnalysisAccess: false,
      hasEventsRepositoryAccess: false,
      politicalAnalysisReportLimit: 0,
      eventAnalysisSearchLimit: 0,
    };
  }

  return {
    hasPoliticalAnalysisAccess: Boolean(plan.politicalAnalysisAccess),
    hasIndicatorsAccess: Boolean(plan.indicatorsAccess),
    hasEventAnalysisAccess: Boolean(plan.eventAnalysisAccess),
    hasEventsRepositoryAccess: Boolean(plan.eventsRepositoryAccess),
    politicalAnalysisReportLimit: plan.politicalAnalysisReportLimit,
    eventAnalysisSearchLimit: plan.eventAnalysisSearchLimit,
  };
}
