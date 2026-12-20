export const translations = {
  post: {
    title: "Historical payment risk",
    titleShort: "Payment risk",
    description:
      "Score past Whop card payments for review using the current rules.",
    tag: "Payments",
    submit: "Score a batch",
    fields: {
      limit: {
        label: "Batch size",
        description: "Maximum payments to score per run",
      },
    },
    response: {
      rulesVersion: "Rules version",
      scored: "Scored this run",
      remaining: "Remaining",
      low: "Low",
      highUnclear: "Identity review",
      clear: "Clear risk",
    },
    errors: {
      unauthorized: {
        title: "Sign-in required",
        description: "Sign in as an admin to run this.",
      },
      forbidden: {
        title: "Access denied",
        description: "This requires admin access.",
      },
      server: {
        title: "Scoring failed",
        description: "The payment risk batch could not finish.",
      },
      unknown: {
        title: "Unexpected error",
        description: "Try running the batch again.",
      },
      validation: {
        title: "Invalid input",
        description: "Check the batch size.",
      },
    },
    success: {
      title: "Batch finished",
      description: "The historical risk scores are available for review.",
    },
  },
  task: {
    name: "Historical payment risk",
    description:
      "Score past Whop card payments for review using the current rules.",
  },
};
