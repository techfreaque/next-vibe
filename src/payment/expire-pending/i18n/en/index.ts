export const translations = {
  post: {
    title: "Expire Pending Payments",
    titleShort: "Expire Pending",
    description:
      "Mark checkouts that stayed unpaid for too long as expired, so payment lists and funnels show real numbers.",
    tag: "Payments",
    container: {
      title: "Expire Pending Payments",
      description: "Checkouts still pending after the cutoff were never paid",
    },
    fields: {
      olderThanHours: {
        label: "Older than (hours)",
        description:
          "Pending checkouts opened before this many hours ago expire",
      },
      dryRun: {
        label: "Dry run",
        description: "Only count, change nothing",
      },
    },
    response: {
      expiredCount: "Expired checkouts",
      dryRun: "Dry run",
    },
    errors: {
      unauthorized: {
        title: "Unauthorized",
        description: "Sign in as an admin to run this",
      },
      forbidden: {
        title: "Forbidden",
        description: "Only admins can expire payments",
      },
      server: {
        title: "Server error",
        description: "Pending payments could not be expired",
      },
      unknown: { title: "Unknown error", description: "Something went wrong" },
      validation: {
        title: "Invalid input",
        description: "Check the hours value",
      },
    },
    success: {
      title: "Pending payments expired",
      description: "Stale checkouts are marked expired",
    },
  },
  task: {
    name: "Expire Pending Payments",
    description:
      "Hourly: checkouts still pending after 24 hours become expired",
  },
};
