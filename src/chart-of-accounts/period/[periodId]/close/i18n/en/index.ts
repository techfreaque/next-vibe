export const translations = {
  post: {
    title: "Close period",
    titleShort: "Close period",
    description:
      "Close an accounting period after posting or removing all draft journal entries.",
    periodId: {
      label: "Accounting period",
      description: "Choose the open period to close",
      placeholder: "Choose a period",
    },
    errors: {
      unauthorized: { title: "Unauthorized", description: "Login required" },
      validation: {
        title: "Validation error",
        description: "Choose a valid accounting period",
      },
      forbidden: {
        title: "Forbidden",
        description: "Accountant role required to close periods",
      },
      server: { title: "Server error", description: "Could not close period" },
      unknown: {
        title: "Unknown error",
        description: "An unexpected error occurred",
      },
      conflict: {
        title: "Draft entries exist",
        description: "All journal entries must be posted before closing",
      },
      network: {
        title: "Network error",
        description: "Could not reach the server",
      },
      notFound: { title: "Not found", description: "Period not found" },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "You have unsaved changes",
      },
    },
    success: {
      title: "Period closed",
      description: "The accounting period has been closed",
    },
    widget: {
      closeNamed: "Close {{name}}",
      draftCount: "Draft journal entries",
      reviewDrafts: "Review draft entries",
      checkingPeriod: "Checking period details…",
      checkingDrafts: "Checking draft journal entries…",
      previewFailed: "Could not load period details",
      draftCheckFailed: "Could not verify draft journal entries",
      alreadyClosedTitle: "Period already closed",
      alreadyClosedMessage:
        "This accounting period is already closed. No further action is required.",
      notOpenTitle: "Period cannot be closed",
      notOpenMessage:
        "Only open accounting periods can be closed. Locked periods cannot be closed again.",
      draftsBlocking:
        "{{count}} draft journal entries are still open in this period. Post or remove them before closing.",
      unbalancedWarning:
        "Posted debits and credits do not balance for this period. Check the trial balance and posting review before closing.",
      closedLabel: "Closed",
      failedLabel: "Failed",
      confirmTitle: "Close accounting period?",
      confirmDescription:
        "Closing this period is permanent. No new journal entries can be posted to a closed period.",
      confirmButton: "Yes, close period",
      cancelButton: "Cancel",
    },
  },
  title: "Close period",
  description: "Close an accounting period",
  category: "Chart of Accounts",
  tag: "Period",
};
