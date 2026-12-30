export const translations = {
  tag: "Opening balances",
  title: "Opening balances",
  description:
    "Bring balances and open invoices from your previous system. One opening entry on the go-live date, open items ready for payment.",
  bank: {
    title: "Enter your starting bank balance",
    help: "Start with the money you put into your business that’s already in the bank. If you’re bringing over an existing set of books, use the full opening balance import.",
    account: "Bank account",
    funding: "Where did the money come from?",
    fundingHelp:
      "Choose whether you promised the money when founding your company or put it in as an extra contribution.",
    foundingMoney: "Money promised when you founded the company ({{account}})",
    additionalMoney: "Extra money you put in ({{account}})",
    ownerFunds: "Money you put in ({{account}})",
    chooseFunding: "Choose how you put in the money",
    chooseAccount: "Choose your bank account",
    amount: "Amount in the bank",
    amountError: "Enter an amount above zero, for example 125.50.",
    date: "Date of this balance",
    dateError: "Enter the date for this amount.",
    save: "Save starting balance",
    saved: "Bank balance saved: {{amount}}",
    next: "Next, enter the goods you already have in stock, then write your first invoice.",
    stock: "Enter stock",
    loadError: "Couldn’t load bank accounts",
    retry: "Try again",
    unavailable: "Bank setup is missing",
    unavailableHint:
      "Set up your accounts before you enter the amount at the bank.",
    fullImport: "Import existing balances and unpaid invoices",
  },
  previewTitle: "Check opening balances",
  previewDescription:
    "Checks the trial balance and open items against your chart of accounts. Nothing is saved.",
  applyTitle: "Post opening balances",
  applyDescription:
    "Posts the opening entry and creates the open invoices and bills in one step.",
  reverseTitle: "Reverse opening balances",
  reverseDescription:
    "Reverses the opening entry and voids the imported invoices and bills. Only works while none of them has a payment.",
  company: "Company",
  goLiveDate: "Go-live date",
  goLiveHelp:
    "First day you book in this system. The trial balance shows the balances at the end of the day before.",
  trialBalance: "Trial balance",
  trialBalanceHelp:
    "One row per account: accountCode, debit, credit. CSV with comma, semicolon or tab, or a JSON array.",
  openItems: "Open invoices and bills",
  openItemsHelp:
    "Unpaid customer invoices and supplier bills on the day before go-live. Leave empty if there are none.",
  acceptDifference: "Accept a tie-out difference",
  acceptDifferenceHelp:
    "Post even though the open items do not add up to the receivables or payables balance.",
  differenceReason: "Reason for the difference",
  confirmed: "I checked the preview",
  confirm: "Post opening balances",
  check: "Check",
  cancel: "Cancel",
  file: "Load file",
  editor: {
    manual: "Type in balances",
    paste: "Paste or upload a file",
    help: "Enter each account's balance on the day before go-live. Bank, receivables and other assets usually go under Debit; loans, payables and equity under Credit. Both columns must add up to the same total.",
    account: "Account",
    chooseAccount: "Choose an account",
    noAccounts:
      "No bookable accounts yet. Set up your chart of accounts first.",
    addRow: "Add account",
    remove: "Remove row",
    balanced: "Debit and credit match",
  },
  template: {
    title: "File format",
    help: "Use . or , as the decimal separator and no thousands separators. Dates as YYYY-MM-DD. Keep the English column names.",
    trialBalance: "Download trial balance template",
    openItems: "Download open items template",
  },
  preview: {
    label: "Check result",
    ready: "Ready to post",
    notReady: "Fix the problems below before posting",
    alreadyApplied:
      "This exact import is posted already. Posting again returns the existing import.",
    accounts: "Accounts",
    items: "Open items",
    totals: "Totals",
    debit: "Debit",
    credit: "Credit",
    difference: "Difference",
    accountCode: "Account",
    accountName: "Name",
    type: "Type",
    partner: "Partner",
    partnerMatched: "Matched to an existing contact",
    partnerNew: "No matching contact: name kept on the document",
    documentNumber: "Number",
    issueDate: "Issued",
    dueDate: "Due",
    openAmount: "Open",
    functionalAmount: "In company currency",
    exchangeRate: "Rate",
    receivable: "Receivables",
    payable: "Payables",
    ledger: "Trial balance",
    itemsTotal: "Open items",
    row: "Row",
    importKey: "Import key",
  },
  itemType: {
    INVOICE: "Customer invoice",
    BILL: "Supplier bill",
  },
  receipt: {
    label: "Opening balances posted",
    help: "The opening entry is posted and the open items can be paid, matched and reminded like any other document.",
    entry: "Opening entry",
    invoices: "Customer invoices",
    bills: "Supplier bills",
    alreadyApplied: "Posted already: this is the existing import.",
  },
  imports: {
    label: "Imports",
    empty: "No opening balances posted for this company yet.",
    goLive: "Go-live date",
    entry: "Opening entry",
    reversal: "Reversal entry",
    documents: "Documents",
    debitTotal: "Total debit",
    reason: "Accepted difference",
  },
  status: {
    posted: "Posted",
    reversed: "Reversed",
  },
  result: {
    label: "Reversal",
    help: "The opening entry is reversed and the imported documents are voided. You can import again.",
    entry: "Reversal entry",
    voidedInvoices: "Invoices voided",
    removedBills: "Bills voided",
  },
  importId: "Import",
  reverseConfirm: "Reverse this import",
  reverseWarning:
    "This reverses the opening entry and voids every imported invoice and bill.",
  issues: {
    amount:
      "Amount is not a valid non-negative number with at most two decimals.",
    unknownAccount:
      "This account code does not exist in the chart of accounts.",
    notPostable:
      "This account is a group or inactive account. Book on a postable account.",
    emptyTrialBalance:
      "The trial balance needs at least two accounts with a balance.",
    unbalanced: "Total debit and total credit differ.",
    itemType: "Type must be INVOICE or BILL.",
    itemFields: "Partner name and document number are required.",
    itemDate:
      "Issue date must be a valid date before the go-live date. Due date must be valid or empty.",
    itemCurrency: "This currency is not supported.",
    itemRate:
      "No exchange rate for this currency on the day before go-live. Add an exchangeRate column.",
    itemDuplicate: "The same document appears twice in the file.",
    itemAccount:
      "The accountCode is not a postable receivables account (invoices) or payables account (bills).",
    itemAccountRequired:
      "Receivables or payables sit on more than one account in the trial balance. Add an accountCode column and name the account for each item.",
    itemExists: "A document with this number exists in the company already.",
    receivableMismatch:
      "Open customer invoices do not add up to the receivables balance in the trial balance.",
    payableMismatch:
      "Open supplier bills do not add up to the payables balance in the trial balance.",
    reasonRequired: "Give a reason when you accept a difference.",
    noReceivableAccount: "The chart has no postable receivables account.",
    noPayableAccount: "The chart has no postable payables account.",
    noOpenPeriod:
      "No open accounting period on the go-live date. Open one first.",
    alreadyImported:
      "Opening balances are posted for this company already. Reverse that import first.",
  },
  errors: {
    validation: "Check the highlighted fields.",
    format: "The table could not be read. Check the header row and separators.",
    forbidden:
      "Owners, admins and accountants of this company can post opening balances.",
    notFound: "This opening balance import does not exist.",
    conflict: "Opening balances changed in the meantime. Check again.",
    server: "Opening balances could not be processed. Try again.",
    confirm: "Confirm that you checked the preview.",
    notReady: "The import has open problems. Check again and fix them.",
    posting:
      "The journal entry could not be posted. Check the accounts and the accounting period.",
    alreadyReversed: "This import is reversed already.",
    hasPayments:
      "At least one imported document has a payment or credit. Reverse those first.",
    unsaved: "You have unsaved changes.",
  },
};
