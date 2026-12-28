export const translations = {
  tags: {
    inventory: "inventory",
    stocktake: "stocktake",
    accounting: "accounting",
  },
  status: {
    DRAFT: "Draft",
    COUNTING: "Counting",
    POSTED: "Posted",
    CANCELLED: "Cancelled",
  },
  list: {
    title: "Stock counts",
    titleShort: "Stock counts",
    description:
      "Count what is really on the shelf and correct the stock and the books.",
    success: "Stocktaking sessions loaded",
    empty: "No stock counts yet.",
    pickCompany: "Select a company to view stocktaking sessions.",
    createAction: "New stock count",
    postAction: "Correct stock and books",
    openJournal: "Open journal",
    allStatuses: "All statuses",
    back: "Back",
    totalLabel: "Stock counts",
    postedLabel: "Posted sessions",
    openLabel: "Open sessions",
  },
  create: {
    title: "New stock count",
    titleShort: "New stock count",
    description:
      "Count a warehouse. Products you leave empty stay as they are.",
    success: "Count saved",
    createdNotice:
      "{{sessionNumber}}: {{lineCount}} product(s) counted, value of the difference {{netVariance}}. The stock changes once you correct it.",
    submitAction: "Save count",
    postNowAction: "Correct stock and books",
    backToList: "All counts",
    accountsSection: "Date, accounts and notes",
    addLine: "Add another product",
    removeLine: "Remove",
    countHint:
      "Type what you counted. Leave a product empty if you did not count it.",
    allMatch: "Everything matches",
    summary: "{{count}} of {{total}} products counted, difference {{value}}",
    pickWarehouse: "Pick a warehouse to see its products.",
    noStock: "This warehouse has no stock yet. Add the products you found.",
    defaultAccount: "Standard account",
    uncountedOnly: "Only uncounted products",
    noMatchingRows: "No products match these filters.",
    searchProducts: "Search product or SKU",
  },
  post: {
    accountsSection: "Accounts",
    title: "Correct stock and books",
    titleShort: "Correct stock and books",
    description:
      "The stock is set to the counted quantities and the difference is booked.",
    success: "Stock and books corrected",
    postedNotice:
      "{{sessionNumber}}: {{adjustedLineCount}} product(s) corrected, value of the difference {{netVariance}}.",
    replayNotice:
      "Idempotent replay: returned existing posted result for session {{sessionNumber}}.",
    submitAction: "Correct stock and books",
    openJournal: "View journal entry",
    backToList: "All counts",
    consequence:
      "The stock changes to the counted quantities. A difference in value is booked to your accounts. This cannot be undone.",
  },
  fields: {
    id: "Session ID",
    sessionId: "Stocktake session",
    companyId: "Company",
    warehouseId: "Warehouse",
    warehouseName: "Warehouse",
    sessionNumber: "Number",
    asOfDate: "Date",
    currency: "Currency",
    status: "Status",
    inventoryAssetAccountId: "Stock account",
    varianceAccountId: "Account for the difference",
    varianceJournalEntryId: "Variance journal entry",
    varianceJournalEntryNumber: "Journal entry",
    notes: "Notes",
    idempotencyKey: "Idempotency key",
    lines: "Count lines",
    productId: "Product",
    productName: "Product",
    binId: "Bin",
    lotId: "Cost lot",
    systemQty: "Expected",
    countedQty: "Counted",
    varianceQty: "Difference",
    unitCostCents: "Unit cost (cents)",
    varianceValueCents: "Variance value (cents)",
    netVarianceValue: "Value of the difference",
    reason: "Reason",
    lineCount: "Products",
    varianceLineCount: "Products with a difference",
    adjustedLineCount: "Corrected products",
    idempotentReplay: "Idempotent replay",
    postedAt: "Posted at",
    createdAt: "Created at",
    sessions: "Sessions",
    total: "Total",
    actions: "Actions",
  },
  placeholders: {
    asOfDate: "YYYY-MM-DD",
    notes: "Cycle count notes or physical audit scope",
    idempotencyKey: "Unique key to prevent duplicate posting",
    reason: "e.g. Damaged unit, misplaced stock, found surplus",
    currency: "Company currency",
  },
  errors: {
    unauthorized: {
      title: "Sign in required",
      description: "Sign in to access stocktaking sessions.",
    },
    validation: {
      title: "Invalid stocktake details",
      description:
        "Check warehouse, as-of date, counted quantities, and GL accounts.",
    },
    forbidden: {
      title: "Access denied",
      description:
        "You do not have permission to manage stocktaking for this company.",
    },
    notFound: {
      title: "Not found",
      description:
        "The requested stocktake session, warehouse, product, or lot was not found.",
    },
    conflict: {
      title: "Stocktake conflict",
      description:
        "The session cannot be posted because it is already posted, cancelled, violates stock bounds, or falls in a closed accounting period.",
    },
    server: {
      title: "Server error",
      description: "Unable to process stocktaking operation right now.",
    },
    unknown: {
      title: "Unexpected error",
      description: "An unexpected error occurred during stocktaking.",
    },
    network: {
      title: "Network error",
      description: "Connection interrupted during stocktaking.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "You have unsaved changes in this stocktake form.",
    },
    invalidDate: "Enter a valid calendar as-of date (YYYY-MM-DD).",
    invalidAccount:
      "Inventory asset and variance accounts must be active, postable accounts belonging to this company.",
    missingAccounts:
      "The company has no account for stock or cost of goods. Choose both accounts or add them to the chart of accounts.",
    periodClosed: "No open accounting period covers the stocktake as-of date.",
    alreadyPosted: "This stocktaking session has already been posted.",
    sessionCancelled: "Cancelled stocktaking sessions cannot be posted.",
    invalidLot:
      "The referenced cost lot does not belong to this warehouse and product.",
    lotUnderflow:
      "Variance adjustment would reduce the linked cost lot below zero.",
    insufficientStock:
      "Stock adjustment would violate the warehouse negative-stock policy.",
    duplicateIdempotencyKey:
      "This idempotency key has already been used by another stocktake session.",
    lotCurrencyMismatch:
      "The referenced cost lot currency does not match the stocktake session currency.",
    missingExchangeRate:
      "No exchange rate is available to translate the stocktake currency into the company functional currency.",
    invalidSerialQty: "Serialized lots must have a counted quantity of 0 or 1.",
    unbalancedJournal:
      "Computed stocktake variance journal lines are invalid or unbalanced.",
  },
};
