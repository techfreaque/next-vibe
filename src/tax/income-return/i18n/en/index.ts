export const translations = {
  title: "Income tax return",
  description:
    "Prepare a worksheet from posted accounts or cash records and document the outstanding return items.",
  worksheet: "Income tax worksheet",
  xmlWithheld: "Filing XML is unavailable for this worksheet.",
  instructions: "Official instructions",
  download: "Download worksheet",
  copy: "Copy worksheet",
  copied: "Worksheet copied",
  copyError: "Could not copy worksheet",
  trace: "Amounts and sources",
  remaining: "What to review before filing",
  template: "Insert evidence template",
  personalHelp:
    "Only the active company owner can prepare a personal worksheet. Use document references and keep personal identifiers out of the evidence field.",
  prepare: "Prepare worksheet",
  fields: {
    company: "Company",
    year: "Calendar tax year",
    taxpayer: "Taxpayer",
    kind: "Return type",
    evidence: "Documentary evidence",
    evidenceHelp:
      "Optional JSON review data. Use a unique document-and-item reference for each amount. Empty arrays with a review reference record a confirmed zero. For flat expenses use method flat, VAT status none or partYear, and the eligibility and paid insurance references.",
  },
  kind: {
    original: "Original return",
    corrective: "Corrective return before the deadline",
    supplementary: "Supplementary return after the deadline",
  },
  taxpayer: {
    corporation: "Corporation",
    self: "My sole-trader income",
  },
  errors: {
    forbidden: "This company or taxpayer is outside your access.",
    invalid: "Check the selected scope, years, and duplicate references.",
    evidence: "Check the evidence format, amounts, and required references.",
    server: "Could not prepare the income tax worksheet.",
  },
  sources: {
    ledger: "Posted ledger",
    register: "Cash tax records",
    document: "Document reference",
    calculation: "Calculation",
    law: "Statutory rule",
  },
  lines: {
    postedRevenue: "Posted revenue",
    postedExpenses: "Posted expenses",
    postedResult: "Posted result",
    profitBeforeTax: "Accounting result before income tax",
    adjustment: "Tax adjustment",
    taxBase: "Tax base before losses",
    currentLoss: "Current tax loss",
    priorLoss: "Deductible prior loss",
    afterLoss: "Base after losses",
    taxableRevenue: "Taxable revenue for the rate test",
    corporateRate: "Corporate rate",
    computedTax: "Tax before relief or credits",
    minimumTax: "Applicable minimum tax threshold",
    taxAdvances: "Documented income tax advances",
    settlementBeforeOtherCredits:
      "Balance before other credits and special taxes",
    cashIncome: "Taxable receipts in the cash register",
    cashExpenses: "Deductible cash expenses",
    unclassifiedIncome: "Other receipts to classify",
    flatExpense: "Flat-rate expenses",
    paidInsurance: "Paid mandatory insurance contributions",
    businessBase: "Business tax base before allowances",
    businessLoss: "Business tax loss",
    businessRate: "Business income rate schedule",
    businessBracketCeiling: "Business tax base ceiling for the 19% bracket",
  },
  blockers: {
    ledgerPeriods:
      "Check each journal date against its assigned accounting period and company.",
    ledgerBalance:
      "Reconcile every posted journal to balanced debits and credits in the functional currency.",
    ledgerTaxAccounts:
      "Review income-tax account mappings and any partner profit or loss transfers.",
    corporatePeriod:
      "Document the corporation’s exact tax-period dates. This calculation covers 1 January through 31 December.",
    cashVatConflict:
      "Reconcile the claimed VAT status with this company’s recorded VAT elections for the full year.",
    unsupportedCountry:
      "The country profile supplies source figures. Obtain the local income tax form and rates separately.",
    unsupportedYear:
      "Get the form and rules for the selected year. The Slovak adapter covers 2025.",
    nonCalendar:
      "Use an accountant-reviewed fiscal-period return for a non-calendar company.",
    corporateScope:
      "Reference proof of an ordinary Slovak resident corporation using statutory double-entry books.",
    openBooks:
      "Reconcile drafts and close the accounting periods across the full year.",
    ledgerReview:
      "Reference the final ledger review and confirm the income tax account mapping.",
    mixedCurrency:
      "Reconcile currencies and confirm the functional amounts for the period.",
    noLedger:
      "Post and reconcile the profit and loss accounts for the selected year.",
    reconciliation:
      "Document all tax-base adjustments and confirm whether special regimes, relief, foreign items or deductions apply.",
    revenueReview:
      "Reconcile taxable revenue for line 560, separately from book revenue.",
    lossReview:
      "Reference filed returns and confirm the remaining losses or that none will be claimed.",
    lossEligibility:
      "Review expired, special-case or non-annual losses with an accountant.",
    minimumTaxReview:
      "Document the applicable standard, half or exempt minimum-tax treatment.",
    advancesReview:
      "Reconcile paid tax advances to payment evidence and confirm any refunds or a zero balance.",
    corporateFiling:
      "Have the accountant check taxpayer identity, all form sections, required schedules and attachments in the official portal.",
    cashReview:
      "Document who earned the income and reconcile the complete eligible business activity and expense method.",
    noCashMethod:
      "Select or inspect the annual method and cash records for this company and year.",
    cashMethodMismatch:
      "Reconcile the cash record method and country before using the statutory calculation.",
    cashInsuranceOverlap:
      "Reconcile paid insurance to a single source. Choose either registered contributions or separately documented payments.",
    personalEmployment:
      "Collect employment income and withholding certificates under § 5.",
    personalRentalRoyalties:
      "Review rental and royalty income under § 6(3) and (4).",
    personalCapital: "Review capital income under § 7.",
    personalOther: "Review other taxable personal income under § 8.",
    personalForeignSpecial:
      "Review foreign income, dividends and special tax bases.",
    personalAllowances:
      "Review allowances, credits, deductions, tax relief and any foreign tax offsets.",
    personalFiling:
      "Complete the taxpayer identity, all personal schedules and required attachments in the official portal.",
    previousReturn:
      "Reference the last filed return for the same taxpayer and tax year.",
    correctiveFiling:
      "Confirm the filing deadline and compare the replacement with the last filed return.",
    supplementaryFiling:
      "Record the discovery date and reconcile changes against the last assessed return.",
  },
};
