export const translations = {
  tags: { maintenance: "Maintenance" },
  post: {
    title: "Hand guest work to accounts",
    titleShort: "Guest work handover",
    description:
      "Gives Create results, chats and folders made as a guest to the account that visitor signed up with. A visitor with two accounts is left alone.",
    submit: "Run",
    dryRun: "Dry run",
    dryRunHint: "List what would move and change nothing",
    undoKeys: "Undo these entries",
    undoKeysHint:
      "Undo keys from an earlier run. They go back to the guest visitor and nothing else moves.",
    found: "Found",
    changed: "Changed",
    accounts: "Accounts",
    rows: "Entries",
    nothing: "Nothing left behind",
    nothingHint:
      "Every guest entry with a clear owner is already in its account.",
    kindLabel: "Type",
    kind: { studio: "Create result", folder: "Folder", chat: "Chat" },
    undoKey: "Undo key",
    account: "Account",
    success: "Run finished",
    errors: {
      validation: {
        title: "Check the undo keys",
        description: "At least one key is not valid.",
      },
      access: { title: "No access", description: "Only admins can run this." },
      server: {
        title: "Run failed",
        description: "Nothing was changed. The error log has the cause.",
      },
      network: {
        title: "No connection",
        description: "Check your connection and run it again.",
      },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "Your input has not been sent yet.",
      },
    },
  },
};
