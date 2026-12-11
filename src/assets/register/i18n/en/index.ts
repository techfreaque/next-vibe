export const translations = {
  tags: {
    assets: "fixed assets",
    lowValue: "low-value assets",
    transfers: "asset transfers",
    counts: "asset counts",
  },
  enums: {
    countStatus: {
      open: "Counting",
      approved: "Approved",
    },
    countResult: {
      pending: "Not counted yet",
      found: "Found in place",
      moved: "Found elsewhere",
      damaged: "Found damaged",
      missing: "Missing",
      unregistered: "Not in the register",
    },
    transferSource: {
      transfer: "Transfer",
      count: "Asset count",
      edit: "Asset card edit",
    },
    lowValueState: {
      candidate: "Not booked yet",
      expensed: "Expensed",
      capitalized: "Capitalized",
    },
  },
  fields: {
    companyId: "Company",
    assetId: "Asset",
    inventoryNumber: "Inventory no.",
    name: "Asset",
    acquisitionCost: "Cost",
    currency: "Currency",
    acquiredOn: "Acquired",
    location: "Location",
    responsiblePerson: "Responsible person",
    department: "Department",
    custodian: "Custodian",
    state: "State",
    expensedOn: "Expensed on",
    journalEntry: "Journal entry",
    threshold: "Low-value limit",
    thresholdHelp:
      "Assets costing this much or less are expensed at once and tracked off the balance sheet.",
    thresholdSource: "Limit set by",
    legalBasis: "Legal basis",
    eventDate: "Booking date",
    expenseAccountId: "Expense account",
    clearingAccountId: "Account the purchase sits on",
    clearingAccountHelp:
      "Usually the acquisition clearing account the supplier bill was booked to.",
    notes: "Notes",
    transferDate: "Transfer date",
    toLocation: "New location",
    toResponsible: "New responsible person",
    toResponsibleHelp: "Leave empty to use the new custodian's name.",
    toDepartmentId: "New department",
    toEmployeeId: "New custodian",
    reason: "Reason",
    source: "Source",
    from: "From",
    to: "To",
    countDate: "Count date",
    countNumber: "Count",
    scopeLocation: "Only this location",
    scopeDepartmentId: "Only this department",
    status: "Status",
    lineId: "Line",
    result: "Result",
    observedLocation: "Where it was found",
    note: "Note",
    description: "Item description",
    expected: "Expected",
    found: "Found",
    moved: "Moved",
    damaged: "Damaged",
    missing: "Missing",
    unregistered: "Not registered",
    pending: "Not counted",
    missingCost: "Cost of missing assets",
    total: "Total",
    items: "Assets",
    transfers: "Transfers",
    counts: "Counts",
    lines: "Lines",
    approvalNote: "Approval note",
    approvedBy: "Approved",
  },
  lowValue: {
    list: {
      title: "Low-value assets",
      titleShort: "Low-value",
      description:
        "Assets at or below your low-value limit: expense them at once and keep them on record for counts and custody.",
      success: "Low-value assets loaded",
      show: "Show",
      empty: "No low-value assets",
      emptyMessage:
        "No asset in this currency costs at or below the limit. Register a new asset or raise the limit.",
      sourceCompany: "Your company policy",
      sourceProfile: "Country default (draft, check with your accountant)",
      sourceNone: "Not set",
      noThreshold:
        "There is no low-value limit for this company yet. Set one to classify assets.",
      otherCurrency:
        "Assets in another currency, not compared with the limit: {{count}}",
      expense: "Expense",
      setPolicy: "Set limit",
    },
    policy: {
      title: "Low-value limit",
      titleShort: "Set limit",
      description:
        "Your accounting policy: assets costing this much or less are expensed when bought and stay on record off the balance sheet.",
      success: "Limit saved",
      submit: "Save limit",
    },
    expense: {
      title: "Expense a low-value asset",
      titleShort: "Expense",
      description:
        "Books the whole cost to an expense account in one entry. The asset stays on record for counts and custody but is never depreciated.",
      success: "Asset expensed",
      submit: "Book the expense",
      replay: "Already expensed earlier",
    },
  },
  transfers: {
    list: {
      title: "Asset transfers",
      titleShort: "Transfers",
      description:
        "Who had which asset where, and since when: every move between locations, people and departments.",
      success: "Transfers loaded",
      show: "Show",
      empty: "No transfers yet",
      emptyMessage: "Transfer an asset to start its custody history.",
      newTransfer: "Transfer an asset",
    },
    create: {
      title: "Transfer an asset",
      titleShort: "Transfer",
      description:
        "Move an asset to another location, person or department. The old and new assignment are kept in the history.",
      success: "Asset transferred",
      submit: "Transfer",
    },
  },
  counts: {
    list: {
      title: "Asset counts",
      titleShort: "Counts",
      description:
        "Physical counts of your fixed assets: what was found, what moved, what is missing.",
      success: "Counts loaded",
      show: "Show",
      empty: "No counts yet",
      emptyMessage:
        "Start a count to check the register against what is on site.",
      newCount: "Start a count",
      open: "Open",
    },
    create: {
      title: "Start an asset count",
      titleShort: "Start count",
      description:
        "Lists every asset in the register on the count date (or one location or department) so you can tick them off on site.",
      success: "Count started",
      submit: "Start the count",
    },
    detail: {
      title: "Asset count",
      titleShort: "Count",
      description:
        "Tick off each asset and approve the count when every line is done.",
      success: "Count loaded",
      record: "Record",
      addFind: "Add an item not in the register",
      approve: "Approve the count",
      retire: "Retire",
      allCounted:
        "Every line is counted. Approve the count to apply the moves.",
      pendingLeft: "Lines still to count: {{count}}",
      missingHint:
        "Missing assets stay in the register until you retire them with a reason.",
      approvedOn: "Approved on {{date}}",
    },
    record: {
      title: "Record a count result",
      titleShort: "Record",
      description:
        "What did you find for this asset? For an item that is not in the register, leave the line empty and describe it.",
      success: "Result recorded",
      submit: "Save result",
    },
    approve: {
      title: "Approve the asset count",
      titleShort: "Approve",
      description:
        "Closes the count. Assets found elsewhere move to the location you recorded; missing ones are listed for retirement.",
      success: "Count approved",
      submit: "Approve",
      moved: "Assets moved to their new location: {{count}}",
      skipped:
        "Moves skipped because the asset was transferred after the count started: {{count}}",
    },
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
      description: "Sign in to work with the asset register.",
    },
    forbidden: {
      title: "No access",
      description:
        "You need accountant, admin or owner rights in this company for this.",
    },
    notFound: {
      title: "Not found",
      description: "This asset or count does not exist in this company.",
    },
    server: {
      title: "Something went wrong",
      description: "The register could not be updated. Try again.",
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
        "The record changed or is in the wrong state. Reload and try again.",
    },
    noThreshold: "Set a low-value limit for this company first.",
    aboveThreshold: "This asset costs more than the low-value limit.",
    currencyMismatch:
      "The asset is in another currency than the low-value limit.",
    notAcquired:
      "Only assets that are not in service yet can be expensed as low-value.",
    alreadyPosted: "This asset already has a capitalization or other posting.",
    periodClosed: "The booking date is in a closed period.",
    accountsInvalid:
      "Pick two different active, postable accounts of this company.",
    journalPostFailed: "The journal entry could not be posted.",
    retired: "Retired assets cannot be moved.",
    nothingChanged: "Change at least the location, person or department.",
    dateBeforeAcquired: "The date is before the asset was acquired.",
    dateBeforeLastTransfer: "The date is before the asset's last transfer.",
    dateInFuture: "The date cannot be in the future.",
    departmentInvalid: "Pick an active department of this company.",
    employeeInvalid: "Pick an active employee of this company.",
    countClosed: "This count is already approved.",
    pendingLines: "Count every line before approving.",
    lineInvalid: "Pick a line of this count.",
    descriptionRequired: "Describe the item you found.",
    observedLocationRequired: "Enter where the asset was found.",
    unregisteredNoLine:
      "An item that is not in the register has no line: leave the line empty.",
    noAssetsInScope: "No asset in the register matches this count.",
  },
};
