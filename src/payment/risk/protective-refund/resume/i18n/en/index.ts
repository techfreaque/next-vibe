export const translations = {
  post: {
    title: "Automatic protective refunds",
    titleShort: "Auto refunds",
    description:
      "Checks credit packs bought on a new plan 24 h after purchase: under 10% of plan and pack credits used opens a protective refund. Also resends refunds the provider refused for low merchant balance and finishes refunds that were interrupted. Credits stay until a refund confirms; the customer gets the notice when the case is fully refunded.",
    tag: "Payments",
    submit: "Run now",
    fields: {
      limit: {
        label: "Max cases",
        description: "Upper bound of cases retried per run",
      },
    },
    response: {
      packsChecked: "Packs checked",
      packsRefunded: "Packs refunded",
      packsDropped: "Packs dropped",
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
    name: "Automatic protective refunds",
    description:
      "Every 30 minutes: decides unused-plan packs 24 h after purchase and sends refunds again that were refused for low balance or interrupted",
  },
};
