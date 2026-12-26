export const translations = {
  tags: {
    payments: "payments",
  },
  run: {
    title: "Renewal reminders",
    titleShort: "Renewal reminders",
    description:
      "Mails Whop subscribers 3 days before their plan renews, once per billing period. Dry run lists who is due and sends nothing.",
    taskDescription:
      "Hourly: mail Whop subscribers 3 days before their plan renews",
    endingPlans: "Plans paid once",
    endingPlansHint:
      "Also mail plans that end instead of renewing (UPI), with a link to pay again",
    dryRun: "Dry run",
    dryRunHint: "List who is due without sending anything",
    due: "Due",
    sent: "Sent",
    steps: "Plans",
    submit: "Run reminders",
    success: "Renewal reminders checked",
    nothing: "No plan renews in the next 3 days",
    nothingHint:
      "Plans that renew within 3 days and still auto-renew show up here.",
    subscription: "Subscription",
    renewsAt: "Renews on",
    outcomeLabel: "Result",
    outcome: {
      due: "Due (dry run)",
      sent: "Sent",
      alreadySent: "Already sent for this period",
      failed: "Send failed, retried next run",
      noPayment: "No paid payment found",
    },
    errors: {
      validation: {
        title: "Invalid request",
        description: "Check the input and try again",
      },
      unauthorized: {
        title: "Sign in required",
        description: "Sign in as an admin",
      },
      forbidden: {
        title: "Access denied",
        description: "Admins only",
      },
      notFound: {
        title: "Not found",
        description: "Nothing to remind",
      },
      server: {
        title: "Server error",
        description: "The reminder run failed",
      },
      network: {
        title: "Network error",
        description: "Could not reach the server",
      },
      unknown: {
        title: "Unknown error",
        description: "Something went wrong",
      },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "Save your changes first",
      },
      conflict: {
        title: "Conflict",
        description: "Another run is in progress",
      },
    },
  },
};
