export const translations = {
  statement: {
    exampleFileName: "payroll-example.csv",
    nameColumn: "Name (optional)",
    personColumn: "Employee number or name",
    columnRequired: "Choose the column with this information.",
    zeroColumns:
      "Missing amounts count as zero only if you confirm that none apply. Check these columns: {{columns}}.",
    acceptZeroColumns: "Use columns and zero amounts",
    paidRange: "Enter an amount between zero and {{amount}}.",
    people: "Costs per person",
    employerCost: "Cost to your company",
    staffPayment: "Pay directly to the team",
    viewStatement: "See payroll statement",
    savedSummary:
      "Saved payroll for {{month}} with {{employees}} employee records. Review person-by-person costs and any unpaid amounts.",
    otherDetails: "Other details",
    unreadableFile: "The file could not be read. Choose it again.",
    viewBank: "Open all bank transactions",
    setupAccounts: "Set up where payroll goes in your books",
    postedNext:
      "Payroll is in your books. Check which payments have been made in banking.",
    reversedNext:
      "The entry has been undone in your books. Check any transfers you already made.",
  },
  payments: {
    open: "Still to pay",
    paid: "Paid",
    mark: "Mark as paid",
    options: "Payment options",
    partial: "Amount already paid",
    record: "Record payment",
    linkBank: "Find bank transfer",
    recordLinked: "Record linked payment",
    bankLinked: "Bank transfer linked",
    undo: "Undo payment record",
    saved: "Payment saved",
    undone: "Payment record removed",
    conflict:
      "This payment no longer fits the open amount, or the bank transfer is already linked. Check the statement and try again.",
    collective: "Combined wage payments",
    collectiveNote:
      "Combined payments reduce the open total. The individual rows show payments assigned to each person.",
    otherRecipients: "Other recipients",
    recognised: "People found in the file",
    payout: "Take-home pay",
    totalCost: "Total cost to your business",
    more: "More",
    paymentId: "Payment ID",
    recipient: "Recipient",
    amountCents: "Amount in cents",
    help: "Record completed payments on the monthly statement.",
    missingColumns:
      "The file is missing these columns: {{columns}}. Choose a complete file.",
    reviewColumns: "Review missing amounts",
  },
  tags: {
    finance: "finance",
    payroll: "payroll",
    import: "import",
    reconciliation: "reconciliation",
  },
  disclaimer:
    "Have your payroll accountant check the amounts and accounts before you book.",
  enums: {
    batchStatus: {
      DRAFT: "Does not add up",
      RECONCILED: "Ready to book",
      POSTED: "Booked",
      REVERSED: "Booking undone",
    },
    importFormat: {
      CSV_STANDARD: "File (CSV)",
      JSON_V1: "File (JSON)",
      MANUAL_SUMMARY: "Type it by hand",
    },
    postAction: {
      POST: "Book the payroll",
      REVERSE: "Undo the booking",
    },
    legKey: {
      GROSS_WAGE_EXPENSE: "Gross wage expense",
      EMPLOYER_SOCIAL_EXPENSE: "Employer social insurance expense",
      EMPLOYER_HEALTH_EXPENSE: "Employer health insurance expense",
      NET_WAGES_PAYABLE: "Net wages payable",
      INCOME_TAX_PAYABLE: "Income tax withheld payable",
      SOCIAL_FUND_PAYABLE: "Social insurance fund payable",
      HEALTH_FUND_PAYABLE: "Health insurance fund payable",
      OTHER_DEDUCTIONS_PAYABLE: "Other deductions payable",
    },
  },
  errors: {
    validation: {
      title: "Validation error",
      description: "Check the payroll import details and try again.",
    },
    unauthorized: {
      title: "Not signed in",
      description: "Sign in to manage payroll imports.",
    },
    forbidden: {
      title: "Access denied",
      description:
        "You do not have permission for this company's payroll imports.",
    },
    notFound: {
      title: "Not found",
      description: "The requested payroll batch was not found.",
    },
    conflict: {
      title: "Conflict",
      description:
        "The payroll batch cannot be processed in its current state.",
    },
    network: {
      title: "Network error",
      description: "Unable to reach the server. Please try again.",
    },
    server: {
      title: "Server error",
      description:
        "An unexpected error occurred while processing the payroll batch.",
    },
    unknown: {
      title: "Unexpected error",
      description: "An unexpected error occurred.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "Save or discard your changes before leaving.",
    },
    invalidDate: "Choose a valid date.",
    invalidReversalDate: "Choose a day on or after the pay date.",
    idempotencyConflict:
      "This idempotency key was already used with a different payroll batch.",
    duplicatePayload: "This payroll is already here as {{batchNumber}}.",
    mappingAccountInvalid:
      "Every payroll account must be an active, postable account of this company.",
    mappingAccountTypeMismatch:
      "Account {{account}} has the wrong account type for this payroll line (expense accounts for wage costs, liability accounts for payables).",
    mappingMissing: "Choose the payroll accounts first.",
    mappingOtherDeductionsMissing:
      "The batch contains other deductions, so an other deductions payable account must be mapped.",
    alreadyPosted: "This payroll is already booked.",
    alreadyReversed: "This payroll batch has already been reversed.",
    notPosted: "Only posted payroll batches can be reversed.",
    unbalancedBatch:
      "The amounts do not add up: net must be gross minus tax, employee insurance and other deductions.",
    periodClosed: "The month of this date is closed in the books.",
    exchangeRateMissing:
      "No exchange rate from {{from}} to {{to}} is available for the pay date.",
    postingFailed:
      "Failed to build or post the balanced payroll journal entry.",
    reversalFailed: "Failed to reverse the payroll journal entry.",
    bankMatchedEntry:
      "The payroll journal entry is matched to a bank statement line and cannot be reversed.",
    parse: {
      emptyPayload: "Choose a file or paste its content.",
      invalidHeader:
        "Match each payroll field to the corresponding column. You can leave the cost centre blank.",
      invalidJson:
        "The JSON payload is malformed or does not match the JSON v1 payroll format.",
      invalidRowColumnCount:
        "Line {{line}} has a different number of columns from the header.",
      invalidEmployeeRef:
        "Line {{line}}: enter a name or number for the person.",
      invalidAmount:
        "Line {{line}} has a missing, negative or invalid amount (at most 2 decimals).",
      noLines: "Enter at least one person.",
      tooManyLines: "A payroll batch may contain at most 5000 employee lines.",
      totalTooLarge: "A batch total exceeds the supported maximum amount.",
    },
  },
  list: {
    title: "Payroll",
    titleShort: "Payroll",
    description: "Bring in the monthly payroll and book it in one entry.",
    success: {
      title: "Payroll batches loaded",
      description: "Payroll import batches and account mapping retrieved.",
    },
    fields: {
      companyId: {
        label: "Company",
        description: "Company to view payroll import batches for.",
      },
      status: {
        label: "Status",
        description: "Filter payroll batches by lifecycle status.",
        placeholder: "All statuses",
      },
      page: {
        label: "Page",
        description: "Page number of the batch list.",
      },
      pageSize: {
        label: "Page size",
        description: "Number of batches per page.",
      },
    },
    response: {
      totalCount: "Total batches",
      selectedCompanyId: "Selected company ID",
      selectedCompanyName: "Company",
      selectedCompanyCurrency: "Company currency",
      profileStatus: "Country profile status",
      profileId: "Country profile",
      mappingConfigured: "Account mapping configured",
      disclaimer: "Disclaimer",
      legKey: "Journal line",
      accountCode: "Account code",
      accountName: "Account name",
      suggestedAccountCode: "Suggested account code",
      batchNumber: "Batch number",
      payrollPeriod: "Payroll period",
      payDate: "Pay date",
      sourceFormat: "Source format",
      sourceFileName: "Source file",
      sourceSha256: "Source SHA-256",
      currency: "Currency",
      employeeCount: "Employees",
      totalGross: "Gross",
      totalEmployerSocial: "Employer social insurance",
      totalEmployerHealth: "Employer health insurance",
      totalEmployeeSocial: "Employee social insurance",
      totalEmployeeHealth: "Employee health insurance",
      totalIncomeTax: "Income tax withheld",
      totalOtherDeductions: "Other deductions",
      totalNetPayable: "Net",
      isBalanced: "Balanced",
      discrepancy: "Discrepancy",
      status: "Status",
      notes: "Notes",
      createdAt: "Imported at",
      postedAt: "Posted at",
      reversedAt: "Reversed at",
      employeeRef: "Employee reference",
      side: "Side",
      amount: "Amount",
    },
    widget: {
      configureAccounts: "Payroll accounts",
      importPayroll: "Bring in payroll",
      disclaimerTitle: "Have it checked",
      profileNotConfiguredTitle: "No suggested accounts for this country",
      profileNotConfiguredMessage:
        "Choose the accounts yourself. Everything else works the same.",
      profileDraftTitle: "The suggested accounts are not checked yet",
      profileDraftMessage:
        "Let your payroll accountant confirm them before you book.",
      mappingHeading: "Payroll accounts",
      mappingSubtitle: "Used for every payroll you book.",
      mappingEmptyTitle: "Choose the payroll accounts once",
      mappingEmptyMessage: "Then you can book every payroll with one click.",
      suggestedLabel: "Suggested: {{code}}",
      notMapped: "Not chosen",
      emptyTitle: "No payroll yet",
      emptyMessage:
        "Upload the file from your payroll software or type the payslips.",
      balancedYes: "Balanced",
      balancedNo: "Unbalanced",
      details: "Details",
      postAction: "Check and book",
      reverseAction: "Undo booking",
      discrepancyHeading: "The amounts do not add up",
      discrepancyMessage:
        "{{amount}} difference. Correct the file and bring it in again.",
      previewHeading: "This will be booked",
      sideDebit: "Debit",
      sideCredit: "Credit",
      chooseAccounts: "Choose accounts",
    },
  },
  mapping: {
    title: "Payroll accounts",
    titleShort: "Payroll accounts",
    description: "Choose once which account each part of the payroll goes to.",
    success: {
      title: "Accounts saved",
      description: "The payroll account mapping was saved.",
    },
    fields: {
      companyId: {
        label: "Company",
        description: "Company this mapping applies to.",
      },
      expenseAccount: {
        description: "Expense account of this company.",
      },
      liabilityAccount: {
        description: "Liability account of this company.",
      },
      otherDeductionsAccount: {
        description:
          "Optional liability account, required only when batches contain other deductions.",
      },
    },
    response: {
      saved: "Saved",
      mappingId: "Mapping ID",
      updatedAt: "Updated at",
    },
    widget: {
      back: "Back",
      submit: "Save",
      savedMessage: "Every payroll is booked to these accounts from now on.",
      backToList: "All payrolls",
      hint: "The employee and company shares of social and health insurance go to the same account.",
    },
  },
  import: {
    manual: {
      person: "Person (name or number)",
      costCentre: "Cost centre (optional)",
      gross: "Gross",
      incomeTax: "Income tax",
      employeeSocial: "Social, employee",
      employeeHealth: "Health, employee",
      otherDeductions: "Other deductions",
      netPayable: "Net to pay out",
      employerSocial: "Social, company",
      employerHealth: "Health, company",
      add: "Add person",
      remove: "Remove person {{number}}",
    },
    title: "Bring in payroll",
    titleShort: "Bring in payroll",
    description:
      "Upload the file from your payroll software or type the amounts from the payslips. Nothing is booked yet.",
    success: {
      title: "Payroll batch imported",
      description: "The payroll batch was parsed, fingerprinted and stored.",
    },
    fields: {
      companyId: {
        label: "Company",
        description: "Company the payroll belongs to.",
      },
      sourceFormat: {
        label: "How do you enter it?",
        description: "Upload or paste a file, or type the amounts by hand.",
      },
      payrollPeriod: {
        label: "Payroll month",
        description: "The month the people worked.",
        placeholder: "2026-01",
      },
      payDate: {
        label: "Pay date",
        description:
          "Check the suggested date. Enter when you paid or when you plan to pay.",
        placeholder: "2026-02-10",
      },
      currency: {
        label: "Currency",
        description: "Only when it is not the company currency.",
        placeholder: "EUR",
      },
      sourceFileName: {
        label: "File name",
        description: "So you find the file again later.",
        placeholder: "payroll-2026-01.csv",
      },
      rawPayload: {
        label: "Or paste the content here",
        description: "Exactly as your payroll software wrote it.",
        placeholder: "Paste the file contents",
      },
      manualLines: {
        label: "Manual summary lines (JSON)",
        description:
          "Array of employee lines with all amounts in integer cents.",
      },
      notes: {
        label: "Notes",
        description: "Optional internal notes for this batch.",
        placeholder: "Regular monthly run",
      },
      idempotencyKey: {
        label: "Idempotency key",
        description:
          "Optional key that makes retries return the same batch instead of importing twice.",
        placeholder: "import-2026-01-v1",
      },
    },
    response: {
      id: "Batch ID",
      idempotentReplay: "Idempotent replay",
    },
    widget: {
      back: "Back",
      submit: "Check and save",
      reconciledTitle: "Saved. The amounts add up.",
      draftTitle: "Saved, but the amounts do not add up",
      resultSummary:
        "{{batchNumber}} · {{status}} · Employees: {{employees}} · gross {{gross}} · net {{net}}",
      reviewAndPost: "Check and book",
      backToList: "All payrolls",
      insertSample: "Fill in an example",
      csvHeaderHint:
        "Use the column names from your payroll software. If any are unfamiliar, match them below.",
      mapColumns: "Match payroll columns",
      noColumn: "No column selected",
      sourceColumn: "Column {{index}}: {{header}}",
      useColumns: "Use these columns",
      downloadSample: "Download example CSV",
      liveBalanced: "The amounts add up",
      liveUnbalanced: "The amounts do not add up",
      liveSummary:
        "Employees: {{employees}} · gross {{gross}} · net {{net}} · discrepancy {{discrepancy}}",
      liveInvalid: "Not complete yet, or not readable",
      liveInvalidMessage: "Check line {{line}}.",
      chooseFile: "Choose file",
      otherFile: "Choose another file",
      dropHint:
        "Choose a spreadsheet (.csv) or a data file (.json or .txt) from your payroll adviser.",
    },
  },
  post: {
    title: "Book payroll",
    titleShort: "Book payroll",
    description:
      "One entry in the books for the whole payroll. It can be undone.",
    success: {
      title: "Done",
      description: "The payroll journal entry was posted or reversed.",
    },
    fields: {
      batchId: {
        label: "Payroll batch",
        description: "Payroll batch to post or reverse.",
      },
      action: {
        label: "What do you want to do?",
        description: "Post the batch to the general ledger or reverse it.",
      },
      idempotencyKey: {
        label: "Idempotency key",
        description:
          "Repeating the call with the same key returns the original result without booking twice.",
        placeholder: "post-pay-2026-01-001",
      },
      reversalDate: {
        label: "Undo on",
        description: "Empty means the pay date.",
        placeholder: "2026-02-10",
      },
      reversalReason: {
        label: "Why?",
        description: "Kept with the entry in the books.",
        placeholder: "Wrong payroll run",
      },
    },
    response: {
      id: "Batch ID",
      journalEntryId: "Journal entry ID",
      reversalJournalEntryId: "Reversal journal entry ID",
    },
    widget: {
      back: "Back",
      submitPost: "Book now",
      submitReverse: "Undo booking",
      postedSummary: "{{batchNumber}} · {{status}} · gross {{gross}}",
      viewList: "All payrolls",
      journalHeading: "In the books",
      glNotice: "The month of the pay date must still be open.",
    },
  },
};
