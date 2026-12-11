export const translations = {
  tags: {
    assets: "Fixed assets",
    lifecycle: "Lifecycle GL",
  },
  eventType: {
    ACQUISITION_POST: "Acquisition posting",
    TECHNICAL_IMPROVEMENT: "Technical improvement",
    DISPOSAL_SALE: "Disposal by sale",
    DISPOSAL_SCRAP: "Disposal by scrap",
    LOW_VALUE_EXPENSE: "Low-value expense",
  },
  lineSide: {
    DEBIT: "Debit",
    CREDIT: "Credit",
  },
  lineRole: {
    ASSET: "Fixed asset",
    CLEARING: "Acquisition / AP clearing",
    ACCUMULATED_DEPRECIATION: "Accumulated depreciation",
    RECEIVABLE_OR_CLEARING: "Receivable / clearing",
    DISPOSAL_GAIN: "Gain on disposal",
    DISPOSAL_LOSS: "Loss on disposal",
  },
  fields: {
    companyId: "Company",
    assetId: "Fixed asset",
    eventType: "Lifecycle event",
    eventDate: "Event date",
    currency: "Currency",
    amountCents: "Gross amount (cents)",
    accumulatedDepreciationCents: "Accumulated depreciation (cents)",
    proceedsCents: "Sale proceeds (cents)",
    netBookValueCents: "Net book value",
    gainOrLossCents: "Gain / loss",
    assetAccountId: "Fixed asset account",
    clearingAccountId: "Acquisition / clearing account",
    accumulatedDepAccountId: "Accumulated depreciation account",
    receivableOrClearingAccountId: "Receivable / clearing account",
    disposalGainAccountId: "Disposal gain account",
    disposalLossAccountId: "Disposal loss account",
    notes: "Notes",
    idempotencyKey: "Idempotency key",
    journalEntry: "Journal entry",
    total: "Total events",
    events: "Lifecycle events",
    idempotentReplay: "Idempotent replay",
  },
  placeholders: {
    notes: "Optional reference, invoice, or disposal protocol note",
    idempotencyKey: "Unique posting key (e.g. asset-acq-2026-001)",
    selectAccount: "Select posting account",
    selectAsset: "Select fixed asset",
  },
  list: {
    title: "Asset Lifecycle GL Postings",
    titleShort: "Lifecycle GL",
    description:
      "Review posted acquisitions, technical improvements, and disposals with linked general ledger journal entries.",
    success: "Lifecycle events loaded",
    back: "Back",
    postAction: "Post lifecycle event",
    taxPlanAction: "Tax depreciation schedule",
    allEvents: "All event types",
    emptyTitle: "No asset lifecycle postings yet",
    emptyDescription:
      "Post an acquisition, technical improvement, sale, or scrap event to generate balanced GL entries.",
    metrics: {
      totalEvents: "Posted events",
      capitalizedTotal: "Capitalized additions",
      disposalNetGainLoss: "Net disposal gain / loss",
    },
    columns: {
      eventDate: "Date",
      asset: "Asset",
      eventType: "Event",
      amount: "Gross amount",
      nbv: "Net book value",
      gainLoss: "Gain / loss",
      journalEntry: "Journal entry",
    },
  },
  post: {
    title: "Post Asset Lifecycle Event",
    titleShort: "Post lifecycle",
    description:
      "Post an atomic, balanced general ledger journal entry for fixed asset acquisition, technical improvement, sale, or scrap.",
    success: "Lifecycle event posted",
    submitAction: "Post to general ledger",
    viewListAction: "View lifecycle postings",
    previewTitle: "Balanced GL entry preview",
    receiptTitle: "Posted lifecycle receipt",
    replayNotice:
      "Idempotent replay: returning the previously posted lifecycle event and journal entry.",
    totalDebit: "Total debit",
    totalCredit: "Total credit",
    columns: {
      role: "Line role",
      account: "Account",
      side: "Side",
      amount: "Amount",
    },
  },
  errors: {
    validation: {
      title: "Invalid lifecycle input",
      description:
        "Check the selected accounts, amounts, and event parameters.",
    },
    unauthorized: {
      title: "Sign in required",
      description: "Sign in to manage fixed asset lifecycle postings.",
    },
    forbidden: {
      title: "Access denied",
      description:
        "You need company accountant access to post asset lifecycle journal entries.",
    },
    notFound: {
      title: "Asset not found",
      description: "The selected fixed asset was not found in this company.",
    },
    conflict: {
      title: "Period closed or unavailable",
      description:
        "The event date falls in a closed fiscal year or does not have an open accounting period.",
    },
    server: {
      title: "Posting failed",
      description:
        "Unable to post the fixed asset lifecycle journal entry right now.",
    },
    network: {
      title: "Network error",
      description: "Unable to reach the server. Please retry.",
    },
    unknown: {
      title: "Unexpected error",
      description: "An unexpected error occurred while processing the event.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "You have unsaved lifecycle posting inputs.",
    },
    accountsInvalid:
      "All selected accounts must be active, postable accounts belonging to this company.",
    invalidAmount: "Gross amount must be a positive integer in cents.",
    invalidAccumulatedDep:
      "Accumulated depreciation must be between 0 and the gross cost.",
    invalidProceeds: "Sale proceeds must be zero or positive.",
    missingClearingAccount:
      "Acquisition or clearing account is required for this event type.",
    missingAccumulatedDepAccount:
      "Accumulated depreciation account is required for disposals.",
    missingReceivableAccount:
      "Receivable or clearing account is required for disposal by sale.",
    missingDisposalGainAccount:
      "Disposal gain account is required for disposal by sale.",
    missingDisposalLossAccount:
      "Disposal loss account is required for disposals.",
    unbalancedLines: "Computed journal lines are not balanced.",
    lowValueExpensed:
      "This asset was expensed as low-value: it has no book value to post.",
    periodClosed:
      "Cannot post into a closed fiscal year or closed/missing accounting period.",
    journalPostFailed:
      "Failed to post the balanced journal entry to the general ledger.",
  },
};
