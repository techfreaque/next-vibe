export const translations = {
  tags: { maintenance: "Maintenance" },
  post: {
    title: "Pin Saved Rule Files",
    titleShort: "Pin Rule Files",
    description:
      "Pin the rule files users saved in Cortex before saving pinned them by itself, so their rules reach every conversation. Files a user unpinned or archived stay as they are. A dry run only counts.",
    container: {
      title: "Rule Files",
      description: "Count or pin rule files without a pin",
    },
    fields: {
      dryRun: {
        label: "Dry run",
        description: "Count the files; change nothing",
      },
      userId: {
        label: "Account ID",
        description: "Limit the run to one account. Empty: all accounts",
      },
    },
    response: {
      files: "Files without a pin",
      users: "Accounts",
      filesOverLimit: "Files over the prompt limit",
      filesPinned: "Files pinned",
    },
    success: { title: "Done", description: "Rule files checked" },
  },
  errors: {
    server: {
      title: "Pinning failed",
      description: "The rule files could not be pinned",
    },
  },
};
