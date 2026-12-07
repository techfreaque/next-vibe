export const translations = {
  adjustment: {
    confirmHint:
      "Confirm to link the bank line and post the adjustments shown above.",
    autoMatch: "Match verified supplier payments automatically",
    autoMatched: "Matched automatically",
    followup: "Bank statement follow-up",
    followupHint:
      "Review a provisional supplier bill or release a confirmed match.",
    vendor: "Supplier",
    expenseAccount: "Expense account",
    reversalDate: "Reversal date (YYYY-MM-DD)",
    reason: "Reason for release",
    openDraft: "Open supplier bill",
    settings: "Bank matching settings",
    settingsHint:
      "Set the account currency and the permitted FX pair, date window and limits.",
    settingsSaved: "Bank matching settings saved",
    save: "Save settings",
    foreignCurrency: "Invoice currency for FX",
    absTolerance: "Maximum FX difference in account currency",
    bpsTolerance: "Maximum FX difference in basis points",
    days: "Matching date window in days",
    gainAccount: "FX gain account",
    lossAccount: "FX loss account",
    feeAccount: "Documented fee expense account",
    invalidSettings:
      "Check the currency pair, limits and active accounts for this company.",
    description: "Bank match adjustment {{reference}}",
    unavailable:
      "The adjustment could not post. Check the booked date, open period and configured accounts.",
    journal: "Adjustment journal",
    kind: "Match type",
    fxDifference: "FX gain or loss",
    release: "Release bank match",
    releaseHint:
      "Release this link and reverse its posted adjustment in an open period.",
    releaseSuccess: "Bank match released",
    draft: "Draft supplier bill from bank line",
    draftHint:
      "Use the booked amount as provisional evidence. Add the original invoice before claiming tax.",
    draftReady: "Supplier draft ready",
    confirmDraft: "Create provisional supplier bill",
    sourceMemo:
      "Bank statement evidence {{reference}}. Original supplier invoice pending.",
  },
  statement: {
    projected: "Ready to import",
    localPreview:
      "This file preview shows dates and amounts before privacy screening.",
    screenedOut: "Excluded by privacy screening",
    screenedOutCount:
      "Privacy screening kept {{count}} lines out of the bank ledger.",
    format: "Statement format",
    mapping: "Statement column mapping",
    preview: "Preview import",
    previewSuccess: "Import preview",
    invalid: "The selected format could not read the statement (row {{row}}).",
    decimal: "Decimal separator",
    dotDecimal: "Decimal point",
    commaDecimal: "Decimal comma",
    unmapped: "No column",
    overlap:
      "Possible overlap with another statement source. Review the original bank references.",
    columns: {
      counterpartyIban: "Counterparty IBAN",
      id: "Bank reference",
      date: "Booking date",
      valueDate: "Value date",
      amount: "Booked amount",
      currency: "Booked currency",
      nativeAmount: "Original amount",
      nativeCurrency: "Original currency",
      feeAmount: "Documented fee",
      feeCurrency: "Fee currency",
      description: "Description",
      counterparty: "Counterparty",
      status: "Status",
    },
    formats: {
      normalized: "Standard CSV",
      c24: "C24 CSV",
      revolut: "Revolut personal CSV",
      revolutBusiness: "Revolut Business CSV",
      mapped: "Custom CSV",
      camt053: "CAMT.053",
      mt940: "MT940",
      pdf: "PDF statement",
    },
    pdfFile: "PDF bank statement",
    pdfSummary: "Extracted PDF statement",
    pdfPages: "Pages",
    pdfAccount: "Statement account",
    pdfRows: "Extracted transactions",
    pdfReadyHint:
      "PDF loaded. Preview the extracted pages, balances and transactions before importing.",
  },
  tags: {
    bank: "bank",
    reconciliation: "reconciliation",
  },
  fields: {
    exactAmount: "Exact amount",
    status: "Status",
    company: "Company",
    account: "Bank account",
    csv: "Bank statement",
    line: "Bank line",
    transactionId: "Transaction ID",
    bookedDate: "Booking date",
    amount: "Amount",
    currency: "Currency",
    journalLine: "Journal line",
    entryNumber: "Journal entry",
    description: "Description",
    journalDate: "Journal date",
    confirm: "Confirm this match",
    imported: "Imported",
    skipped: "Duplicates skipped",
    matchedAt: "Matched at",
    page: "Page",
    pageSize: "Page size",
    total: "Total",
  },
  ui: {
    exactMatch: "Exact match",
    csvFormat: "Column separator",
    commaFormat: "Comma",
    semicolonFormat: "Semicolon",
    sameDay: "Same amount, same day",
    upload: "Choose statement file",
    dropCsv: "Or drop a statement here",
    pasteCsv: "Paste statement text",
    supportedFormat: "Supported formats",
    mapping: "Map columns",
    chooseColumn: "Choose a CSV column",
    preview: "Preview (first 5 transactions)",
    matchRow: "Match",
    unmatched: "Unmatched",
    matched: "Matched",
    allLines: "All",
    splitMatched: "Split",
    selectAccount: "Open account",
    csvHelp:
      "Choose a bank export or map the CSV columns. Booking date and signed amount are required.",
    pdfHelp:
      "PDF import supports multi-page text-layer statements with opening and closing balances, statement period, currency and dated transaction rows.",
    unsupported:
      "Use CSV, CAMT.053 XML, MT940 text or text-layer PDF statements. Scanned image-only PDFs and spreadsheets are not supported.",
    chooseScope: "Choose a company and an active bank account.",
    chooseScopeHint:
      "Select a company and bank account above, or connect a bank to import statements.",
    allMatchedTitle: "All statement lines are matched",
    allMatchedHint:
      "Every imported line on this bank account is reconciled. Switch to All to review matched lines.",
    showAllLines: "Show all lines",
    pickLineTitle: "Choose a bank line to match",
    pickLineHint:
      "Open Bank transactions and choose an unmatched statement line.",
    empty: "No unmatched lines",
    emptyHint: "Import a statement to start matching.",
    review: "Review matches",
    noCandidates: "No matching journal lines",
    noCandidatesHint:
      "Check the bank account, currency and amount on the posted entry.",
    alreadyMatched: "This line is already matched.",
    importAction: "Import statement",
    connectionsAction: "Connected banks",
    listAction: "Show bank lines",
    back: "Back",
    previous: "Previous",
    next: "Next",
    matchAction: "Match this entry",
    confirmHint:
      "The link records who confirmed the match. It does not create a posting or transfer money.",
  },
  errors: {
    validation: {
      title: "Check your input",
      description:
        "Choose a company and an active posting bank account in its currency.",
    },
    network: {
      title: "Network error",
      description: "Check your connection and try again.",
    },
    unauthorized: {
      title: "Sign in required",
      description: "Sign in to use bank reconciliation.",
    },
    forbidden: {
      title: "Access denied",
      description: "Your company role does not allow this action.",
    },
    notFound: {
      title: "Bank line or account unavailable",
      description: "Check the selected company and bank account.",
    },
    server: {
      title: "Bank operation failed",
      description:
        "Try again. An unsuccessful operation leaves the records unchanged.",
    },
    unknown: {
      title: "Unexpected bank error",
      description: "Try again.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "Your changes are still in this form.",
    },
    conflict: {
      title: "Bank reconciliation conflict",
      description: "Refresh the statement and review the selected entry.",
    },
  },
  balances: {
    title: "Statement balances",
    ledgerComparison: "Ledger comparison",
    period: "Statement period",
    allImports: "All imported lines",
    verified: "Statement totals verified",
    unverified: "Unverified balance",
    unverifiedHint:
      "This import has no verified opening and closing balances. You can still match its transactions.",
    bankOpening: "Bank opening",
    ledgerOpening: "Ledger opening",
    openingDifference: "Opening difference",
    bankClosing: "Bank closing",
    ledgerClosing: "Ledger closing",
    closingDifference: "Closing difference",
    openingLedger: "Review opening ledger entries",
    periodLedger: "Review ledger entries for this period",
    reviewUnmatched: "Review unmatched bank lines",
    differenceHint:
      "Differences show the bank balance minus the ledger balance. Check older entries if the opening balances differ.",
  },
  check: {
    balanceDetails:
      "Check the statement dates and currencies. Balance verification requires a complete range of booking days.",
    balanceMismatch:
      "Opening balance plus booked movements does not equal the closing balance. Check the original statement for missing or duplicate lines.",
    balanceOverlap:
      "This period overlaps a verified statement. Check the dates, balances and transactions before importing again.",
    balanceContinuity:
      "The closing balance and the next opening balance differ. Check the statements on both sides of the boundary.",
    duplicateStatementLines:
      "The verified statement repeats a transaction ID. Check the source file before importing.",
    pdfFormat: "Upload a valid PDF bank statement file.",
    pdfSize: "Use a PDF statement of up to 4 MB and 100 pages.",
    pdfScanned:
      "Unreadable or scanned PDF — a searchable text layer is required.",
    pdfIncompletePages:
      "The PDF statement is missing one or more pages. Upload the complete multi-page statement.",
    pdfUnsupportedLayout:
      "Could not extract statement balances and transactions from this PDF layout. Verify opening balance, closing balance, dates and signed amounts.",
    encoding: "Save the file as UTF-8 CSV.",
    mappingHeader:
      "Choose the separator and use at least four named columns in the header.",
    mapping: "Choose a different CSV column for each required field.",
    columns: "Row {{row}} must have the same columns as the header.",
    value: "Row {{row}} has an invalid value in {{field}}.",
    size: "Use a CSV of up to 256 KB and 1,000 data rows.",
    header: "Use the exact CSV headers transactionId,date,amount,currency.",
    empty: "Add at least one transaction row.",
    row: "Check the transaction ID, date, signed amount and currency on row {{row}}.",
    duplicate: "Row {{row}} repeats a transaction ID with different data.",
    storedDuplicate:
      "A stored line already uses this transaction ID with different data.",
    currency: "Every row must use the company currency.",
    journalTaken: "The selected journal line is already matched.",
    journalMatch:
      "Choose an unmatched posted journal line for the same bank account, amount and currency.",
    confirmation: "Confirm the match before submitting.",
    splitTotalMismatch:
      "Split allocations must add up to the exact bank line amount.",
    splitTargetInvalid:
      "Check that each selected invoice, bill or account belongs to this company and matches the line direction.",
  },
  reconciliation: {
    statusTitle: "Reconciliation status",
    accountsTitle: "Bank accounts status",
    unmatchedLines: "Unmatched",
    matchedLines: "Matched",
    statementNet: "Statement net",
    ledgerBalance: "Ledger balance",
    difference: "Difference",
  },
  autoMatch: {
    title: "Auto-match bank lines",
    description:
      "Match open bank lines against invoices, bills and posted payments using amount, reference, IBAN, date window and FX tolerance.",
    success: "Auto-match completed",
    action: "Auto-match",
    dryRun: "Preview only",
    previewAction: "Preview matches",
    applyAction: "Apply matches",
    previewBanner: "Preview found {{count}} unambiguous matches.",
    appliedBanner: "Matched {{count}} bank lines automatically.",
    skippedHint: "{{count}} ambiguous lines skipped for manual review.",
    matchedCount: "Matched",
    invoiceMatches: "Invoices",
    billMatches: "Bills",
    journalMatches: "Journal lines",
    skippedAmbiguous: "Ambiguous skipped",
    items: "Matched items",
    targetType: "Type",
    targetLabel: "Matched target",
    basisLabel: "Match basis",
    emptyTitle: "No automatic matches found",
    emptyHint:
      "Review unmatched lines manually or adjust your matching date window and FX settings.",
    targets: {
      journal_line: "Journal line",
      invoice: "Invoice",
      bill: "Bill",
    },
    basis: {
      reference: "Document reference",
      iban: "IBAN",
      amount_date: "Amount and date",
      fx_tolerance: "FX or fee tolerance",
    },
  },
  split: {
    title: "Split bank line",
    description:
      "Allocate one bank statement line across multiple invoices, bills, accounts or journal lines.",
    success: "Bank line split and reconciled",
    openAction: "Split / allocate",
    allocations: "Split allocations",
    count: "Allocations",
    remaining: "Remaining to allocate",
    selectTarget: "Select target",
    addRow: "Add split row",
    removeRow: "Remove",
    confirmAction: "Confirm split",
    documentCandidates: "Open invoices and bills",
    types: {
      journal_line: "Journal line",
      invoice: "Open invoice",
      bill: "Open bill",
      account: "Ledger account",
    },
  },
  import: {
    title: "Import bank statement",
    description: "Upload or paste a statement for one bank account.",
    success: "Statement processed",
  },
  list: {
    title: "Bank transactions",
    description:
      "Review imported bank lines and link them to posted journal entries.",
    success: "Bank lines loaded",
  },
  candidates: {
    title: "Find a journal match",
    description:
      "Review posted bank entries with the same amount and direction.",
    success: "Matches loaded",
  },
  match: {
    title: "Confirm bank match",
    description: "Link this bank line to its posted journal entry.",
    success: "Bank line matched",
  },
};
