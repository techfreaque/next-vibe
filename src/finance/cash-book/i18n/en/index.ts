export const translations = {
  title: "Cash book",
  description:
    "Track cash on hand and review numbered cash vouchers by desk and currency.",
  company: "Company",
  desk: "Cash desk code",
  deskHelp:
    "Use up to 24 letters, digits or hyphens. Each desk and currency has its own voucher series.",
  desks: "Cash desks",
  currency: "Cash currency",
  account: "Ledger account code",
  cashAccount: "Cash account",
  counterAccount: "Counter-account",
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
  date: "Cash movement or opening date",
  recordedAt: "Recorded at (UTC)",
  amount: "Amount",
  reason: "Reason for the payment",
  counterparty: "Payer or payee",
  evidence: "Evidence reference",
  evidenceHelp:
    "Use the cash count reference for opening. For a payment, enter a unique receipt or document reference for this movement.",
  accountant: "External accountant who accepted the opening",
  acceptedOn: "Date accepted",
  acceptance: "External acceptance reference",
  acceptanceTitle: "External accountant acceptance",
  relationship: "Legal relationship reference",
  relationshipHelp:
    "Use the same reference for every cash installment under the same contract or obligation, across all desks and currencies.",
  relationshipTotal: "Total under the legal relationship (EUR)",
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
  recordDescription:
    "Open a cash desk, post a cash receipt or record a cash payment.",
  openHelp:
    "Enter the counted cash at the start of the selected date. It must match your dedicated account’s prior balance. Use zero for an empty desk.",
  confirm: "I checked the cash count and recorded the accountant’s acceptance.",
  confirmVoucher:
    "I checked the evidence and full agreement amount. The payment and its underlying transaction took place in Slovakia. Any required fiscal receipt has already been issued.",
  saved: "Cash record saved",
  replayed: "Already recorded",
  emptyDesks: "No cash desks yet",
  emptyVouchers: "No vouchers on this desk",
  chooseAccount: "Choose an account",
  review: "Review voucher",
  submit: "Confirm and record",
  actions: {
    open: "Open cash desk",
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
    notFound: "Cash desk not found for this company and currency.",
    unsaved: "This cash record has unsaved changes.",
    duplicate:
      "This reference or desk was already used with different details.",
    chronology:
      "Use a date on or after the latest voucher or the opening date.",
    period: "Open the accounting period for this date before recording cash.",
    balance: "The payment would leave this cash desk with a negative balance.",
    account:
      "Choose an active posting account of the required type for this company.",
    accountInUse:
      "This account already belongs to a cash desk. Choose a dedicated account.",
    carry:
      "The count must match the ledger before the opening date. Entries on or after that date and entries in another currency must be resolved first.",
    acceptance:
      "Record the external accountant’s name, acceptance date and evidence reference.",
    rule: "A verified restriction or official exchange rate is unavailable for this payment. Posting is blocked.",
    limit:
      "The full agreement or combined payments exceed the cash limit, or the declared agreement total changed.",
    document:
      "Check the document number, currency, open balance and control account. This desk supports partial customer receipts and full supplier bill payments in functional currency.",
    fiscal:
      "Record the ID of the fiscal receipt issued for this payment before posting.",
    posting:
      "The journal could not be posted. Check the accounts, period and exchange rate.",
  },
};
