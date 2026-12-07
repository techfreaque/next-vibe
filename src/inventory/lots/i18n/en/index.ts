export const translations = {
  tags: {
    inventory: "inventory",
    lots: "lots",
    fifo: "fifo",
  },
  trackingType: {
    BATCH_LOT: "Batch / Lot",
    SERIAL: "Serial number",
  },
  status: {
    OPEN: "Open",
    DEPLETED: "Depleted",
    EXPIRED: "Expired",
    QUARANTINED: "Quarantined",
  },
  expiryStatus: {
    EXPIRED: "Expired",
    EXPIRING_SOON: "Expiring soon",
    OK: "Valid",
    NONE: "No expiry",
  },
  list: {
    title: "Inventory lots & serials",
    titleShort: "Lots & serials",
    description:
      "Inspect batch lots, serialized units, bin locations, FIFO remaining cost layers, and expiry dates.",
    success: "Inventory lots loaded",
    empty: "No cost lots match the selected filters.",
    receiveAction: "Receive lot",
    consumeAction: "Consume FIFO",
    back: "Back",
    allStatuses: "All statuses",
    allTrackingTypes: "All tracking types",
    totalLabel: "Total lots",
    openLabel: "Open lots",
    expiringLabel: "Expiring soon",
    expiredLabel: "Expired",
  },
  receive: {
    title: "Receive lot / serial layer",
    titleShort: "Receive lot",
    description:
      "Record an incoming batch lot or serialized item cost layer with optional bin assignment and expiration date.",
    success: "Lot layer received",
    receivedNotice:
      "Received lot {{lotNumber}} ({{quantity}} units) into {{warehouseName}}.",
    submitAction: "Receive lot",
    sectionTitle: "Lot & cost details",
    backToList: "All lots",
    receiveAnother: "Receive another",
  },
  consume: {
    title: "Consume stock (FIFO)",
    titleShort: "Consume FIFO",
    description:
      "Deterministically consume oldest open cost layers in FIFO order and record COGS allocations.",
    success: "FIFO consumption recorded",
    consumedNotice:
      "Issued {{quantity}} units across {{sliceCount}} lot layer(s) for {{totalCost}}.",
    replayNotice:
      "Idempotent replay: returned existing FIFO allocation for key {{idempotencyKey}}.",
    submitAction: "Consume FIFO",
    sectionTitle: "Issue details",
    slicesTitle: "Allocated FIFO layers",
    backToList: "All lots",
    consumeAnother: "New FIFO issue",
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
    trackingType: "Tracking type",
    lotNumber: "Lot number",
    serialNumber: "Serial number",
    receivedAt: "Received at",
    expiresAt: "Expires at",
    initialQty: "Initial qty",
    remainingQty: "Remaining qty",
    quantity: "Quantity",
    unitCostCents: "Unit cost (cents)",
    unitCost: "Unit cost",
    totalCostCents: "Total cost (cents)",
    totalValue: "Layer value",
    weightedUnitCostCents: "Weighted unit COGS (cents)",
    currency: "Currency",
    sourceReference: "Source reference",
    movementReference: "Movement reference",
    idempotencyKey: "Idempotency key",
    issuedAt: "Issued at",
    includeExpired: "Include expired lots",
    notes: "Notes",
    status: "Status",
    expiryStatus: "Expiry",
    daysUntilExpiry: "Days to expiry",
    expiringWithinDays: "Expiring within (days)",
    asOfDate: "As-of date",
    movementId: "Movement ID",
    quantityOnHand: "On-hand qty",
    idempotentReplay: "Idempotent replay",
    lots: "Lots",
    slices: "FIFO slices",
    total: "Total",
    createdAt: "Created at",
  },
  placeholders: {
    lotNumber: "e.g. LOT-2026-001",
    serialNumber: "Required for SERIAL items (unique per product)",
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
      title: "Inventory conflict",
      description:
        "Insufficient eligible FIFO layers or duplicate serial number.",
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
      "Insufficient eligible open FIFO cost layers to fulfill the requested quantity.",
    mixedCurrency:
      "Eligible FIFO layers contain mixed currencies and cannot be combined.",
  },
};
