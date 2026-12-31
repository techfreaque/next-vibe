export const translations = {
  figureNames: {
    lotValueByCurrency: "Value of stock lots",
  },
  tags: {
    inventory: "inventory",
    lots: "lots",
    fifo: "fifo",
  },
  trackingType: {
    BATCH_LOT: "Batch",
    SERIAL: "Serial number",
  },
  status: {
    OPEN: "In stock",
    DEPLETED: "Used up",
    EXPIRED: "Expired",
    QUARANTINED: "Blocked",
  },
  expiryStatus: {
    EXPIRED: "Expired",
    EXPIRING_SOON: "Expiring soon",
    OK: "Valid",
    NONE: "No expiry",
  },
  list: {
    title: "Batches and serial numbers",
    titleShort: "Batches",
    description:
      "Every delivery with its batch number: how much is left, what it cost and when it expires.",
    success: "Batches loaded",
    empty: "No batches yet",
    receiveAction: "Receive batch",
    consumeAction: "Take out stock",
    back: "Back",
    openLabel: "In stock",
    expiringLabel: "Expired or expiring soon",
    emptyHint:
      "Receive goods with a batch or serial number. You then see what expires and what is left.",
  },
  receive: {
    title: "Receive a batch or serial number",
    titleShort: "Receive batch",
    description:
      "Puts a delivered batch or a single numbered item into stock, with its cost and expiry date.",
    success: "Received into stock",
    receivedNotice:
      "Received lot {{lotNumber}} ({{quantity}} units) into {{warehouseName}}.",
    submitAction: "Receive lot",
    sectionTitle: "What arrived",
    backToList: "All lots",
    receiveAnother: "Receive another",
    moreTitle: "More details",
  },
  consume: {
    title: "Take out the oldest stock first",
    titleShort: "Take out stock",
    description:
      "Removes goods from the oldest batches first and books what they cost you.",
    success: "Stock taken out",
    consumedNotice:
      "{{quantity}} taken from {{sliceCount}} batches, cost {{totalCost}}.",
    replayNotice:
      "Idempotent replay: returned existing FIFO allocation for key {{idempotencyKey}}.",
    submitAction: "Take out",
    sectionTitle: "What do you take out?",
    slicesTitle: "Taken from these batches",
    backToList: "All lots",
    consumeAnother: "Take out more",
  },
  fields: {
    counterAccountId: "Counter account",
    counterAccountIdHint:
      "Account booked against Inventory. Leave empty for the default cost of goods sold account.",
    valuation: "Ledger booking",
    valuationPosted: "Booked",
    valuationJournalEntryId: "Journal entry",
    valuationReason: "Not booked because",
    id: "Lot ID",
    companyId: "Company",
    warehouseId: "Warehouse",
    warehouseName: "Warehouse",
    productId: "Product",
    productName: "Product",
    productSku: "SKU",
    binId: "Bin",
    binCode: "Bin",
    trackingType: "Tracked by",
    lotNumber: "Batch number",
    serialNumber: "Serial number",
    receivedAt: "Received on",
    expiresAt: "Expires on",
    initialQty: "Received",
    remainingQty: "In stock",
    quantity: "Quantity",
    unitCostCents: "Unit cost (cents)",
    unitCost: "Unit cost",
    totalCostCents: "Total cost (cents)",
    totalValue: "Stock value",
    weightedUnitCostCents: "Weighted unit COGS (cents)",
    currency: "Currency",
    sourceReference: "Document",
    movementReference: "Reference",
    idempotencyKey: "Idempotency key",
    issuedAt: "Issued at",
    includeExpired: "Also use expired batches",
    notes: "Notes",
    status: "Status",
    expiryStatus: "Expiry",
    daysUntilExpiry: "Days to expiry",
    expiringWithinDays: "Expiring within (days)",
    asOfDate: "As-of date",
    movementId: "Movement ID",
    quantityOnHand: "On-hand qty",
    idempotentReplay: "Idempotent replay",
    lots: "Batches",
    slices: "Batches used",
    total: "Total",
    createdAt: "Created at",
    search: "Search",
  },
  placeholders: {
    lotNumber: "e.g. LOT-2026-001",
    serialNumber: "Only for a single numbered item",
    expiresAt: "YYYY-MM-DD",
    sourceReference: "e.g. PO-2026-0142",
    movementReference: "e.g. SO-2026-0388",
    idempotencyKey: "Unique key to prevent duplicate FIFO consumption",
    notes: "Optional warehouse note",
  },
  errors: {
    missingRate:
      "No exchange rate for the lot currency on this date. Add a rate, then try again.",
    unauthorized: {
      title: "Sign in required",
      description: "Sign in to access inventory lots.",
    },
    validation: {
      title: "Invalid lot parameters",
      description:
        "Check quantities, serial number requirements, cost, and dates.",
    },
    forbidden: {
      title: "Access denied",
      description:
        "You do not have permission to manage inventory lots for this company.",
    },
    notFound: {
      title: "Not found",
      description:
        "The requested warehouse, product, bin, or lot was not found.",
    },
    conflict: {
      title: "Not possible",
      description:
        "There is not enough stock, or the serial number is already in use.",
    },
    server: {
      title: "Server error",
      description: "Unable to process inventory lot operation right now.",
    },
    unknown: {
      title: "Unexpected error",
      description: "An unexpected error occurred while processing lots.",
    },
    network: {
      title: "Network error",
      description: "Connection interrupted while processing lots.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "You have unsaved changes in this form.",
    },
    serialRequiresOne:
      "Serialized items must have a quantity of exactly 1 and a non-empty serial number.",
    duplicateSerial:
      "This serial number is already registered for the selected product in this company.",
    invalidBin: "The selected bin does not belong to the chosen warehouse.",
    invalidDate: "Enter a valid calendar date (YYYY-MM-DD).",
    insufficientFifoStock:
      "There is not that much of this product in the warehouse. Enter a smaller quantity or receive goods first.",
    mixedCurrency:
      "These batches were bought in different currencies. Take out a smaller quantity so that only one currency is involved.",
  },
};
