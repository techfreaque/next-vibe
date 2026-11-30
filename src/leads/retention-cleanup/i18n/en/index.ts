export const translations = {
  tags: {
    maintenance: "Maintenance",
  },
  post: {
    title: "Lead Retention Cleanup",
    titleShort: "Lead Retention Cleanup",
    description:
      "Delete visitor records (IP, user agent, device) and their sessions once a visitor has been inactive for 12 months and never had an account. Newsletter subscribers, paid credits, CRM contacts and published content are always kept.",
    container: {
      title: "Lead Retention Cleanup",
      description: "Preview the scheduled cleanup",
    },
    fields: {
      batchSize: {
        label: "Max deletions",
        description:
          "Upper limit of leads deleted per run. The rest waits for the next run.",
      },
      dryRun: {
        label: "Dry run",
        description: "Count eligible leads without deleting anything",
      },
    },
    response: {
      cutoff: "Cutoff",
      leadsScanned: "Leads scanned",
      eligibleLeads: "Eligible leads",
      leadsDeleted: "Leads deleted",
      sessionsDeleted: "Sessions deleted",
      relatedRowsDeleted: "Related rows deleted",
      skippedAccountLinked: "Kept: linked to an account",
      skippedNotGuest: "Kept: not a plain visitor record",
      skippedNewsletter: "Kept: newsletter subscriber",
      skippedPaidCredits: "Kept: paid credits",
      skippedCrm: "Kept: CRM contact",
      skippedPublished: "Kept: published content",
      skippedRecentActivity: "Kept: active in the last 12 months",
      skippedComponentTooLarge: "Kept: lead group too large",
      skippedChanged: "Kept: changed during the run",
      deferred: "Deferred to next run",
      failed: "Failed",
      scanComplete: "Scan complete",
      executionTimeMs: "Execution time (ms)",
    },
    success: {
      title: "Cleanup done",
      description: "Lead retention scan finished",
    },
  },
  errors: {
    scheduledOnly: "Only the production lead retention cron can delete leads.",
    failed: "Lead retention cleanup failed: {{error}}",
    server: {
      title: "Cleanup error",
      description: "Lead retention cleanup failed",
    },
  },
  task: {
    name: "Lead Retention Cleanup",
    description:
      "Daily removal of visitor records inactive for 12 months that never became an account",
  },
};
