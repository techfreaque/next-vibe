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
  },
  schedule: {
    title: "Change payment",
    titleShort: "Change",
    description:
      "Move the pay date, pay only part of the bill, or hold it back. Leave a field empty to keep it.",
    success: "Saved",
    submit: "Save",
  },
  release: {
    noPayingAccountHint: "Add its IBAN once. Every payment run then uses it.",
    noPayingAccount: "Your company has no bank account to pay from",
    paidEarly: "Planned for {{date}}, goes out early in this run",
    plannedFor: "Planned for {{date}}",
    nothing: "No bill can be paid by this day",
    nothingHint:
      "A bill must be approved and planned by this day, and its supplier needs a bank account.",
  },
  sums: {
    open: "You owe your suppliers",
    due: "Of that, ready by {{date}} and in no run yet",
    inBatch: "Already in a payment run",
    held: "On hold",
    awaitingBank: "Paid according to the receipt, bank entry still missing",
    later: "Planned for later",
    discounts: "Discount you save",
    overdue: "Overdue, already included above",
    openShort: "You owe your suppliers {{amount}}",
    blocked: "Something to solve first",
    asOf: "As of {{date}}",
  },
  fields: {
    acceptWarning: "Warning that is right",
    acceptWarningHint:
      "Notes that you checked this warning of the bill and it is right as it is.",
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
    currency: "Currency",
    batchNumber: "Payment run",
    billCount: "Bills",
    executionDate: "Execution date",
    isOverdue: "Overdue",
    isOverdueHint:
      "Every open bill past its due date, also in a payment run or on hold.",
    amount: "Amount",
    supplier: "Supplier",
    billNumber: "Bill number",
    dueDate: "Due",
    open: "Still open",
    dateSource: "Why this day",
    status: "Status",
    blocked: "Solve first",
    blockedHint:
      "Bills that cannot be paid until something is solved: not approved, or something is wrong with the bank account or amount. Bills on hold or in a payment run are not counted here.",
    changedRunHint: "A run you are changing: its bills count as free.",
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
      "This bill is already in payment run {{batchNumber}}. Take it out of the run to change it.",
    dateInPast: "The pay date is in the past.",
    amountAboveOpen: "The amount is higher than what is still open ({{open}}).",
  },
  account: {
    title: "Supplier's bank account",
    titleShort: "Bank account",
    description:
      "Your payments to this supplier go to this account. It is saved for all of their bills.",
    iban: "Supplier's IBAN",
    ibanHint: "You find it on the supplier's bill.",
    bic: "BIC (optional)",
    bicHint: "Not needed for accounts in Europe.",
    confirmShared: "Yes, both suppliers use this account",
    confirmSharedHint:
      "For example two companies of one group. We will not ask again for them.",
    sharedRefused:
      "{{names}} has the same bank account. Correct the IBAN, or confirm below that they share it.",
    otherWrong:
      "Is it wrong for {{names}} instead? Then correct it in that contact.",
    save: "Save bank account",
    success: "Bank account saved",
    badIban: "This IBAN is not valid. Check it for a typo.",
    badBic: "This BIC is not valid. Leave it empty if you are not sure.",
  },
};
