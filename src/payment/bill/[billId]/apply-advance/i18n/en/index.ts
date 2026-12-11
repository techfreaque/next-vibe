export const translations = {
  tags: {
    payment: "payment",
    bill: "bill",
  },
  billId: {
    label: "Bill",
    description: "Bill to settle from the supplier's advance",
  },
  amount: {
    label: "Amount to apply",
    description:
      "Leave empty to apply as much as the bill and the advance allow.",
    placeholder: "0.00",
  },
  appliedAt: {
    label: "Date",
    description: "Posting date of the settlement",
  },
  response: {
    currency: "Currency",
    openAmount: "Still open",
    availableAdvance: "Supplier advance left",
    hasSupplier: "Supplier linked",
    appliedAmount: "Applied",
  },
  get: {
    title: "Supplier advance",
    titleShort: "Advance",
    description:
      "Open amount of this bill and the advance its supplier still holds for you.",
    success: {
      title: "Advance loaded",
      description: "Supplier advance loaded",
    },
  },
  post: {
    title: "Apply supplier advance",
    titleShort: "Apply advance",
    description:
      "Settle this bill from money you paid the supplier in advance or overpaid on an earlier bill.",
    success: {
      title: "Advance applied",
      description: "The bill was settled from the supplier's advance",
    },
  },
  errors: {
    requestKeyConflict:
      "This request key already belongs to a different request.",
    validation: {
      title: "Check the input",
      description: "Some fields are invalid",
    },
    network: {
      title: "Network error",
      description: "Check your connection",
    },
    unauthorized: {
      title: "Not signed in",
      description: "Sign in to manage bills",
    },
    forbidden: {
      title: "Access denied",
      description: "You need the accountant role to settle bills",
    },
    notFound: {
      title: "Bill not found",
      description: "This bill does not exist",
    },
    server: {
      title: "Server error",
      description: "Could not apply the advance",
    },
    unknown: {
      title: "Unknown error",
      description: "An unexpected error occurred",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "You have unsaved changes",
    },
    conflict: {
      title: "Bill cannot be settled",
      description:
        "Only approved bills with an open amount can take an advance",
    },
    amountPrecision: "Enter a positive amount with at most two decimal places.",
    notOpen: "Only approved bills with an open amount can take an advance.",
    noSupplier: "This bill names no supplier. Add the supplier first.",
    noAdvance: "This supplier holds no advance from you in this currency.",
    moreThanOpen: "The amount exceeds the open amount of the bill.",
    moreThanAdvance: "The amount exceeds the advance the supplier still holds.",
    advanceAccount:
      "This company has no active supplier advances account. Add one with the type Supplier advances paid.",
    approvalPosting:
      "The bill needs a posted payable before an advance can be applied.",
    posting:
      "Check the date, the open accounting period and the posting accounts.",
  },
  widget: {
    loading: "Loading bill…",
    back: "Back",
    details: "Apply advance",
    submit: "Apply advance",
    applied: "{{amount}} applied. {{open}} still open.",
    settled: "Bill settled from the advance.",
    open: "Open: {{amount}}",
    available: "Advance left: {{amount}}",
    noAdvanceTitle: "No advance to apply",
    noAdvanceMessage:
      "When you pay a supplier more than a bill, record the payment with the option to keep the excess as supplier advance.",
    apply: "Apply advance",
    viewBill: "View bill",
    retry: "Try again",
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
  requestKey: {
    label: "Request key",
    description:
      "Send the same key to retry this request without booking it twice. Use a new key for the next one.",
  },
};
