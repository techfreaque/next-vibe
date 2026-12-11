export const translations = {
  tags: {
    finance: "finance",
    payroll: "payroll",
    import: "import",
    reconciliation: "reconciliation",
  },
  disclaimer:
    "Draft for accountant review: have your payroll accountant check these payroll figures and the account mapping before you post.",
  enums: {
    batchStatus: {
      DRAFT: "Draft",
      RECONCILED: "Reconciled",
      POSTED: "Posted",
      REVERSED: "Reversed",
    },
    importFormat: {
      CSV_STANDARD: "Standard CSV",
      JSON_V1: "JSON v1",
      MANUAL_SUMMARY: "Manual summary lines",
    },
    postAction: {
      POST: "Post payroll journal to GL",
      REVERSE: "Reverse posted payroll journal",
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
    invalidDate: "The date must be a valid YYYY-MM-DD calendar date.",
    invalidReversalDate:
      "The reversal date must be a valid YYYY-MM-DD date on or after the pay date.",
    idempotencyConflict:
      "This idempotency key was already used with a different payroll batch.",
    duplicatePayload:
      "This exact payroll payload was already imported as batch {{batchNumber}}.",
    mappingAccountInvalid:
      "Every payroll account must be an active, postable account of this company.",
    mappingAccountTypeMismatch:
      "Account {{account}} has the wrong account type for this payroll line (expense accounts for wage costs, liability accounts for payables).",
    mappingMissing:
      "Configure the payroll account mapping for this company before posting.",
    mappingOtherDeductionsMissing:
      "The batch contains other deductions, so an other deductions payable account must be mapped.",
    alreadyPosted: "This payroll batch has already been posted.",
    alreadyReversed: "This payroll batch has already been reversed.",
    notPosted: "Only posted payroll batches can be reversed.",
    unbalancedBatch:
      "The payroll batch does not balance. Every line and the batch total must satisfy gross = net + income tax + employee insurance + other deductions.",
    periodClosed:
      "No open accounting period covers the requested posting or reversal date.",
    exchangeRateMissing:
      "No exchange rate from {{from}} to {{to}} is available for the pay date.",
    postingFailed:
      "Failed to build or post the balanced payroll journal entry.",
    reversalFailed: "Failed to reverse the payroll journal entry.",
    bankMatchedEntry:
      "The payroll journal entry is matched to a bank statement line and cannot be reversed.",
    parse: {
      emptyPayload: "The payroll payload is empty.",
      invalidHeader:
        "The CSV header must be: employeeRef,costCentreCode,gross,employerSocial,employerHealth,employeeSocial,employeeHealth,incomeTax,otherDeductions,netPayable",
      invalidJson:
        "The JSON payload is malformed or does not match the JSON v1 payroll format.",
      invalidRowColumnCount: "Line {{line}} does not have exactly 10 columns.",
      invalidEmployeeRef:
        "Line {{line}} has an empty or oversized employee reference.",
      invalidAmount:
        "Line {{line}} has a missing, negative or invalid amount (at most 2 decimals).",
      noLines: "The payroll payload contains no employee lines.",
      tooManyLines: "A payroll batch may contain at most 5000 employee lines.",
      totalTooLarge: "A batch total exceeds the supported maximum amount.",
    },
  },
  list: {
    title: "External Payroll Import",
    titleShort: "Payroll Import",
    description:
      "Import payroll journals from your external payroll software, reconcile them to the cent and post one balanced journal entry to the general ledger.",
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
      totalGross: "Gross wages",
      totalEmployerSocial: "Employer social insurance",
      totalEmployerHealth: "Employer health insurance",
      totalEmployeeSocial: "Employee social insurance",
      totalEmployeeHealth: "Employee health insurance",
      totalIncomeTax: "Income tax withheld",
      totalOtherDeductions: "Other deductions",
      totalNetPayable: "Net wages payable",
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
      configureAccounts: "Configure accounts",
      importPayroll: "Import payroll",
      allStatuses: "All",
      disclaimerTitle: "Accountant verification required",
      profileNotConfiguredTitle: "Not configured for this country",
      profileNotConfiguredMessage:
        "No payroll profile exists for this company's country yet. You can import, reconcile and post payroll with the accounts you map yourself. Suggested accounts appear once the country is configured.",
      profileDraftTitle: "Draft country profile, accountant review needed",
      profileDraftMessage:
        "The suggested account codes for this country are a draft. Have your payroll accountant confirm the statutory contribution mapping before you post.",
      mappingHeading: "Payroll account mapping",
      mappingSubtitle:
        "Ledger accounts used for each leg of the payroll journal entry.",
      mappingEmptyTitle: "No account mapping yet",
      mappingEmptyMessage:
        "Map the payroll legs to your ledger accounts before posting a batch.",
      suggestedLabel: "Suggested: {{code}}",
      notMapped: "Not mapped",
      batchesHeading: "Payroll batches",
      emptyTitle: "No payroll batches yet",
      emptyMessage:
        "Import a CSV, JSON or manual summary from your payroll software to get started.",
      employeesCount: "{{count}} employees",
      payDateLabel: "Pay date {{date}}",
      balancedYes: "Balanced",
      balancedNo: "Unbalanced",
      details: "Details",
      hideDetails: "Hide details",
      postAction: "Review and post",
      reverseAction: "Reverse",
      discrepancyHeading: "Batch does not balance",
      discrepancyMessage:
        "Discrepancy of {{amount}}. Fix the source data and import again; unbalanced batches cannot be posted.",
      previewHeading: "Journal entry preview",
      sideDebit: "Debit",
      sideCredit: "Credit",
      pageInfo: "Page {{page}} of {{total}}",
      previous: "Previous",
      next: "Next",
    },
  },
  mapping: {
    title: "Payroll Account Mapping",
    titleShort: "Payroll Accounts",
    description:
      "Choose the ledger accounts used when a payroll batch is posted to the general ledger.",
    success: {
      title: "Mapping saved",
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
      submit: "Save mapping",
      savedMessage:
        "Payroll batches of this company will post with the saved accounts.",
      backToList: "Back to payroll batches",
      hint: "Employee withholdings and employer contributions share the social and health fund payable accounts.",
    },
  },
  import: {
    title: "Import Payroll Journal",
    titleShort: "Import Payroll",
    description:
      "Paste or upload a payroll journal. Amounts are converted to exact cents and every line and the batch total are checked against the payroll identity.",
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
        label: "Format",
        description: "Format of the payroll payload.",
      },
      payrollPeriod: {
        label: "Payroll period",
        description: "Month the payroll covers, as YYYY-MM.",
        placeholder: "2026-01",
      },
      payDate: {
        label: "Pay date",
        description: "Date the journal entry is booked, as YYYY-MM-DD.",
        placeholder: "2026-02-10",
      },
      currency: {
        label: "Currency",
        description: "3-letter ISO currency. Defaults to the company currency.",
        placeholder: "EUR",
      },
      sourceFileName: {
        label: "Source file name",
        description: "Optional name of the exported payroll file.",
        placeholder: "payroll-2026-01.csv",
      },
      rawPayload: {
        label: "Payroll payload",
        description:
          "CSV or JSON text exactly as exported from the payroll software.",
        placeholder: "employeeRef,costCentreCode,gross,...",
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
      submit: "Import batch",
      reconciledTitle: "Batch reconciled",
      draftTitle: "Batch saved as draft, discrepancy found",
      resultSummary:
        "{{batchNumber}} · {{status}} · {{employees}} employees · gross {{gross}} · net {{net}}",
      reviewAndPost: "Review and post",
      backToList: "Back to payroll batches",
      insertSample: "Insert synthetic sample",
      csvHeaderHint:
        "Header: employeeRef,costCentreCode,gross,employerSocial,employerHealth,employeeSocial,employeeHealth,incomeTax,otherDeductions,netPayable",
      liveBalanced: "Payload balances",
      liveUnbalanced: "Payload does not balance",
      liveSummary:
        "{{employees}} employees · gross {{gross}} · net {{net}} · discrepancy {{discrepancy}}",
      liveInvalid: "Payload cannot be parsed",
      liveInvalidMessage: "Check the payload near line {{line}}.",
    },
  },
  post: {
    title: "Post Payroll Journal",
    titleShort: "Post Payroll",
    description:
      "Post a reconciled payroll batch to the general ledger as one balanced multi-leg journal entry, or reverse a posted batch.",
    success: {
      title: "Payroll journal updated",
      description: "The payroll journal entry was posted or reversed.",
    },
    fields: {
      batchId: {
        label: "Payroll batch",
        description: "Payroll batch to post or reverse.",
      },
      action: {
        label: "Action",
        description: "Post the batch to the general ledger or reverse it.",
      },
      idempotencyKey: {
        label: "Idempotency key",
        description:
          "Repeating the call with the same key returns the original result without booking twice.",
        placeholder: "post-pay-2026-01-001",
      },
      reversalDate: {
        label: "Reversal date",
        description:
          "Defaults to the pay date. Must be on or after it and inside an open period.",
        placeholder: "2026-02-10",
      },
      reversalReason: {
        label: "Reversal reason",
        description: "Optional memo stored on the reversal entry.",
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
      submitPost: "Post to general ledger",
      submitReverse: "Reverse journal entry",
      postedSummary: "{{batchNumber}} · {{status}} · gross {{gross}}",
      viewList: "Back to payroll batches",
      journalHeading: "Journal entry lines",
      glNotice:
        "Posting needs an open accounting period for the pay date, a saved account mapping and a batch that balances to the cent.",
    },
  },
};
