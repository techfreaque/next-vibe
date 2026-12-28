export const translations = {
  title: "Reverse supplier payment",
  description:
    "Record why this payment is being corrected. Its original entry stays in the journal.",
  billId: "Bill reference",
  entryId: "Payment posting reference",
  date: "Reversal date",
  reason: "Reason for reversal",
  reasonPlaceholder: "For example, the bank returned the transfer",
  datePlaceholder: "Today",
  viewBill: "View bill",
  reversal: "Reversal entry",
  originalDate: "Original payment date",
  paymentAmount: "Payment amount",
  postingStatus: "Posting status",
  viewReversal: "View reversal entry",
  cancel: "Cancel",
  confirmTitle: "Post this payment reversal?",
  confirm: "Post reversal",
  success: {
    title: "Payment reversed",
    description: "The bill balance now reflects the reversal.",
  },
  noPayments: "This document has no posted payments you can undo.",
  invalidDate: "Enter a date from the original payment date through today.",
  noPeriod: "There is no open accounting period for this date.",
  invalidPayment: "This payment cannot be reversed for this bill.",
  advanceUsed:
    "Part of the over-payment on this payment was already used on another bill. Reverse that use first.",
  invalidLines:
    "The saved payment lines are incomplete or belong to another currency or company.",
  errors: {
    unauthorized: {
      title: "Unauthorized",
      description: "Authentication required",
    },
    validation: {
      title: "Validation error",
      description: "Invalid reversal parameters",
    },
    server: {
      title: "Server error",
      description: "Internal server error occurred",
    },
    unknown: {
      title: "Unknown error",
      description: "An unknown error occurred",
    },
    network: {
      title: "Network error",
      description: "Network error occurred",
    },
    forbidden: {
      title: "Forbidden",
      description: "You need the accountant role to reverse bill payments",
    },
    notFound: {
      title: "Not found",
      description: "Bill not found",
    },
    conflict: {
      title: "Conflict",
      description: "This payment was already reversed or cannot be reversed",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "There are unsaved changes",
    },
  },
  tags: {
    payment: "payment",
    bill: "bill",
  },
};
