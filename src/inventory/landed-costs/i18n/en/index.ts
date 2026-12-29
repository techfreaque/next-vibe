export const translations = {
  enums: {
    method: {
      value: "By value",
      quantity: "By quantity",
      weight: "By weight",
    },
  },
  tags: {
    inventory: "inventory",
    landedCost: "landed cost",
  },
  list: {
    page: "Page",
    pageSize: "Records per page",
    search: "Search by reference or supplier",
    eligibleLots: "Batches eligible for landed costs",
    title: "Landed costs",
    titleShort: "Landed costs",
    description:
      "Freight, customs duty and other purchase costs added onto received stock. Units still in stock get a higher unit cost, units already sold move the cost to cost of goods sold.",
    success: "Landed costs loaded",
    add: "Add freight or duty",
    addCost: "Add cost",
    empty: "No landed costs yet",
    emptyMessage:
      "Add a freight or customs bill onto a delivery to get the real cost of your stock.",
    booked: "Booked",
    notBooked: "Not booked",
  },
  allocate: {
    openAllocation: "Open allocation",
    retry: "Try again",
    noMatchingLots: "No batches match your search.",
    title: "Add freight or duty to stock",
    titleShort: "Add landed cost",
    description:
      "Freight, customs or handling makes your stock more expensive. Choose the goods it belongs to.",
    success: "Landed cost saved",
    done: "{{reference}} added to stock",
    previewTitle: "Not booked yet. Check the split below.",
    summary:
      "{{inventory}} onto stock still on hand, {{cogs}} to cost of goods sold, taken from {{account}}.",
    sourceSection: "Cost",
    lotsSection: "Goods",
    bookingSection: "Account, date and note",
    defaultReference: "Landed cost",
    journalDescription: "Landed cost {{reference}}",
    cogsDescription: "Landed cost {{reference}} on goods already sold",
    skip: {
      noPeriods:
        "Not booked: this company keeps no accounting periods. Unit costs were raised.",
    },
    errors: {
      billNotFound: "This bill does not exist in the company.",
      billNotBooked:
        "Only received, approved or paid bills can be added to stock. Receive the bill first.",
      billFullyAllocated:
        "The net amount of this bill is already fully added to stock.",
      amountRequired: "Enter the amount or pick the freight or customs bill.",
      overBill:
        "The amount is more than what is left of the bill: {{remaining}} {{currency}}.",
      badLots:
        "Could not read the lots. One lot per line, optionally with a weight: LOT-001 = 120.",
      noLots: "No lots found. Enter the receipt reference or the lot numbers.",
      lotNotFound: "Lot {{lot}} does not exist in this company.",
      lotAmbiguous:
        "Lot number {{lot}} exists more than once. Use the lot ID instead.",
      weightMissing: "Weight is missing for lot {{lot}}.",
      noLotValue:
        "Lot {{lot}} has no cost in the company currency. Split by quantity or weight instead.",
      zeroBasis: "All lots have a value, quantity or weight of zero.",
      badAccount: "This account cannot take postings in this company.",
      accountRequired:
        "Pick the account the freight or duty was booked to. The bill has no booked cost line to take it from.",
      periodClosed:
        "The accounting period of this date is closed. Pick a date in an open period.",
      noPeriod: "No accounting period covers this date. Open one first.",
      missingAccounts:
        "Set up an inventory account and a cost of goods sold account in the chart of accounts first.",
      postingFailed: "The journal entry could not be posted.",
    },
    action: "Add to stock value",
    lotsQuestion: "Which goods did the cost bring in?",
    lotsSearch: "Product, batch or delivery",
    noLotsYet:
      "No goods received as a batch yet. Receive the goods with a batch number first.",
    lotLine:
      "{{lot}}, received {{date}}, {{left}} of {{received}} left, {{value}}",
    weight: "Weight of {{lot}}",
  },
  fields: {
    companyId: "Company",
    currency: "Currency",
    allocations: "Added costs",
    lots: "Lots",
    billId: "Freight or customs bill",
    billIdHint:
      "The bill the cost comes from. Its net amount is used when no amount is entered.",
    amount: "Amount",
    amountHint: "Net amount in the company currency, without VAT.",
    method: "Split by",
    methodHint:
      "By purchase value, by number of pieces, or by a weight you enter.",
    receipt: "Or a whole delivery",
    receiptHint:
      "The number written on the goods receipt. All its goods get a share.",
    lotsInput: "Lots",
    lotsInputHint:
      "Lot numbers or IDs, one per line. For split by weight add the weight: LOT-001 = 120",
    lotsPlaceholder: "LOT-2026-001 = 120\nLOT-2026-002 = 80",
    counterAccountId: "Cost booked to",
    counterAccountIdHint:
      "Where the freight or duty sits now. Empty takes the cost account of the bill.",
    reference: "Reference",
    referenceHint: "Shown on the journal entry. Empty uses the bill number.",
    date: "Booking date",
    dateHint: "Empty means today.",
    datePlaceholder: "2026-12-31",
    note: "Note",
    preview: "Preview only",
    previewHint: "Shows the split without booking. Switch off to book it.",
    inventoryAmount: "Onto stock",
    cogsAmount: "To cost of goods sold",
    journalEntry: "Journal entry",
    skipReason: "Not booked because",
    supplier: "Supplier",
    lotCount: "Lots",
    lotNumber: "Lot",
    product: "Product",
    warehouse: "Warehouse",
    receivedAt: "Received",
    onHand: "On hand / received",
    unitCost: "Unit cost",
    landedSoFar: "Added so far",
    basis: "Basis",
    unitCostChange: "Unit cost before → after",
  },
  errors: {
    validation: {
      title: "Check your input",
      description: "Some fields are missing or invalid.",
    },
    network: {
      title: "Network error",
      description: "The server could not be reached. Try again.",
    },
    unauthorized: {
      title: "Sign in required",
      description: "Sign in to continue.",
    },
    forbidden: {
      title: "No access",
      description:
        "You need accountant, admin or owner rights in this company to book landed costs.",
    },
    notFound: {
      title: "Not found",
      description: "This company or lot does not exist.",
    },
    server: {
      title: "Something went wrong",
      description: "Nothing was saved. Try again.",
    },
    unknown: {
      title: "Unexpected error",
      description: "Something unexpected happened. Try again.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "You have changes that are not saved yet.",
    },
    conflict: {
      title: "Not possible right now",
      description:
        "The period is closed or the data changed. Reload and try again.",
    },
  },
};
