export const translations = {
  title: "Undo payment",
  description:
    "For money that came back or a payment entered by mistake. The invoice is open again afterwards. The books keep both entries.",
  invoiceId: "Invoice reference",
  entryId: "Booking",
  date: "Undo as of",
  reason: "Why?",
  reasonPlaceholder: "For example, the bank returned this payment",
  datePlaceholder: "Today",
  viewInvoice: "View invoice",
  reversal: "Counter-entry",
  originalDate: "Paid on",
  receiptAmount: "Amount",
  postingStatus: "Posting status",
  viewReversal: "View counter-entry",
  cancel: "Cancel",
  confirmTitle: "Undo this payment?",
  confirm: "Undo payment",
  success: {
    title: "Payment undone",
    description: "The invoice is open again.",
  },
  noPayments: "This document has no posted payments you can undo.",
  invalidDate: "Enter a date from the original receipt date through today.",
  noPeriod: "There is no open accounting period for this date.",
  invalidReceipt: "This receipt cannot be reversed for this invoice.",
  advanceUsed:
    "Part of the over-payment on this receipt was already used on another invoice. Reverse that use first.",
  invalidLines:
    "The saved receipt lines are incomplete or belong to another currency or company.",
  errors: {
    unauthorized: {
      title: "Unauthorized",
      description: "Authentication required",
    },
    validation: {
      title: "Validation error",
      description: "Invalid payment parameters",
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
      description: "Access forbidden",
    },
    notFound: {
      title: "Not found",
      description: "Invoice not found",
    },
    conflict: {
      title: "Conflict",
      description: "Invoice is already paid or voided",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "There are unsaved changes",
    },
  },
  tags: { payment: "payment", invoice: "invoice" },
};
