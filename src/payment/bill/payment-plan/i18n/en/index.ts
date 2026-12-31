export const translations = {
  enums: {
    planStatus: {
      planned: "Planned",
      held: "On hold",
      inBatch: "In payment run",
      awaitingBank: "Paid, waiting for the bank",
    },
    dateSource: {
      dueDate: "Due date",
      discount: "Discount deadline",
      manual: "Set by hand",
      billDate: "Bill date",
    },
  },
  tags: {
    bills: "supplier bills",
    paymentPlan: "payment plan",
  },
  plan: {
    payDue: "Pay due bills",
    noDueDate: "No due date recorded",
    batchAmountHint:
      "The amount shown is from the current plan. Open the run to see its saved amount.",
    title: "Payment plan",
    titleShort: "Payment plan",
    description:
      "When each open supplier bill gets paid and how much. Discounts are paid on their last day, everything else on its due date.",
    success: "Payment plan loaded",
    release: "Create payment run",
    batches: "Payment runs",
    empty: "Nothing to pay",
    emptyMessage: "No received or approved supplier bills are open.",
    addIban: "Add bank account",
    dueBy: "To pay by {{date}}",
  },
  schedule: {
    title: "Change payment",
    titleShort: "Change",
    description:
      "Move the pay date, pay only part of the bill, or hold it back. Leave a field empty to keep it.",
    success: "Saved",
    submit: "Save",
    noIban: "This supplier has no bank account yet",
    noIbanHint:
      "The bill stays out of payment runs until you add it. Then it counts for all bills of this supplier.",
  },
  release: {
    noPayingAccountHint: "Add its IBAN once. Every payment run then uses it.",
    noPayingAccount: "Your company has no bank account to pay from",
    paidEarly: "Planned for {{date}}, goes out early in this run",
    plannedFor: "Planned for {{date}}",
    title: "Create payment run",
    titleShort: "Payment run",
    description:
      "The ticked bills go into one payment run. Once it is approved, you can export the bank file.",
    success: "Payment run created",
    submit: "Create payment run",
    created:
      "Bills: {{count}} · {{amount}}, execution date {{date}}. It now waits for approval.",
    openBatch: "Open payment run",
    reasons: {
      alreadyPaid: "already paid according to the receipt",
      held: "on hold",
      notApproved: "not approved yet",
      noIban: "no bank account",
    },
    solve: {
      notApproved: "Open bill",
    },
    summary: "Bills: {{count}} · {{amount}}",
    nothing: "No bill can be paid by this day",
    nothingHint:
      "A bill must be approved and planned by this day, and its supplier needs a bank account.",
    leftOut: "Left out: {{count}}",
  },
  fields: {
    payingAccount: "Paid from",
    untilDay: "Until {{date}}",
    companyId: "Company",
    until: "Plan until",
    untilHint:
      "Shows bills to pay up to this day. Empty means four weeks ahead.",
    totals: "Totals",
    days: "Visible bills by payment day",
    bills: "Bills",
    billId: "Bill",
    plannedDate: "Pay on",
    plannedDateHint: "Day the bill should go out.",
    datePlaceholder: "2026-12-31",
    plannedAmount: "Amount to pay",
    plannedAmountHint: "For a part payment. Empty pays the open amount.",
    onHold: "Hold back",
    onHoldHint: "A held bill stays out of payment runs until you release it.",
    holdReason: "Reason for holding",
    note: "Note",
    reset: "Back to automatic",
    resetHint:
      "Removes your changes; the plan uses the due date or discount date again.",
    payDate: "Pay on",
    payDateHint:
      "Day the bank sends the money. Lists every bill planned up to this day.",
    currency: "Currency",
    currencyHint:
      "One payment run per currency. Empty means the company currency.",
    batchNumber: "Payment run",
    billCount: "Bills",
    executionDate: "Execution date",
    skipped: "Left out",
    overdue: "Overdue, runs included",
    isOverdue: "Overdue",
    isOverdueHint:
      "Every open bill past its due date, also in a payment run or on hold.",
    leftOut: "Not included: {{reason}}",
    discounts: "Discounts still available",
    amount: "Amount",
    supplier: "Supplier",
    billNumber: "Bill number",
    dueDate: "Due",
    open: "Still open",
    dateSource: "Why this day",
    status: "Status",
    blocked: "Cannot be paid yet",
    blockedHint:
      "Bills that are on hold, not approved or without a bank account.",
    billIdsHint:
      "Only these bills, whatever their pay date. Empty takes everything planned up to the pay date.",
  },
  errors: {
    validation: {
      title: "Check your input",
      description: "Some fields are missing or invalid.",
    },
    network: {
      title: "Network error",
      description: "The server could not be reached. Try again.",
    },
    unauthorized: {
      title: "Sign in required",
      description: "Sign in to continue.",
    },
    forbidden: {
      title: "No access",
      description:
        "You need accountant, admin or owner rights in this company to change the payment plan.",
    },
    notFound: {
      title: "Not found",
      description: "This bill or company does not exist.",
    },
    server: {
      title: "Something went wrong",
      description: "The change was not saved. Try again.",
    },
    unknown: {
      title: "Unexpected error",
      description: "Something unexpected happened. Try again.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "You have changes that are not saved yet.",
    },
    conflict: {
      title: "Not possible right now",
      description:
        "The record changed or is in the wrong state. Reload and try again.",
    },
    untilInPast: "The plan end date is in the past.",
    billNotFound: "This bill does not exist.",
    billNotOpen:
      "This bill is paid, voided or still a draft, so it is not in the plan.",
    billInBatch:
      "This bill is already in payment run {{batchNumber}}. Cancel the run to change it.",
    dateInPast: "The pay date is in the past.",
    amountAboveOpen: "The amount is higher than what is still open ({{open}}).",
    nothingToPay:
      "No approved bills in {{currency}} are planned up to {{date}}.",
  },
};
