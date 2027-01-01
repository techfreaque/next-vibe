export const translations = {
  figureNames: {
    total: "All subscriptions",
  },
  get: {
    title: "Subscription Overview",
    titleShort: "Dashboard",
    description: "Active, ending and trial subscriptions",
    period: "Period",
    errors: {
      unauthorized: {
        title: "Sign In Required",
        description: "Please sign in to view your subscription",
      },
      validation: {
        title: "Validation Error",
        description: "Invalid parameters",
      },
      forbidden: {
        title: "Access Denied",
        description: "You don't have permission to view this",
      },
      server: {
        title: "Server Error",
        description: "Unable to load subscription data",
      },
      unknown: {
        title: "Unknown Error",
        description: "Something unexpected happened",
      },
      conflict: { title: "Conflict", description: "Data conflict" },
      network: {
        title: "Connection Error",
        description: "Check your internet connection",
      },
      notFound: {
        title: "Not Found",
        description: "No subscription found",
      },
      unsavedChanges: {
        title: "Unsaved Changes",
        description: "You have unsaved changes",
      },
    },
    success: {
      title: "Loaded",
      description: "Subscription data loaded",
    },
    response: {
      activeCount: "Subscriptions active now",
      cancelingCount: "Subscriptions that end soon",
      trialCount: "Subscriptions on trial",
      totalCount: "Total",
    },
  },
  widget: {
    renewalDiagnostics: "Renewals and payment failures",
    mySubscription: "My Subscription",
    manage: "Manage",
  },
  figures: {
    title: "Subscription figures",
    description:
      "Active, canceling and trial subscriptions, as numbers for dashboards.",
    only: "Only these figures",
    byStatus: "Subscriptions by status",
    byInterval: "Running plans by billing interval",
    interval: "Billing interval",
    status: "Status",
    count: "Subscriptions",
    canceledWithReason: "Cancellations with a reason",
    cancelReasons: "Why plans were canceled",
    cancelAnswers: "Answers of people who canceled",
    reason: "Reason",
    plans: "Plans",
    followUps: "Further answers",
    words: "In their words",
    canceledAt: "Canceled",
    plan: "Plan",
    cancellations: "Cancellations",
    cancelCostly: "Models people found too expensive",
    paidPerAnswer: "They paid per answer",
    model: "Model",
  },
};
