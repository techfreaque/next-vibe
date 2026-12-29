export const translations = {
  title: "Record an expense",
  description:
    "Say what you paid for and how much. The booking follows by itself.",
  fields: {
    company: "Company",
    amount: "How much?",
    amountHelp: "What you paid in total, VAT included.",
    purpose: "What was it for?",
    purposePlaceholder: "For example parking, postage, coffee",
    account: "Kind of cost",
    accountHelp: "Left out, the words of the expense decide.",
    paidFrom: "Paid from",
    paidFromHelp: "Cash or bank account. Left out, it is cash.",
    date: "When?",
    dateHelp: "Left out, it is today.",
    taxRate: "VAT on the receipt",
    taxRateHelp:
      "The rate printed on the receipt, 0.19 for 19 %. Leave it at 0 when none is shown.",
    taxOther: "Other rate",
    receipt: "Receipt (optional)",
    receiptHelp: "A photo or PDF of the receipt.",
    receiptName: "File name of the receipt",
    receiptType: "File type of the receipt",
    corrects: "Corrects entry",
    correctsHelp: "The wrong entry. It is reversed and replaced by this one.",
  },
  account: {
    fits: "Fits “{{purpose}}”.",
    general: "Not sure? This one fits most small expenses.",
  },
  paidFrom: {
    cash: "Cash",
    bank: "Bank",
    bankTitle: "Will this payment show on your bank statement?",
    bankHint: "Then assign it under Bank. Otherwise it counts twice.",
    openBank: "Open Bank",
  },
  booking: {
    title: "This is how it is booked",
    tax: "VAT you get back",
    full: "Several costs or accounts at once? Open the full entry",
  },
  submit: "Record expense",
  saved: "Expense recorded",
  savedMessage: "{{amount}} for {{purpose}}, paid from {{account}}.",
  view: "View entry",
  another: "Record another",
  correct: {
    title: "Correct {{number}}",
    description:
      "Change what is wrong and save. The old entry is reversed and stays visible.",
    submit: "Save correction",
    saved: "Corrected",
    savedMessage: "{{entry}} now replaces {{corrected}}. Both stay linked.",
    oldReceipt:
      "The receipt stays with the old entry. Add it here only if it is a different one.",
  },
  result: {
    entryNumber: "Entry number",
    currency: "Currency",
    receiptProblem: "Receipt not stored",
  },
  receipt: {
    tooLarge: "This file is too large. {{size}} is the limit.",
    unreadable: "This file could not be read. Choose it again.",
  },
  errors: {
    amount: "Enter what you paid, for example 12.50.",
    purpose: "Say in a word or two what it was for.",
    account: "Choose what kind of cost this is.",
    paidFrom: "Choose cash or bank.",
    period: "The books are closed for this day. Choose a day in an open month.",
    cashBook:
      "The till {{desk}} has its own cash book. Record the payment there.",
    noTaxAccount:
      "Your books have no account for VAT you get back. Set the VAT to 0 % or add the account.",
    noCash: "Your books have no cash or bank account yet.",
    unauthorized: "Sign in to record an expense.",
    validation: "Check the marked fields.",
    forbidden:
      "Only the owner, an admin or the accountant can record expenses.",
    server: "That did not work. Nothing was booked.",
    conflict: "This entry cannot be corrected here.",
    network: "No connection. Nothing was booked.",
    notFound: "Not found.",
    unsaved: "You have unsaved changes.",
  },
};
