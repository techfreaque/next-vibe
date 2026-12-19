export const translations = {
  cleanup: {
    tag: "Maintenance",
    post: {
      title: "Idempotency claim cleanup",
      titleShort: "Claim cleanup",
      description:
        "Delete idempotency claims older than 24 hours, in small batches",
      container: {
        title: "Cleanup result",
        description: "Expired claims deleted in this run",
      },
      response: {
        deleted: "Deleted claims",
        batches: "Batches",
        retentionHours: "Retention (hours)",
      },
      success: {
        title: "Claims cleaned",
        description: "Expired idempotency claims were deleted",
      },
    },
    errors: {
      server: {
        title: "Cleanup failed",
        description:
          "Expired idempotency claims could not be deleted. The next run tries again.",
      },
    },
    name: "Idempotency claim cleanup",
    description: "Hourly deletion of expired idempotency claims",
  },
};
