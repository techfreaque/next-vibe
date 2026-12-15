export const translations = {
  tags: { payment: "payment", invoice: "invoice" },
  invoiceId: {
    label: "Invoice",
    description: "Invoice to settle from the customer's advance",
  },
  amount: {
    label: "Amount to apply",
    description:
      "Leave empty to apply as much as the invoice and the advance allow.",
    placeholder: "0.00",
  },
  appliedAt: { label: "Date", description: "Posting date of the settlement" },
  response: {
    currency: "Currency",
    openAmount: "Still open",
    availableAdvance: "Customer advance left",
    hasCustomer: "Customer linked",
    appliedAmount: "Applied",
  },
  get: {
    title: "Customer advance",
    titleShort: "Advance",
    description:
      "Open amount of this invoice and the advance its customer has left to apply.",
    success: {
      title: "Advance loaded",
      description: "Customer advance loaded",
    },
  },
  post: {
    title: "Apply customer advance",
    titleShort: "Apply advance",
    description:
      "Settle this invoice from money the customer paid in advance or overpaid on an earlier invoice.",
    success: {
      title: "Advance applied",
      description: "The invoice was settled from the customer's advance",
    },
  },
  errors: {
    requestKeyConflict:
      "This request key already belongs to a different request.",
    validation: {
      title: "Check the input",
      description: "Some fields are invalid",
    },
    network: { title: "Network error", description: "Check your connection" },
    unauthorized: {
      title: "Not signed in",
      description: "Sign in to manage invoices",
    },
    forbidden: {
      title: "Access denied",
      description: "You need permission to manage this invoice",
    },
    notFound: {
      title: "Invoice not found",
      description: "This invoice does not exist",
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
      title: "Invoice cannot be settled",
      description: "Only open invoices with an open amount can take an advance",
    },
    amountPrecision: "Enter a positive amount with at most two decimal places.",
    ledgerRequired:
      "Advances need an invoice that belongs to a company ledger.",
    notOpen: "Only open invoices with an open amount can take an advance.",
    noCustomer: "This invoice names no customer. Link a contact first.",
    noAdvance: "This customer has no advance left in this currency.",
    moreThanOpen: "The amount exceeds the open amount of the invoice.",
    moreThanAdvance: "The amount exceeds the advance the customer has left.",
    advanceAccount:
      "This company has no active customer advances account. Add one with the type Customer advances received.",
    issuancePosting:
      "The invoice needs a posted receivable before an advance can be applied.",
    posting:
      "Check the date, the open accounting period and the posting accounts.",
  },
  widget: {
    loading: "Loading invoice…",
    back: "Back",
    details: "Apply advance",
    submit: "Apply advance",
    applied: "{{amount}} applied. {{open}} still open.",
    settled: "Invoice settled from the advance.",
    open: "Open: {{amount}}",
    available: "Advance left: {{amount}}",
    noAdvanceTitle: "No advance to apply",
    noAdvanceMessage:
      "When a customer pays more than an invoice, record the payment with the option to keep the excess as customer advance.",
    apply: "Apply advance",
    viewInvoice: "View invoice",
    retry: "Try again",
  },
  enums: {
    invoiceStatus: {
      draft: "Draft",
      open: "Open",
      paid: "Paid",
      void: "Void",
      uncollectible: "Uncollectible",
    },
  },
  requestKey: {
    label: "Request key",
    description:
      "Send the same key to retry this request without booking it twice. Use a new key for the next one.",
  },
};
