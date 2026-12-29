export const translations = {
  checklist: {
    nothingHint:
      "There is nothing to close. Choose another year, or enter the missing bookings first.",
    nothingTitle: "No bookings in this year",
    title: "Closing checklist",
    next: "Next step",
    steps: {
      calendar: "Wait for the year to end",
      periods: "Check this year’s periods",
      opening: "Prepare the next year",
      ledger: "Check the books",
      setup: "Check accounting setup",
      posting: "Review and post the close",
    },
    status: {
      done: "Done",
      todo: "To do",
      blocked: "Blocked",
      later: "Later",
    },
    actions: {
      periods: "Open periods",
      journal: "Open journal",
      balance: "Open trial balance",
      accounts: "Open chart of accounts",
    },
  },
  title: "Year-end close",
  description:
    "Reconcile the fiscal year and review the journals that close it and open the next year.",
  tag: "Year-end accounting",
  company: "Company",
  year: "Fiscal year start year",
  yearHelp: "Enter the calendar year in which the company’s fiscal year began.",
  summary: "Pre-close reconciliation",
  range: "Fiscal year",
  nextFrom: "Next fiscal year opens",
  currency: "Functional currency",
  debit: "Debit",
  credit: "Credit",
  difference: "Trial balance difference",
  beforeTax: "Profit or loss before tax",
  currentTax: "Current income tax booked",
  result: "Profit or loss after tax",
  retained: "Retained profit and accumulated loss accounts",
  accounts: "Pre-close balances by account",
  account: "Account",
  opening: "Opening balance",
  closing: "Pre-close balance",
  plan: "Closing and opening journals",
  entry: "Journal",
  amount: "Amount",
  blocked: "Resolve before posting",
  token: "Preview reference",
  missingAccounts: "Missing account",
  missingAccountsList:
    "Missing in the chart of accounts: {{codes}}. Add or reactivate these accounts from the country template, then refresh the preview.",
  pendingReview: {
    title: "Pending accountant review",
    message:
      "No accountant has reviewed the account mapping for this country yet. Check every journal with your tax adviser before you post. This is not certified statutory work.",
  },
  receipt: "Posting record",
  postedAt: "Posted at (UTC)",
  unavailable: "Unavailable",
  preview: "Preview year end",
  review: "Review and confirm",
  back: "Back",
  confirmTitle: "Post close and opening",
  confirmDescription:
    "Post the reviewed journals, lock the completed fiscal year and open the next one.",
  evidenceTitle: "Accountant’s evidence",
  evidenceDescription:
    "Enter a reference for each review. Where an adjustment applies, finish and post it before confirming.",
  assessedTax: "Assessed current income tax",
  assessedTaxHelp:
    "Enter the assessed amount in functional currency. Use a decimal point. Enter zero only if the assessment supports it.",
  confirm:
    "I checked the evidence, confirmed the books are eligible for closure and approve posting and locking the year.",
  posted: "Year end posted",
  postedHelp:
    "The year is locked and the opening journal is recorded when there are balances to carry forward.",
  replayed: "Posting already recorded",
  stage: {
    nominal: "Close income and expense accounts",
    balance: "Close balance sheet accounts",
    result: "Transfer the year’s result",
    opening: "Open the next fiscal year",
  },
  evidence: {
    eligibility: "Entity and eligibility record",
    reconciliation: "Subledger reconciliation",
    fx: "Foreign currency valuation",
    depreciation: "Depreciation and impairment",
    provisions: "Provisions and accruals",
    stocktake: "Stocktake and balance confirmations",
    tax: "Income tax assessment",
  },
  evidenceHelp: {
    eligibility:
      "Reference the records confirming the entity uses the supported corporate double-entry procedure and the year has no final or amended approval or filing.",
    reconciliation:
      "Reference the year-end review that ties receivables, payables, bank, cash and other subsidiary ledgers to the general ledger.",
    fx: "Reference the closing valuation and postings, or the review establishing there is no adjustment.",
    depreciation:
      "Reference the fixed asset review and any booked depreciation or impairment.",
    provisions:
      "Reference the support for accruals, deferrals and provisions, including any adjusting entries.",
    stocktake:
      "Reference the signed counts and balance confirmations, including how differences were resolved.",
    tax: "Reference the current tax calculation and review of deferred tax, including the applicable journal entries or evidence for zero.",
  },
  blockers: {
    profile:
      "This country profile or fiscal year has no verified posting procedure.",
    currency:
      "The functional currency is missing or differs from the profile’s currency.",
    periods:
      "The year needs contiguous periods, an open final period and eligible earlier periods.",
    priorPeriods:
      "An earlier period can still change. Finalize it before carrying its balances forward.",
    openingPeriod:
      "Create or reopen an eligible first period beginning on the next fiscal year’s first day.",
    future: "Wait until the fiscal year has ended.",
    amended:
      "A source or opening period has a reopening record. Resolve the amended year with the accountant.",
    drafts: "Post or resolve the year’s draft journal entries.",
    openingActivity:
      "The next opening period already contains entries, or a later year is final. Reconcile the opening separately.",
    existingClose:
      "The ledger already contains a closing journal or unexpected technical account activity.",
    empty: "No posted ledger entries were found for this scope.",
    valuations:
      "One or more posted lines lack a consistent functional currency valuation.",
    integrity:
      "One or more posted journals are incomplete, unbalanced or outside their company or period.",
    unbalanced: "The functional-currency trial balance does not reconcile.",
    mapping:
      "Check the statutory and ordinary accounts against the country profile.",
    priorNominal:
      "Resolve the opening income or expense balances from earlier years.",
    priorResult:
      "Resolve the prior year’s balance in the result pending approval account.",
    foreignOpening:
      "Open foreign-currency balances need a carryforward that preserves both currencies.",
    precision:
      "A proposed journal leg exceeds the ledger’s posting precision or limit.",
    taxPosting:
      "Reconcile the posted current tax expense with its payable before closing.",
  },
  errors: {
    unauthorized: "Sign in to review a fiscal year.",
    validation:
      "Complete each evidence reference and explicitly confirm posting.",
    forbidden:
      "An active company owner, administrator or accountant must perform this action.",
    server: "The year-end operation could not be completed.",
    unknown: "The year-end operation failed unexpectedly.",
    conflict: "The preview changed. Refresh it before confirming.",
    network: "Check your connection and try again.",
    notFound: "The fiscal year could not be found.",
    unsaved: "Your evidence has unsaved changes.",
    blocked: "Resolve the blockers in the year-end preview before posting.",
    taxMismatch:
      "The assessed current tax differs from the booked amount. Reconcile the tax and refresh the preview.",
    final: "This fiscal year already has an immutable posting record.",
  },
};
