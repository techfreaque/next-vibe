export const translations = {
  tags: {
    cortex: "Cortex",
  },
  enums: {
    source: {
      ai: "AI",
      user: "User",
      background: "Background run",
      sync: "Sync",
    },
    operation: {
      edit: "Edit",
      write: "Write",
      revert: "Revert",
      restore: "Restore",
      create: "Create",
      delete: "Delete",
      move: "Move",
      protect: "Protect",
      pin: "Pin",
      unpin: "Unpin",
    },
  },
  fields: {
    path: {
      label: "File",
      description: "Cortex file path, e.g. /memories/identity/name.md",
      placeholder: "/memories/identity/name.md",
    },
    revisionId: {
      label: "Version",
      description: "revisionId of one entry from cortex-history",
    },
    beforeChange: {
      label: "Version before this change",
      description:
        "Restore the content from right before this change instead of right after it",
    },
  },
  response: {
    path: { content: "File" },
    fileExists: { text: "File exists" },
    total: { text: "Versions" },
    revisions: { content: "Versions" },
    revisionId: { content: "Version" },
    createdAt: { content: "Changed" },
    source: { content: "Changed by" },
    operation: { content: "Tool" },
    added: { content: "Lines added" },
    removed: { content: "Lines removed" },
    size: { content: "Size" },
    isCurrent: { text: "Current version" },
    content: { content: "Content of this version" },
    changeDiff: { content: "What this change did" },
    currentDiff: { content: "What restoring would change" },
    changed: { text: "Restored" },
    newRevisionId: { content: "Undo version" },
    updatedAt: { content: "Updated" },
  },
  errors: {
    validation: {
      title: "Bad Input",
      description:
        "Pass a cortex file path or a revisionId from cortex-history",
    },
    network: { title: "Offline", description: "Can't reach the server" },
    unauthorized: { title: "Not Logged In", description: "Log in first" },
    forbidden: {
      title: "No Access",
      description: "You can't change this file",
    },
    notFound: {
      title: "Version Not Found",
      description: "This version is no longer stored",
    },
    revisionNotFound:
      "This version is no longer stored. Only the last {{perFile}} changes per file are kept. Call cortex-history to see what is left.",
    server: {
      title: "Server Error",
      description: "Could not load the history",
    },
    unknown: { title: "Error", description: "Something went wrong" },
    unsavedChanges: {
      title: "Unsaved Changes",
      description: "Save or discard first",
    },
    conflict: {
      title: "Conflict",
      description: "The file changed while restoring. Try again.",
    },
  },
  list: {
    title: "File History",
    titleShort: "History",
    description:
      "List the stored versions of one cortex file, newest first. Each entry is one change: when it happened, who made it (AI or user), which tool made it (edit, write, revert, restore), lines added and removed, and whether it matches the current file. Use cortex-revision to see one version and its diff against the current file, and cortex-restore to bring a version back. The last 20 changes per file are kept.",
    dynamicTitle: "History of {{path}}",
    status: {
      loading: "Loading history...",
      done: "History",
    },
    submitButton: {
      label: "Show history",
      loadingText: "Loading...",
    },
    success: {
      title: "History loaded",
      description: "Stored versions of the file",
    },
  },
  view: {
    title: "File Version",
    titleShort: "Version",
    description:
      "Show one stored version of a cortex file: its full content, what that change did (diff before to after) and how it differs from the current file (currentDiff is exactly what cortex-restore would apply). Get the revisionId from cortex-history.",
    dynamicTitle: "Version of {{path}}",
    status: {
      loading: "Loading version...",
      done: "Version",
    },
    submitButton: {
      label: "Show version",
      loadingText: "Loading...",
    },
    success: {
      title: "Version loaded",
      description: "Stored version with its diffs",
    },
  },
  restore: {
    title: "Restore File Version",
    titleShort: "Restore Version",
    description:
      "Bring back a stored version of a cortex file: writes the content right after that change as the current file. Set beforeChange to true to restore the content from right before that change instead, which undoes it and everything after it. Recreates the file if it was deleted. The restore is saved as a new version, so it can be undone: call again with the returned newRevisionId and beforeChange true. Get the revisionId from cortex-history.",
    dynamicTitle: "Restored {{path}}",
    status: {
      loading: "Restoring...",
      done: "Restored",
    },
    submitButton: {
      label: "Restore",
      loadingText: "Restoring...",
    },
    success: {
      title: "Version restored",
      description: "The file has the restored content",
    },
  },
  widget: {
    versionTitle: "Version from {{date}}",
    emptyTitle: "No stored versions yet",
    emptyMessage:
      "Every change to this file shows up here. The last {{perFile}} per file are kept.",
    fileGone: "This file no longer exists. Restoring a version recreates it.",
    current: "Current",
    byAi: "Changed by the AI",
    byUser: "Changed by you",
    byBackground: "Changed by a background run",
    bySync: "Synced from another device",
    view: "View",
    restore: "Restore",
    restoreBefore: "Restore version before this change",
    restoring: "Restoring...",
    restored: "Restored. The previous content is saved as a new version.",
    alreadyCurrent: "Nothing to restore. The file already has this content.",
    undo: "Undo restore",
    undone: "Restore undone.",
    sameAsCurrent: "This version matches the current file.",
    showContent: "Show content",
    hideContent: "Hide content",
    emptyContent: "Empty file",
    confirmTitle: "Restore this version?",
    confirmDescription:
      "{{path}} gets the content from {{date}}. The current content is kept as a version, so you can undo this.",
    confirmBeforeTitle: "Restore the version before this change?",
    confirmBeforeDescription:
      "{{path}} goes back to how it was right before the change from {{date}}. The current content is kept as a version, so you can undo this.",
    confirmCancel: "Keep current file",
    confirmProceed: "Restore",
  },
};
