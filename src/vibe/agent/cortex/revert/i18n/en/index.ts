export const translations = {
  post: {
    title: "Revert File Edit",
    titleShort: "Revert Edit",
    description:
      "Undo one cortex-edit or cortex-write: restore the file to the version right before that change. Pass the revisionId from that edit's result. If the file changed again after the edit, the call stops with a conflict; set force to true to restore the pre-edit version anyway and discard the later changes.",
    dynamicTitle: "Reverted {{path}}",
    status: {
      loading: "Reverting...",
      done: "Reverted",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      revisionId: {
        label: "Revision",
        description: "revisionId from the cortex-edit or cortex-write result",
      },
      force: {
        label: "Overwrite later changes",
        description:
          "Restore the pre-edit version even if the file changed after that edit",
      },
    },
    submitButton: {
      label: "Revert",
      loadingText: "Reverting...",
    },
    response: {
      path: { content: "Path" },
      changed: { text: "Restored" },
      forced: { text: "Later changes overwritten" },
      size: { text: "Size" },
      updatedAt: { content: "Updated" },
      newRevisionId: { content: "Undo revision" },
      diff: { content: "What changed" },
    },
    errors: {
      validation: {
        title: "Bad Input",
        description: "Pass a revisionId from an edit result",
      },
      network: { title: "Offline", description: "Can't reach server" },
      unauthorized: { title: "Not Logged In", description: "Log in first" },
      forbidden: {
        title: "No Access",
        description: "You can't change this file",
      },
      notFound: {
        title: "Revision Not Found",
        description: "This edit's history is no longer stored",
      },
      revisionNotFound:
        "This edit's history is no longer stored. Only the last {{perFile}} changes per file are kept.",
      server: { title: "Server Error", description: "Revert failed" },
      unknown: { title: "Error", description: "Something went wrong" },
      unsavedChanges: {
        title: "Unsaved Changes",
        description: "Save or discard first",
      },
      conflict: {
        title: "File Changed Since",
        description: "The file changed after this edit",
      },
      changedSince:
        "{{path}} changed after this edit. Reverting now also discards those later changes. Call again with force: true to restore the pre-edit version anyway.",
      fileGone:
        "{{path}} was deleted or moved after this edit. Call again with force: true to recreate it with the pre-edit content.",
    },
    success: {
      title: "Reverted",
      description: "File restored to the version before the edit",
    },
    widget: {
      showAll: "Show full diff ({{count}} lines)",
      showLess: "Show less",
      truncated: "Diff shortened. Read the file to see the rest.",
      noLineChanges: "No line changes",
      revert: "Revert this edit",
      reverting: "Reverting...",
      reverted: "Reverted. The file is back to the version before this edit.",
      revertedForced:
        "Reverted. The pre-edit version replaced the later changes.",
      alreadyReverted:
        "Nothing to revert. The file already matches the version before this edit.",
      conflictTitle: "This file changed after the edit",
      conflictDescription:
        "Restoring the pre-edit version also throws away every change made after it.",
      restoreAnyway: "Restore pre-edit version anyway",
      confirmTitle: "Overwrite the later changes?",
      confirmDescription:
        "{{path}} goes back to how it was before this edit. Changes made after it are lost, unless you revert this revert.",
      confirmCancel: "Keep current file",
      confirmProceed: "Restore anyway",
      undoRevert: "Undo revert",
      cliHint: "Undo: vibe cortex-revert --revisionId={{revisionId}}",
    },
  },
};
