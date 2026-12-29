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
      edit: "Edited",
      write: "Edited",
      revert: "Reverted",
      restore: "Restored",
      create: "Created",
      delete: "Deleted",
      move: "Moved",
      protect: "Protection changed",
      pin: "Made a rule",
      unpin: "No longer a rule",
    },
  },
  fields: {
    onlyChange: {
      label: "One change only",
      description:
        "The changeId to look at. Leave it empty for the latest changes",
    },
    changeId: {
      label: "Change",
      description:
        "Leave it empty to take back what the last message of this chat changed. For anything else, the changeId from cortex-changes",
    },
    limit: {
      label: "How many",
      description: "How many entries to show, newest first",
    },
    everything: {
      label: "Everything",
      description: "Delete everything in the trash for good",
    },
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
    title: { content: "Name" },
    changeId: { content: "Change" },
    chatTitle: { content: "Chat" },
    taskName: { content: "Task" },
    fileCount: { content: "Files" },
    previousPath: { content: "Before" },
    reason: { content: "Reason" },
    undoId: { content: "Undo this undo" },
    deletedAt: { content: "Deleted" },
    deletedTotal: { text: "In the trash" },
    erased: { text: "Deleted for good" },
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
    firstChange: { content: "First changed words" },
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
    changeNotFound:
      "This change is not stored any more. Call cortex-changes to see what can be undone.",
    notInTrash: "This file is not in the trash.",
    chooseTrash:
      "Pass the revisionId of one deleted file, or everything true to empty the trash.",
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
      "List the stored versions of one cortex file, newest first. Each entry is one change: when it happened, who made it (AI or user), which tool made it (edit, write, revert, restore), lines added and removed, and whether it matches the current file. Use cortex-revision to see one version and its diff against the current file, and cortex-restore to bring a version back. The last 100 changes per file are kept.",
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
  changes: {
    title: "Recent Changes",
    titleShort: "Changes",
    description:
      "List what was changed in the user's files lately, newest first, one entry per request: everything the assistant did for one message of the user, with the chat it came from and what happened to each file (created, edited, moved, deleted). To take a whole request back, pass its changeId to cortex-undo. For the versions of one file use cortex-history.",
    status: { loading: "Loading changes...", done: "Changes" },
    submitButton: { label: "Show changes", loadingText: "Loading..." },
    success: {
      title: "Changes loaded",
      description: "What was changed lately",
    },
  },
  undo: {
    title: "Undo a Request",
    titleShort: "Undo",
    description:
      "Take back everything one request changed in the user's files: edited files get their old text, deleted files come back, moved files go home, new files go to the trash. A file that changed again since then stays as it is and is named with the reason. Protection stays as it is. The undo can be undone with the returned undoId. Without a changeId it takes back the last change of this chat; cortex-changes has the changeId of any other.",
    status: { loading: "Undoing...", done: "Undone" },
    submitButton: { label: "Undo", loadingText: "Undoing..." },
    success: {
      title: "Undone",
      description: "The files are back as they were",
    },
    changedSince:
      "It was changed again since then, so it stays as it is. Use cortex-history to bring back one version.",
  },
  trash: {
    title: "Trash",
    titleShort: "Trash",
    description:
      "List the user's deleted files, newest first. Deleting a file keeps its text here until the user deletes it for good. To put one back, call cortex-restore with its revisionId and beforeChange true.",
    status: { loading: "Loading trash...", done: "Trash" },
    submitButton: { label: "Show trash", loadingText: "Loading..." },
    success: { title: "Trash loaded", description: "Deleted files" },
  },
  trashDelete: {
    title: "Delete for Good",
    titleShort: "Delete permanently",
    description:
      "Delete one file from the trash for good, or everything in it, with all stored versions. This cannot be undone.",
    status: { loading: "Deleting...", done: "Deleted for good" },
    submitButton: { label: "Delete permanently", loadingText: "Deleting..." },
    success: {
      title: "Deleted for good",
      description: "The files and their versions are gone",
    },
  },
  widget: {
    askedUndo: "These files go back to how they were before.",
    noChangesTitle: "No changes yet",
    noChangesMessage:
      "When you or the assistant change a file, it shows up here.",
    oneChange: "Changed without a chat",
    moreFiles: "and {{count}} more",
    undoChange: "Undo",
    undoFiles: "Undo all {{count}} files",
    undoUndo: "Undo the undo",
    undoneFiles: "Back as they were",
    nothingToUndo: "Nothing to undo. The files are already as they were.",
    leftFiles: "Left as they are",
    confirmUndoTitle: "Undo everything from this request?",
    confirmUndoDescription:
      "All files it changed go back to how they were. Files that changed again since then stay. You can undo this too.",
    cancel: "Cancel",
    deleteForGood: "Delete permanently",
    emptyTrash: "Empty trash",
    confirmEraseTitle: "Delete this file for good?",
    confirmEraseDescription:
      "{{path}} and all its versions are gone after this. There is no way back.",
    confirmEmptyTitle: "Empty the trash?",
    confirmEmptyDescription:
      "All deleted files and their versions are gone after this. There is no way back.",
    trashEmptyTitle: "The trash is empty",
    trashEmptyMessage:
      "Deleted files stay here until you delete them for good.",
    versionTitle: "Version from {{date}}",
    emptyTitle: "No stored versions yet",
    emptyMessage:
      "Every change to this file shows up here. The last {{perFile}} per file are kept.",
    fileGone: "This file no longer exists. Restoring a version recreates it.",
    current: "Current",
    renamed: "Renamed",
    byAi: "Changed by the AI",
    byUser: "Changed by you",
    byBackground: "Changed by your AI on its own",
    earlierChanges: "Earlier changes to this file: {{count}}",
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
    failedTitle: "{{name}}: this did not load",
    failedText: "Your files are not affected.",
    retry: "Try again",
  },
};
