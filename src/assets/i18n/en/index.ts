export const translations = {
  figureNames: {
    acquisitionCostByCurrency: "Purchase price of assets, excl. VAT",
  },
  list: {
    empty: "No assets yet",
    emptyHint: "Record a purchase to start its depreciation plan.",
    title: "Fixed assets",
    description: "Find company assets and open their book depreciation plans.",
  },
  detail: {
    title: "Asset details",
    description:
      "Review the asset, its projected book value and tax verification status.",
  },
  create: {
    title: "Add a fixed asset",
    description:
      "Keep track of something your company bought and uses for years: price, place, person, and later its write-off.",
    submit: "Add asset",
    book: "Enter the purchase in the books",
  },
  edit: {
    title: "Edit asset",
    description:
      "Correct acquisition details before commissioning. The name, location and responsible person can still change in service.",
    submit: "Save",
  },
  commission: {
    title: "Place in service",
    description:
      "Set the book start date, useful life and residual value. Commissioning locks the financial inputs.",
  },
  retire: {
    title: "Retire asset",
    description:
      "Record the retirement date and reason. Book depreciation accrues through the preceding day.",
  },
  fields: {
    companyId: "Company",
    id: "Asset ID",
    inventoryNumber: "Inventory number",
    name: "Asset name",
    acquisitionCost: "Purchase price, excl. VAT",
    currency: "Currency",
    acquiredOn: "Bought on",
    location: "Location",
    responsiblePerson: "Responsible person",
    status: "Status",
    commissionedOn: "Date placed in service",
    depreciationStartOn: "Book depreciation start",
    usefulLifeMonths: "Useful life in months",
    residualValue: "Residual value",
    retiredOn: "Retirement date",
    retirementReason: "Reason for retirement",
    revision: "Asset revision",
    search: "Search by asset name or inventory number",
    page: "Page",
    pageSize: "Assets per page",
    total: "Matching assets",
    depreciableBase: "Depreciable base",
    terminalNetBookValue: "Book value at plan end",
    periodStart: "First accrual day",
    periodEnd: "Last accrual day",
    fiscalYearStartOn: "Financial year starts",
    depreciation: "Depreciation",
    accumulatedDepreciation: "Accumulated depreciation",
    netBookValue: "Net book value",
    countryProfile: "Country profile",
    taxVerification: "Tax depreciation verification",
  },
  status: {
    acquired: "Acquired",
    commissioned: "In service",
    retired: "Retired",
  },
  tax: {
    needsVerification: "Slovak tax treatment requires verification",
    unavailable: "No verified tax schedule for this country profile",
  },
  book: {
    title: "Book depreciation plan",
    policy:
      "Straight-line by calendar day from the chosen start date. Monthly amounts use cumulative rounding to four decimals.",
    awaiting: "The book plan appears once the asset is placed in service.",
  },
  format: {
    date: "Use YYYY-MM-DD.",
    amount: "Use a decimal point and up to four decimal places.",
    currency: "Enter a three-letter currency code, for example EUR.",
  },
  feedback: {
    done: "Saved",
    loaded: "Assets loaded",
    empty: "No matching assets.",
    pickCompany: "Choose a company to load its assets.",
    missing: "Asset not found in this company.",
    duplicate: "This company already uses that inventory number.",
    stale: "The asset changed. Reopen it before saving.",
    state: "The asset’s current status does not allow this action.",
    frozen:
      "Acquisition cost, currency and date are locked after commissioning.",
    commissionDate:
      "Commissioning must be on or after acquisition. Book depreciation must start on or after commissioning.",
    residual: "Residual value cannot exceed the acquisition cost.",
    lowValueExpensed:
      "This asset was expensed as low-value. It stays on record but cannot be put in service for depreciation.",
    retireDate: "Retirement must be on or after commissioning.",
    fiscal: "Set a valid fiscal year start month for the company first.",
    validation: "Check the asset details.",
    signIn: "Sign in to access the register.",
    forbidden: "Your company role does not allow this action.",
    error: "The asset register could not complete the request.",
    network: "Check the connection and try again.",
    unsaved: "You have unsaved changes.",
  },
  workflow: {
    bookDepreciation: "Record the loss in value in your books",
    options: "More details",
    view: "View asset",
    amountError:
      "Enter a price greater than zero with up to four decimal places.",
    purchaseSaved: "Saved {{name}} for {{amount}}",
    purchaseNext:
      "Set how long you’ll use it to see its future value. The purchase still needs to go in your books.",
    plan: "Plan its value",
    durationHelp:
      "How long will you use it? Enter months, for example 36 for three years.",
    showValue: "Save and see value",
    planSaved: "Value plan saved",
    planNext: "The asset is now in use. Open it for the full schedule.",
    yearEnd: "Estimated book value on {{date}}",
    yearEndHelp:
      "Value in your records after the planned reduction for use. A sale price may differ.",
    recordSale: "Record a sale",
    sold: "Sold",
    endSaved: "End of use recorded",
    endNext: "You can enter the transaction in your books separately.",
    bookSale: "Book the sale",
    purchaseDetails: "Purchase details",
    monthByMonth: "Value month by month",
    useFrom: "Ready to use from {{date}}",
  },
  navigation: {
    previous: "Previous page",
    next: "Next page",
  },
};
