export const translations = {
  post: {
    title: "Reconcile subscriptions",
    titleShort: "Reconcile Plans",
    description:
      "Re-read Stripe and Whop subscriptions that stayed active past their end date from the provider and apply the answer through the webhook path. Also stops plans we ended that the provider still renews.",
    tag: "Payments",
    container: {
      title: "Reconcile subscriptions",
      description:
        "Plans past their cancel date or period end are checked against the provider",
    },
    fields: {
      graceHours: {
        label: "Grace (hours)",
        description: "Only plans overdue by at least this long",
      },
      limit: {
        label: "Max plans",
        description: "Upper bound of plans checked per run",
      },
      dryRun: {
        label: "Dry run",
        description: "Look up and count, change nothing",
      },
    },
    response: {
      checkedCount: "Checked plans",
      endedCount: "Ended plans",
      updatedCount: "Updated plans",
      failedCount: "Failed lookups",
      dryRun: "Dry run",
    },
    errors: {
      unauthorized: {
        title: "Unauthorized",
        description: "Sign in as an admin to run this",
      },
      forbidden: {
        title: "Forbidden",
        description: "Only admins can reconcile subscriptions",
      },
      server: {
        title: "Server error",
        description: "Subscriptions could not be reconciled",
      },
      unknown: { title: "Unknown error", description: "Something went wrong" },
      validation: {
        title: "Invalid input",
        description: "Check the hours and limit values",
      },
    },
    success: {
      title: "Subscriptions reconciled",
      description: "Overdue plans were checked against Stripe and Whop",
    },
  },
  task: {
    name: "Reconcile subscriptions",
    description:
      "Hourly: re-reads Stripe and Whop plans still active after their end date and stops plans we ended that still renew",
  },
};
