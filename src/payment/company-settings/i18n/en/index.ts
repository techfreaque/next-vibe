export const translations = {
  tags: {
    payment: "payment",
    settings: "settings",
  },
  settings: {
    stripeAccountLabelHint: "A note for you. Customers do not see it.",
    invalidBic: "The BIC {{value}} is not correct. It has 8 or 11 characters.",
    invalidIban:
      "The IBAN {{value}} is not correct. Compare it with your bank statement.",
    noBankHint:
      "Customers cannot see where to transfer the money. Add the account holder and the IBAN.",
    noBankTitle: "Your invoices show no bank account",
    title: "Payment settings",
    titleShort: "Settings",
    description:
      "Where your customers send the money and whether they can pay online.",
    saveTitle: "Change payment settings",
    saveSuccess: "Saved",
    loadSuccess: "Payment settings loaded",
    bankSection: "Bank transfer",
    bankAccountHolder: "Account holder",
    bankIban: "IBAN",
    bankBic: "BIC / SWIFT",
    stripeSection: "Paying online",
    stripeEnabled: "Put a payment link on every invoice",
    stripeAccountLabel: "Name of the payment account",
    stripeClearingAccountId: "Ledger account for online payments",
    autoBookStripePayments: "Book online payments by itself",
    onlinePaymentProvider: "Payment provider",
    onlinePaymentsPaused:
      "No payment provider is connected, so invoices carry no payment link. Customers pay by bank transfer.",
    recurringSection: "Recurring invoices",
    recurringInvoicesEnabled:
      "Write recurring invoices on their date by itself",
    saveAction: "Save",
    editAction: "Change",
    notConfigured: "Not set",
    enabledLabel: "On",
    disabledLabel: "Off",
    back: "Back",
    openRecurring: "Show all",
    pickCompany: "Choose a company to see its payment settings",
    retry: "Retry",
    noBankAction: "Add bank account",
  },
  fields: {
    companyId: "Company",
  },
  errors: {
    validation: {
      title: "Check your input",
      description: "Verify dates, amounts and required fields.",
    },
    network: {
      title: "Network error",
      description: "Check your connection and try again.",
    },
    unauthorized: {
      title: "Sign in required",
      description: "Sign in to manage recurring invoices and payment settings.",
    },
    forbidden: {
      title: "Access denied",
      description: "Your company role does not allow this action.",
    },
    notFound: {
      title: "Record not found",
      description: "The requested company, invoice or schedule does not exist.",
    },
    server: {
      title: "Operation failed",
      description: "Try again.",
    },
    unknown: {
      title: "Unexpected error",
      description: "Try again.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "Your changes are still in this form.",
    },
    conflict: {
      title: "Action blocked",
      description: "Check the invoice or company settings state.",
    },
  },
};
