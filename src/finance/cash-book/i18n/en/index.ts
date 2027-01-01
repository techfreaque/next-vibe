export const translations = {
  title: "Cash book",
  description: "Cash in the till or cash box, with every payment in and out.",
  tillDutyTitle: "For companies without an electronic till",
  tillDuty:
    "From {{date}} you need an electronic till with a certified security device (TSE) if you turn over more than {{turnover}} a year and take at least {{cash}} of it in cash. This cash book does not replace it.",
  company: "Company",
  desk: "Name of the till",
  deskHelp: "For example SHOP. The name is on every cash receipt.",
  deskFormat: "Use letters, digits and hyphens only, up to 24. No spaces.",
  desks: "Tills",
  currency: "Cash currency",
  account: "Ledger account code",
  cashAccount: "Cash account",
  counterAccount: "Booked to",
  openedOn: "Opened on",
  openingAmount: "Opening balance",
  balance: "Cash on hand",
  balanceAfter: "Balance after posting",
  vouchers: "Vouchers",
  voucher: "Cash voucher",
  page: "Page",
  previous: "Previous page",
  next: "Next page",
  number: "Voucher number",
  date: "Date",
  recordedAt: "Recorded at (UTC)",
  amount: "Amount",
  reason: "What for",
  counterparty: "Paid by or paid to",
  evidence: "Receipt number",
  evidenceHelp: "The number on the receipt. Each receipt can be used once.",
  countEvidence: "Count receipt",
  accountant: "Checked by",
  acceptedOn: "Checked on",
  acceptance: "Proof, such as a signed sheet",
  acceptanceTitle: "Somebody else checked the count",
  relationship: "Contract or order",
  relationshipHelp:
    "Use the same reference for every cash installment under the same contract or obligation, across all tills and currencies.",
  relationshipTotal: "Whole amount agreed (EUR)",
  relationshipTotalHelp:
    "Enter the full amount owed under the agreement, including installments and amounts handled outside this cash book.",
  statutoryAmount: "Amount checked against the limit (EUR)",
  statutoryRule: "Cash restriction rule",
  statutoryRateDate: "Official exchange rate date",
  statutoryQuote: "Units of cash currency per EUR",
  document: "Invoice or supplier bill number",
  documentHelp:
    "Enter the customer invoice number for cash in or the supplier bill number for cash out. Leave blank for a standalone expense or receipt.",
  fiscalReceipt: "External fiscal receipt ID",
  fiscalHelp:
    "Enter the ID of the fiscal receipt already issued for the payment. Required for invoice receipts and income posted to a revenue account.",
  journal: "Journal entry",
  postedBy: "Recorded by",
  record: "Record cash",
  recordDescription: "Write down cash you received or paid out.",
  openHelp:
    "Count the cash and enter what is in the till. Nothing in it yet? Enter 0.",
  confirm: "I counted the cash myself and it matches.",
  confirmVoucher: "I have the receipt, and the amount is right.",
  saved: "Cash record saved",
  opened: "The till {{desk}} is open",
  replayed: "Already recorded",
  emptyDesks: "No till yet",
  emptyVouchers: "No receipts for this till yet",
  chooseAccount: "Choose an account",
  review: "Review voucher",
  submit: "Confirm and record",
  actions: {
    open: "Open a till",
    in: "Cash in",
    out: "Cash out",
  },
  errors: {
    unauthorized: "Sign in to open the cash book.",
    validation: "Check the date, currency, amount and required evidence.",
    forbidden:
      "This company’s cash book requires an active owner, administrator or accountant role.",
    server: "The cash book could not complete the request.",
    unknown: "The cash book returned an unexpected result.",
    conflict: "The cash record conflicts with an existing entry.",
    network:
      "The cash book could not connect. Retry with the same evidence reference.",
    notFound: "Till not found for this company and currency.",
    unsaved: "This cash record has unsaved changes.",
    duplicate:
      "This reference or till was already used with different details.",
    chronology:
      "Use a date on or after the latest voucher or the opening date.",
    period: "Open the accounting period for this date before recording cash.",
    balance: "There is only {{amount}} in the till.",
    account:
      "Choose an active posting account of the required type for this company.",
    accountInUse:
      "This account already belongs to a till. Choose a dedicated account.",
    carry:
      "Your books say {{books}} in cash up to this day, you counted {{counted}}. Count again, or first record the payments that are missing.",
    carryLater:
      "This cash account already has entries from this day on or in another currency. Choose a later day or another cash account.",
    acceptance:
      "Say who checked the count, on which day and with what proof. Or leave all three empty.",
    rule: "The official exchange rate for this day is missing, so the payment cannot be booked.",
    limit:
      "At most {{amount}} in cash is allowed per deal. This payment goes above it, or the deal was entered with another total before.",
    document:
      "This payment does not fit the document. Choose an approved supplier bill and pay exactly what is open, or an open customer invoice and take at most what is open.",
    fiscal:
      "Record the ID of the fiscal receipt issued for this payment before posting.",
    posting:
      "The journal could not be posted. Check the accounts, period and exchange rate.",
    wholeAmount:
      "Enter the whole amount of the deal. The cash limit counts it.",
  },
  emptyDesksHint:
    "Count your cash and open a till with that amount. Then record every payment here.",
  actionQuestion: "What do you want to enter?",
  noCashAccount:
    "Every till needs its own cash account in your books, and the ones you have are taken.",
  addCashAccount: "Add a cash account",
  whichDesk: "Till",
  chooseDesk: "Choose a till",
  payment: "Payment",
  openingSection: "Till",
  wholeAmount: "This is the whole amount of the deal, no instalments",
  wholeHint:
    "At most {{amount}} in cash is allowed per deal. Parts paid another way count too.",
  confirmFiscal:
    "I have the receipt, and the amount is right. If an eKasa receipt is required, it has been issued.",
  cashLimit: "Cash limit per deal (EUR)",
  bill: "Supplier bill",
  invoice: "Customer invoice",
};
