export const translations = {
  tags: { payment: "payment", invoice: "invoice" },
  title: "Settle customer credit",
  description:
    "Give a customer back what they paid beyond an invoice, for example after a credit note, or keep it for their next invoice.",
  invoiceId: {
    label: "Invoice",
    description: "The paid invoice the customer has credit on",
  },
  use: {
    label: "What happens with the money?",
    description: "Pay it back, or keep it for the customer's next invoice",
  },
  enums: {
    use: {
      payBack: "Pay it back",
      nextInvoice: "Keep it for the next invoice",
    },
  },
  amount: { label: "Amount", description: "Leave empty for the whole credit" },
  date: {
    label: "Paid back on",
    description: "The day the money leaves your account",
  },
  accountNodeId: {
    label: "From account",
    description: "Leave empty to use your main bank account",
  },
  response: {
    settledAmount: "Settled amount",
    remainingCredit: "Credit left",
    currency: "Currency",
  },
  success: {
    title: "Credit settled",
    description: "The customer credit is settled in the books.",
  },
  widget: {
    owed: "The customer paid {{amount}} too much.",
    back: "Back to the invoice",
    payBack: "Book the repayment",
    keep: "Keep the credit",
    paidBack:
      "{{amount}} booked as paid back. Send the money from your bank account if you have not done so yet.",
    kept: "{{amount}} kept. You can use it on the customer's next open invoice.",
  },
  problems: {
    amount: "Enter an amount between one cent and the customer's credit.",
    date: "The repayment day cannot be in the future.",
    bankAccount: "Choose an active bank or cash account of this company.",
    advanceAccount:
      "This company has no account for advances received. Create one in the chart of accounts or pay the money back.",
    noCustomer:
      "This invoice names no customer, so the credit cannot wait for a next invoice. Pay it back.",
    missingRate:
      "There is no exchange rate for this day. Add one under exchange rates.",
    posting:
      "Check the day, the open accounting period and the accounts of the invoice.",
  },
  errors: {
    validation: {
      title: "Check your entries",
      description: "Some fields are not valid",
    },
    network: { title: "Network error", description: "Check your connection" },
    unauthorized: {
      title: "Not signed in",
      description: "Sign in to manage invoices",
    },
    forbidden: {
      title: "No access",
      description: "You need permission to manage this invoice",
    },
    notFound: {
      title: "Invoice not found",
      description: "This invoice does not exist",
    },
    server: {
      title: "Server error",
      description: "The credit could not be settled",
    },
    unknown: {
      title: "Unknown error",
      description: "Something unexpected went wrong",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "You have not saved your changes",
    },
    conflict: {
      title: "The customer has no credit on this invoice",
      description: "Only money paid beyond the invoice can be settled",
    },
  },
};
