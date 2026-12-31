import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/en";

export const translations = {
  ...analyticsTranslations,
  snapshot: "As of {{date}}",
  reviewErrors: "Review errors",
  reviewTasks: "Review failing tasks",
  reviewConnections: "Review connections",
  title: "Operations overview",
  description:
    "Review unresolved errors, failing scheduled tasks and connected instance health.",
  errors: "Unresolved error classes",
  tasks: "Failing tasks",
  connections: "Unhealthy connections",
  errorAlert: "Unresolved error classes, warnings excluded ({{count}})",
  taskAlert: "Failing scheduled tasks ({{count}})",
  connectionAlert: "Connections needing attention ({{count}})",
  attention: "Needs attention",
  clear: "No open issues in these checks.",
  unavailable: "Some health checks are unavailable.",
  recent: "Recent activity",
  loading: "Loading system health",
  retry: "Retry",
  figures: {
    errorsOverTime: "Errors over time",
    errorsAttention: "Errors that need attention",
    recentUnresolved: "Unresolved groups seen in the last hour",
    occurrences: "Errors and warnings logged",
    onlyOpen: "Only those nobody resolved yet",
    withoutWarnings: "Warnings excluded",
  },
};
