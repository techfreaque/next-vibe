export const translations = {
  tags: {
    maintenance: "Maintenance",
  },
  post: {
    title: "File Owner Index Backfill",
    titleShort: "Owner Index Backfill",
    description:
      "Scan all stored files and record which account or guest owns each one, so deleting an account finds its files without a full storage scan. A dry run only counts files that have no record yet.",
    container: {
      title: "File Owner Index",
      description: "Count or write the missing owner records",
    },
    fields: {
      dryRun: {
        label: "Dry run",
        description: "Count files without an owner record; write nothing",
      },
    },
    response: {
      namespacesScanned: "Folders scanned",
      filesScanned: "Files scanned",
      ownedFiles: "Files with an owner",
      missingRows: "Missing owner records",
      rowsWritten: "Records written",
      scanComplete: "Scan complete",
      executionTimeMs: "Execution time (ms)",
    },
    success: {
      title: "Backfill done",
      description: "Owner index scan finished",
    },
  },
  errors: {
    failed: "Owner index backfill failed: {{error}}",
    server: {
      title: "Backfill error",
      description: "The owner index backfill failed",
    },
  },
};
