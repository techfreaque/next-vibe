export const translations = {
  back: "Back",
  save: "Save",
  fields: {
    company: "Company",
    year: "Calendar year",
    month: "Month",
    monthHelp: "Leave blank to see the full calendar year.",
    page: "Page",
    id: "Record ID",
    cashDate: "Date received or paid",
    classification: "Classification",
    amount: "Amount",
    amountHelp:
      "Enter a positive amount with up to four decimal places. Use a decimal point.",
    currency: "Currency code",
    reference: "Evidence reference",
    referenceHelp:
      "Enter a receipt, bank payment or document reference. Use a distinct reference for each payment or split line.",
    from: "From",
    until: "Before",
    method: "Record method",
    wholeYear: "Whole year",
  },
  methods: {
    actual: "Actual expenses",
    flatRate: "Flat-rate expenses",
  },
  classes: {
    taxableIncome: "Taxable income",
    otherIncome: "Other income",
    deductible: "Deductible expense",
    nonDeductible: "Non-deductible expense",
    paidContribution: "Eligible paid contributions",
  },
  list: {
    title: "Tax records",
    description:
      "Record money received and paid. Review totals by month or by calendar year.",
    ledger:
      "This choice applies to manually entered records. Invoices, bank and cash tools continue to use the existing ledger.",
    total: "Rows found",
    legalSources: "Official law",
    sourceLink: "Slovak Income Tax Act, version {{version}}",
    transactions: "Cash transactions",
    recordCount: "Records found: {{count}}",
    chooseCompany: "Choose the company whose records you want to see.",
    empty: "No records for this period yet",
    emptyHint:
      "Add money you received or paid, with the day and a receipt reference.",
    noMethod: "Choose how you keep records for this year.",
    summary: "Cash totals by currency",
    income: "All income received",
    taxableIncome: "Taxable income received",
    flatRateConditional:
      "The Slovak profile covers flat-rate expenses for eligible individuals in 2026.",
    flatRateUnverified:
      "Flat-rate rules have not been verified for this company’s country and year. Actual-expense records are available for manual tracking.",
    estimate: "Annual flat-rate estimate",
    estimateScope:
      "Based on the payments entered here and your eligibility confirmation. Use the complete records to prepare your return.",
    estimateBlocked:
      "Estimate unavailable. Check the country profile and whether eligible receipts or contributions need a verified EUR conversion.",
    annualOnly: "Clear the month to see the annual flat-rate estimate.",
    allowance: "Flat-rate allowance",
    deduction: "Total estimated deduction",
  },
  method: {
    title: "Choose the record method",
    description:
      "Choose once per calendar year. Then record every payment you receive or make.",
    confirmEligibility:
      "I confirm the eligibility conditions for the full selected year",
    eligibilityDetails:
      "Confirm that you are an individual with income under § 6(1) or (2) for the ordinary calendar tax year, were a VAT payer for at most part of the year, and will use flat-rate expenses for those earnings.",
    eligibilityReference: "Eligibility evidence reference",
    saved: "Record method saved",
  },
  entry: {
    title: "Add a cash record",
    description:
      "Use the day the money was received or paid and reference the supporting evidence.",
    eligibleIncomeHelp: "Include only taxable income under § 6(1) or (2).",
    contributionHelp:
      "Use this class for documented, mandatory social or health insurance payments tied to eligible income and never deducted in an earlier period.",
    saved: "Cash record saved",
  },
  errors: {
    invalid: "Check the date, amount and evidence reference.",
    forbidden:
      "You need an active company membership with permission for this action.",
    methodRequired:
      "A company admin must choose the record method for the year of this payment.",
    methodConflict:
      "A different choice or evidence reference already exists for this year.",
    server: "The tax records could not be processed.",
    unsaved: "Save or discard your changes before leaving.",
    profile:
      "The flat-rate method is unavailable for this company’s country and year.",
    eligibility:
      "Confirm the flat-rate conditions and enter an evidence reference.",
    classification:
      "This classification is unavailable for the selected method.",
    centPrecision:
      "Use up to two decimal places for eligible EUR income and contributions.",
  },
};
