export const translations = {
  tags: {
    finance: "finance",
    treasury: "treasury",
    debt: "debt",
    leases: "leases",
  },
  facilityType: {
    BANK_LOAN: "Bank loan",
    SHAREHOLDER_LOAN: "Shareholder loan",
    FINANCE_LEASE: "Finance lease",
    OPERATING_LEASE: "Operating lease",
  },
  amortizationMethod: {
    ANNUITY: "Same amount every month",
    LINEAR_PRINCIPAL: "Same repayment, falling interest",
    INTEREST_ONLY: "Interest only, repay at the end",
  },
  dayCountBasis: {
    "30_360": "Every month counts 30 days (30/360)",
    ACT_365: "Real days, year of 365 (ACT/365)",
    ACT_360: "Real days, year of 360 (ACT/360)",
  },
  facilityStatus: {
    ACTIVE: "Active",
    PAID_OFF: "Paid off",
    CANCELLED: "Cancelled",
  },
  instalmentStatus: {
    CANCELLED: "Cancelled",
    SCHEDULED: "Due later",
    POSTED: "Booked",
    SKIPPED: "Skipped",
  },
  list: {
    title: "Loans and leasing",
    titleShort: "Loans and leasing",
    description:
      "What you still owe, when the next instalment is due and what is already booked.",
    success: "Debt facilities loaded",
    empty: "No loans or leasing contracts yet.",
    createAction: "New loan or leasing",
    postInstalmentAction: "Book instalment",
    openJournal: "Open journal",
    allTypes: "All types",
    allStatuses: "All statuses",
    back: "Back",
    pickCompany: "Choose a company to see its loans and leasing contracts.",
    currencyTotalsTitle: "Still owed",
    currencyTotalsHint: "Each currency on its own.",
    facilitiesCount: "{{active}} of {{total}} running",
    remainingPrincipal: "Still to repay",
    remainingInterest: "Interest to come",
    totalScheduledOutflow: "All payments to come",
    nextDueLabel: "Next due: #{{number}} on {{date}} ({{amount}})",
    noUpcomingInstalment: "Nothing left to pay",
    progress: "{{posted}} of {{total}} booked",
    instalmentsTitle: "Instalments",
    leaseDraftBadge:
      "Draft accounting schedule — pending accountant policy review",
    leaseSectionTitle: "Lease liability & ROU summary (draft)",
    leaseDraftNotice:
      "Draft IFRS 16 / local GAAP lease liability and Right-of-Use (ROU) asset summary. Review classification and discount rate policy with your accountant before statutory reporting.",
  },
  create: {
    title: "New loan or leasing contract",
    titleShort: "New loan or leasing",
    description:
      "Enter the terms from your contract. You see every instalment before you save.",
    success: "Saved",
    previewSuccess: "Schedule preview calculated",
    createdNotice: "{{facilityNumber}} with {{count}} instalments.",
    previewNotice:
      "Dry-run preview generated for {{count}} instalments. Nothing was persisted.",
    submitAction: "Save",
    previewAction: "Preview schedule",
    detailsSection: "From your contract",
    accountsSection: "Default GL posting accounts (optional)",
    accountsHint:
      "Your accountant can choose the accounts later, when the first instalment is booked.",
    previewSection: "Your instalments",
    previewEmpty:
      "Enter the amount, start date and number of months to see every instalment.",
    previewSummary:
      "{{count}} instalments: {{principal}} plus {{interest}} interest, {{total}} in total",
    selectAccount: "Select account",
    noAccountSelected: "Choose later",
    viewFacilities: "All loans and leasing",
    postFirstAction: "Book the first instalment",
    readOnlyNotice:
      "You have read-only access to this company’s treasury ledger.",
    back: "Back",
    moreSection: "Final payment, currency and accounts",
  },
  postInstalment: {
    title: "Book an instalment",
    titleShort: "Book instalment",
    description:
      "Enters repayment, interest and the payment from your bank in one step.",
    success: "Instalment booked",
    postedNotice:
      "Instalment {{number}} of {{facilityNumber}} is journal entry {{entryNumber}}.",
    paidOffNotice: "That was the last one. Everything is paid off.",
    submitAction: "Book instalment",
    detailsSection: "Which instalment, and when?",
    accountsSection: "Accounts",
    accountsHint: "Accounts saved with the loan are already filled in.",
    openJournal: "Open journal entry",
    viewFacilities: "Back to loans and leasing",
    back: "Back",
    whichLoan: "Loan or leasing contract",
    chooseLoan: "Choose a contract",
    whichInstalment: "Instalment",
    chooseInstalment: "Choose an instalment",
    chooseAccount: "Choose an account",
  },
  fields: {
    companyId: "Company",
    facilityId: "Facility ID",
    facilityNumber: "Number",
    facilityType: "Type",
    amortizationMethod: "How do you repay it?",
    dayCountBasis: "Interest days",
    name: "Name",
    lenderName: "Bank or leasing company",
    currency: "Currency",
    principalAmount: "Amount",
    annualInterestRatePercent: "Interest per year (%)",
    startDate: "Start date (YYYY-MM-DD)",
    termMonths: "How many months",
    residualValue: "Final payment at the end",
    liabilityAccountId: "Loan account",
    interestExpenseAccountId: "Interest account",
    cashAccountId: "Paid from",
    status: "Status",
    dryRun: "Dry-run preview only",
    instalmentId: "Instalment ID",
    instalmentNumber: "#",
    dueDate: "Due date",
    postingDate: "Paid on",
    exchangeRate: "Exchange rate",
    openingBalance: "Owed before",
    principalPayment: "Repayment",
    interestPayment: "Interest",
    totalPayment: "You pay",
    closingBalance: "Owed after",
    journalEntryId: "Journal entry ID",
    journalEntryNumber: "Journal entry",
    postedAt: "Posted at",
    total: "Total",
    facilities: "Contracts",
    instalments: "Instalments",
    currencyTotals: "Totals by currency",
    totalPrincipal: "Total principal",
    totalInterest: "Total interest",
    totalPayments: "Total payments",
    remainingInstalments: "Remaining instalments",
    presentValue: "Lease liability PV",
    initialRouAsset: "Initial ROU asset",
    monthlyRouAmortization: "Monthly ROU amortization",
    finalMonthRouAmortization: "Final month ROU amortization",
    totalLeasePayments: "Total lease payments",
    totalInterestUnwinding: "Total interest unwinding",
    impliedMonthlyPayment: "Implied monthly payment",
  },
  placeholders: {
    name: "e.g. Working capital term loan 2026",
    lenderName: "e.g. Tatra banka / Erste Leasing",
    currency: "EUR",
    startDate: "2026-01-01",
    postingDate: "2026-02-01",
    exchangeRate: "1.0000",
  },
  errors: {
    unauthorized: {
      title: "Sign in required",
      description: "Sign in to access loan and lease liability schedules.",
    },
    validation: {
      title: "Invalid debt schedule details",
      description:
        "Check the principal, residual value, interest rate, dates, term, and GL accounts.",
    },
    forbidden: {
      title: "Access denied",
      description:
        "You do not have permission to perform this action for this company.",
    },
    notFound: {
      title: "Not found",
      description: "The requested debt facility or instalment was not found.",
    },
    conflict: {
      title: "Posting conflict",
      description:
        "This instalment is already posted, cancelled, or falls in a closed accounting period.",
    },
    server: {
      title: "Server error",
      description: "Unable to process treasury debt schedules right now.",
    },
    unknown: {
      title: "Unexpected error",
      description:
        "An unexpected error occurred while processing treasury debt schedules.",
    },
    network: {
      title: "Network error",
      description:
        "Connection interrupted while processing treasury debt schedules.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "You have unsaved changes in this debt facility form.",
    },
    invalidSchedule:
      "Principal must be positive (up to 2 decimals), residual value must not exceed principal, start date must be a valid YYYY-MM-DD date, and term must be 1–360 months.",
    invalidAccounts:
      "All configured GL accounts must be active, postable, distinct accounts belonging to this company.",
    missingAccounts:
      "Liability, interest expense (when interest > 0), and bank/payable accounts are required to post this instalment.",
    missingInstalmentTarget:
      "Specify either an instalment ID or an instalment number to post.",
    facilityNotFound: "Debt facility not found for this company.",
    facilityCancelled: "Cannot post instalments for a cancelled facility.",
    instalmentNotFound: "Instalment not found for this facility.",
    alreadyPosted:
      "This instalment has already been posted to the General Ledger.",
    instalmentNotScheduled:
      "Only scheduled instalments can be posted to the General Ledger.",
    invalidPostingDate: "Enter a valid posting date in YYYY-MM-DD format.",
    periodClosed: "No open accounting period covers the selected posting date.",
    exchangeRateRequired:
      "An exchange rate is required when the facility currency differs from the company functional currency.",
    invalidJournalEntry:
      "Generated journal lines failed double-entry balance validation.",
  },
};
