export const translations = {
  title: "Void supplier bill",
  titleShort: "Void bill",
  description:
    "Withdraw a bill that was never approved, for example one entered twice or for the wrong order. It stays on file as voided and no longer counts as billed.",
  billId: "Bill reference",
  reason: "Reason",
  reasonPlaceholder: "For example, entered twice",
  status: "Status",
  voidedAt: "Voided on",
  cancel: "Cancel",
  confirmTitle: "Void this bill?",
  confirm: "Void bill",
  viewBill: "Back to the bill",
  notVoidable:
    "Only draft or received bills can be voided. Approved bills are corrected with a supplier credit note.",
  hasPayments: "Money was already matched to this bill. Undo that match first.",
  success: {
    title: "Bill voided",
    description: "The order quantities are free to bill again.",
  },
  errors: {
    unauthorized: {
      title: "Unauthorized",
      description: "Sign in to void bills",
    },
    validation: {
      title: "Check the input",
      description: "Enter a reason of up to 500 characters",
    },
    server: {
      title: "Server error",
      description: "The bill could not be voided. Nothing was changed.",
    },
    unknown: {
      title: "Unknown error",
      description: "Something went wrong. Nothing was changed.",
    },
    network: {
      title: "Network error",
      description: "The server could not be reached",
    },
    forbidden: {
      title: "No access",
      description: "You need the accountant role to void bills",
    },
    notFound: {
      title: "Not found",
      description: "Bill not found",
    },
    conflict: {
      title: "Cannot void",
      description: "This bill is approved, paid or already voided",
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
  enums: {
    billStatus: {
      DRAFT: "Draft",
      RECEIVED: "Received",
      APPROVED: "Approved",
      PAID: "Paid",
      DISPUTED: "Disputed",
      VOIDED: "Voided",
    },
  },
};
