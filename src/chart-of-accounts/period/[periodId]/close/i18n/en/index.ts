export const translations = {
  checklist: {
    title: "Closing checklist",
    bank: "Unmatched bank lines",
    bills: "Bills awaiting review",
    drafts: "Draft journal entries",
    vat: "VAT rate exceptions",
    vatUnavailable: "No VAT rate evidence",
    vatScope:
      "Accountant · Rates on posted sales invoices with a recorded supply date.",
    accountant: "Owner · Accountant",
    openRecord: "Open {{reference}}",
    more: "{{count}} more records. Resolve the visible records and refresh.",
    backToChecklist: "Back to closing checklist",
    refresh: "Refresh checks",
    accruals: "Review accruals",
    accrualEvidence: "Accrual review evidence",
    accrualHelp:
      "Enter the accrual working paper or journal reference. If no accruals apply, record the basis for that decision.",
    statutory: "Statutory approvals",
    statutoryHelp:
      "Your accountant reviews and approves statutory returns separately. This lock records the accounting review.",
    receipt: "Period lock record",
    actor: "Locked by",
    time: "Locked at (UTC)",
    lockButton: "Lock period",
    lockHelp:
      "Locking prevents new postings and journal changes in these dates. A company admin or owner can reopen an ordinary lock.",
    adminOnly: "A company admin or owner must sign off and lock this period.",
    reviewAccess:
      "An accountant, company admin or owner can review this checklist.",
    conflict: "Period cannot be locked",
    blocked: "Resolve the open checklist items and refresh before locking.",
    stale: "The period changed. Refresh the checklist and review it again.",
  },
  post: {
    title: "Close period",
    titleShort: "Close period",
    description: "Review the closing checklist and lock an accounting period.",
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
        description: "Company admin or owner role required to lock periods",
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
        "Closing blocks new journal entries until an authorized administrator reopens the period.",
      confirmButton: "Yes, close period",
      cancelButton: "Cancel",
    },
  },
  title: "Close period",
  description: "Close an accounting period",
  category: "Chart of Accounts",
  tag: "Period",
};
