export const translations = {
  tags: {
    maintenance: "Maintenance",
  },
  post: {
    title: "Storage Purge",
    titleShort: "Storage Purge",
    description:
      "Delete the stored files of deleted accounts and expired guest visitors. Works through the purge queue; does nothing when it is empty.",
    container: {
      title: "Storage Purge",
      description: "Preview or run the purge queue",
    },
    fields: {
      auditOwnerIndex: {
        label: "Audit the owner index",
        description:
          "Scan storage for files missed by the owner index in queued purges",
      },
      dryRun: {
        label: "Dry run",
        description: "Count matching files without deleting them",
      },
    },
    response: {
      pendingJobs: "Pending jobs",
      completedJobs: "Jobs completed",
      namespacesScanned: "Namespaces scanned",
      filesMatched: "Matching files",
      bytesMatched: "Matching bytes",
      filesDeleted: "Files deleted",
      bytesDeleted: "Bytes deleted",
      failed: "Failed",
      scanComplete: "Scan complete",
      executionTimeMs: "Execution time (ms)",
    },
    success: {
      title: "Purge done",
      description: "Storage purge run finished",
    },
  },
  errors: {
    failed: "Storage purge failed: {{error}}",
    server: {
      title: "Purge error",
      description: "Storage purge failed",
    },
  },
  task: {
    auditName: "Storage purge audit",
    auditDescription: "Check queued purges for files missed by the owner index",
    name: "Storage Purge",
    description:
      "Removal every 15 minutes of stored files that belong to deleted accounts and expired guests",
  },
};
