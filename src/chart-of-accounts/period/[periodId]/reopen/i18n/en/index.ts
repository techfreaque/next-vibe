export const translations = {
  title: "Reopen period",
  titleShort: "Reopen period",
  description:
    "Reopen an ordinary accounting lock so entries can be posted again. An accounting year’s legal status must be checked first.",
  tag: "Accounting period",
  periodId: {
    label: "Accounting period",
    description: "Choose a closed accounting period.",
    placeholder: "Choose a period",
  },
  closedAt: "Lock timestamp",
  reason: {
    label: "Reason for reopening",
    description: "Record why this period needs to be reopened.",
  },
  confirm: {
    label:
      "I verified that this is an ordinary lock and that every affected fiscal year can still be changed.",
    description: "Check the approval and filing records before you confirm.",
  },
  success: {
    title: "Period reopened",
    description:
      "The period is open for posting. Your reason is recorded in its history.",
  },
  widget: {
    back: "Back",
    loading: "Checking the period…",
  },
  history: {
    title: "Recent reopenings",
    event: "{{reopenedAt}} UTC · Actor {{actor}}",
  },
  errors: {
    unauthorized: {
      title: "Sign in required",
      description: "Sign in to reopen a period.",
    },
    validation: {
      title: "Confirmation incomplete",
      description:
        "Give a reason and confirm the period is eligible for reopening.",
    },
    forbidden: {
      title: "Access denied",
      description: "A company administrator or owner must reopen this period.",
    },
    server: {
      title: "Period could not be reopened",
      description: "Try again or contact support.",
    },
    unknown: {
      title: "Unexpected error",
      description: "Try reopening the period again.",
    },
    conflict: {
      title: "Reopening unavailable",
      description:
        "The lock has changed, finality evidence exists, or the ordinary lock could not be verified. Reload the period to check its status.",
    },
    network: {
      title: "Connection lost",
      description: "Check your connection and try again.",
    },
    notFound: {
      title: "Period unavailable",
      description: "The accounting period could not be loaded.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "Your reason has not been saved.",
    },
  },
};
