export const translations = {
  get: {
    errors: {
      validation: {
        title: "Validation Error",
        description: "Invalid request parameters",
      },
      network: {
        title: "Network Error",
        description: "Failed to connect to the server",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "You must be logged in to access custom skills",
      },
      forbidden: {
        title: "Forbidden",
        description: "You don't have permission to access this resource",
      },
      notFound: {
        title: "Not Found",
        description: "The requested resource was not found",
      },
      server: {
        title: "Server Error",
        description: "An error occurred while retrieving skills",
      },
      unknown: {
        title: "Unknown Error",
        description: "An unexpected error occurred",
      },
      unsavedChanges: {
        title: "Unsaved Changes",
        description: "You have unsaved changes",
      },
      conflict: {
        title: "Conflict",
        description: "A conflict occurred with the current state",
      },
    },
  },
  title: "AI activity",
  description:
    "Review the model catalog and conversations created in the last seven days.",
  models: "Models in catalog",
  providers: "Model providers",
  skills: "Published community skills",
  conversations: "New conversations",
  reported: "Reported skills",
  attention: "Needs review",
  clear: "No reported skills.",
  unavailable: "Moderation status unavailable.",
  recent: "Recent activity",
  loading: "Loading AI activity…",
  failed: "Unable to load AI activity.",
  moderation: "Moderation",
  reportedTotal: "Reported skills: {{count}}",
  reviewSkills: "Review reported skills",
  reviewChats: "Open chat moderation",
  conversationActivity: "Conversation activity",
  conversationPeriod:
    "{{from}} to {{to}}, compared with the previous period (UTC)",
  catalog: "Current catalog",
  retry: "Try again",
};
