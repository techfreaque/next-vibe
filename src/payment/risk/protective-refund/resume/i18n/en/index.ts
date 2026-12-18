export const translations = {
  post: {
    title: "Retry refunds waiting for balance",
    titleShort: "Retry waiting refunds",
    description:
      "Send protective refunds again that the provider refused because the merchant balance was too low. Credits stay until a refund confirms; the customer gets the notice when the case is fully refunded.",
    tag: "Payments",
    submit: "Run now",
    fields: {
      limit: {
        label: "Max cases",
        description: "Upper bound of cases retried per run",
      },
    },
    response: {
      waitingCount: "Cases waiting",
      completedCount: "Fully refunded",
      stillWaitingCount: "Still waiting",
      noticesSent: "Notices sent",
    },
    errors: {
      unauthorized: {
        title: "Not signed in",
        description: "Sign in as an admin to run this",
      },
      forbidden: {
        title: "Not allowed",
        description: "Only admins can retry refunds",
      },
      server: {
        title: "Server error",
        description: "Waiting refunds could not be retried",
      },
      unknown: { title: "Unknown error", description: "Something went wrong" },
      validation: { title: "Invalid input", description: "Check the limit" },
    },
    success: {
      title: "Retry finished",
      description: "Waiting refunds were sent to the provider again",
    },
  },
  task: {
    name: "Retry refunds waiting for balance",
    description:
      "Every 30 minutes: sends protective refunds again that the provider refused for low balance",
  },
};
