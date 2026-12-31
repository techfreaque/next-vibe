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
  title: "AI overview",
  description: "See what needs you, who uses AI and what it costs.",
  models: "Models people can use",
  providers: "Connected providers",
  skills: "Published community skills",
  conversations: "New conversations",
  reported: "Reported skills",
  clear: "No reported skills.",
  unavailable: "Moderation status unavailable.",
  failed: "Unable to load AI activity.",
  moderation: "Moderation",
  reportedTotal: "Reported skills: {{count}}",
  reviewSkills: "Review reported skills",
  reviewChats: "Open chat moderation",
  conversationActivity: "Conversation activity",
  needsYou: "What needs you",
  nothingToDo: "Everything works. There is nothing to do.",
  noProvider: "No AI provider is connected",
  noProviderHint: "Connect one so that people can start.",
  openProviders: "Open providers",
  providerHint: {
    key: "Enter a new key.",
    balance: "Top up the balance.",
    account: "Check the balance and the limits of your account there.",
  },
  failedAnswers: "Failed answers",
  failedAccount:
    "Answers stopped because a provider refused your account: {{count}}",
  failedError: "Answers that ended with an error: {{count}}",
  failedErrorHint:
    "The error log shows the reason. If it keeps happening, offer another model.",
  otherModels: "Other models",
  openErrorLog: "Open error log",
  failedRefused: "Requests refused by a provider's own rules: {{count}}",
  failedRefusedHint: "Offer another model for them.",
  openModels: "Open models",
};
