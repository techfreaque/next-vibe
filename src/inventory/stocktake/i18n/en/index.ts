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
    title: "Stocktaking sessions",
    titleShort: "Stocktaking",
    description:
      "Manage physical inventory count sessions, system vs counted variances, and GL variance postings.",
    success: "Stocktaking sessions loaded",
    empty: "No stocktaking sessions have been recorded for this company yet.",
    pickCompany: "Select a company to view stocktaking sessions.",
    createAction: "New stocktake",
    postAction: "Post variance",
    openJournal: "Open journal",
    allStatuses: "All statuses",
    back: "Back",
    totalLabel: "Total sessions",
    postedLabel: "Posted sessions",
    openLabel: "Open sessions",
  },
  create: {
    title: "Create stocktaking session",
    titleShort: "New stocktake",
    description:
      "Snapshot live stock levels as of a date, record physical counts, and preview system vs counted variances.",
    success: "Stocktaking session created",
    createdNotice:
      "Created session {{sessionNumber}} with {{lineCount}} line(s) and net variance {{netVariance}}.",
    submitAction: "Create stocktake",
    postNowAction: "Post variances to stock & GL",
    backToList: "All sessions",
    sessionSection: "Session parameters",
    accountsSection: "GL variance accounts",
    linesSection: "Count lines",
    addLine: "Add count line",
    removeLine: "Remove",
  },
  post: {
    title: "Post stocktake variances",
    titleShort: "Post stocktake",
    description:
      "Atomically write stock adjustment movements, update lot layers, and post a balanced GL variance journal entry.",
    success: "Stocktake posted",
    postedNotice:
      "Posted session {{sessionNumber}} ({{adjustedLineCount}} adjustment(s), net variance {{netVariance}}).",
    replayNotice:
      "Idempotent replay: returned existing posted result for session {{sessionNumber}}.",
    submitAction: "Post stocktake",
    sectionTitle: "Posting confirmation",
    openJournal: "View journal entry",
    backToList: "All sessions",
  },
  fields: {
    id: "Session ID",
    sessionId: "Stocktake session",
    companyId: "Company",
    warehouseId: "Warehouse",
    warehouseName: "Warehouse",
    sessionNumber: "Session number",
    asOfDate: "As-of date",
    currency: "Currency",
    status: "Status",
    inventoryAssetAccountId: "Inventory asset account",
    varianceAccountId: "Inventory variance account",
    varianceJournalEntryId: "Variance journal entry",
    varianceJournalEntryNumber: "Journal entry",
    notes: "Notes",
    idempotencyKey: "Idempotency key",
    lines: "Count lines",
    productId: "Product",
    productName: "Product",
    binId: "Bin",
    lotId: "Cost lot",
    systemQty: "System qty",
    countedQty: "Counted qty",
    varianceQty: "Variance qty",
    unitCostCents: "Unit cost (cents)",
    varianceValueCents: "Variance value (cents)",
    netVarianceValue: "Net variance",
    reason: "Reason",
    lineCount: "Lines",
    varianceLineCount: "Variance lines",
    adjustedLineCount: "Adjusted lines",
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
      "Both inventory asset and variance GL accounts are required to post a non-zero variance.",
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
