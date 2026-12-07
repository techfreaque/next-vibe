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
    ANNUITY: "Annuity (equal payment)",
    LINEAR_PRINCIPAL: "Linear (equal principal)",
    INTEREST_ONLY: "Interest-only / bullet",
  },
  dayCountBasis: {
    "30_360": "30/360",
    ACT_365: "ACT/365",
    ACT_360: "ACT/360",
  },
  facilityStatus: {
    ACTIVE: "Active",
    PAID_OFF: "Paid off",
    CANCELLED: "Cancelled",
  },
  instalmentStatus: {
    SCHEDULED: "Scheduled",
    POSTED: "Posted",
    SKIPPED: "Skipped",
  },
  list: {
    title: "Loans & lease liabilities",
    titleShort: "Debt & leases",
    description:
      "Track bank loans, shareholder loans, finance leases, and operating lease schedules with remaining balances and GL postings.",
    success: "Debt facilities loaded",
    empty:
      "No loans or lease liability facilities have been recorded for this company yet.",
    createAction: "New loan or lease",
    postInstalmentAction: "Post instalment",
    openJournal: "Open journal",
    allTypes: "All facility types",
    allStatuses: "All statuses",
    back: "Back",
    pickCompany:
      "Select a company to inspect loan and lease liability schedules.",
    currencyTotalsTitle: "Remaining balances by currency",
    currencyTotalsHint:
      "Balances are grouped strictly per currency and are never summed across mixed currencies.",
    facilitiesCount: "{{active}} active / {{total}} total",
    remainingPrincipal: "Remaining principal",
    remainingInterest: "Remaining interest",
    totalScheduledOutflow: "Scheduled outflow",
    nextDueLabel: "Next due: #{{number}} on {{date}} ({{amount}})",
    noUpcomingInstalment: "No upcoming scheduled instalments",
    progress: "{{posted}} / {{total}} posted",
    instalmentsTitle: "Amortization schedule",
    leaseDraftBadge:
      "Draft accounting schedule — pending accountant policy review",
    leaseSectionTitle: "Lease liability & ROU summary (draft)",
    leaseDraftNotice:
      "Draft IFRS 16 / local GAAP lease liability and Right-of-Use (ROU) asset summary. Review classification and discount rate policy with your accountant before statutory reporting.",
  },
  create: {
    title: "Create loan or lease schedule",
    titleShort: "New loan / lease",
    description:
      "Configure a loan or lease facility with cent-exact amortization across annuity, linear principal, or interest-only schedules.",
    success: "Facility created",
    previewSuccess: "Schedule preview calculated",
    createdNotice:
      "Created facility {{facilityNumber}} with {{count}} instalments.",
    previewNotice:
      "Dry-run preview generated for {{count}} instalments. Nothing was persisted.",
    submitAction: "Create facility",
    previewAction: "Preview schedule",
    detailsSection: "Facility & schedule terms",
    accountsSection: "Default GL posting accounts (optional)",
    accountsHint:
      "Accounts can be linked now or supplied later when posting an instalment to the General Ledger.",
    previewSection: "Cent-exact amortization preview",
    previewEmpty:
      "Enter a positive principal, valid start date (YYYY-MM-DD), and term (1–360 months) to preview the amortization schedule.",
    previewSummary:
      "{{count}} instalments · Principal {{principal}} · Interest {{interest}} · Total {{total}}",
    selectAccount: "Select account",
    noAccountSelected: "Not assigned yet",
    viewFacilities: "All loans & leases",
    postFirstAction: "Post instalment #1",
    readOnlyNotice:
      "You have read-only access to this company’s treasury ledger.",
    back: "Back",
  },
  postInstalment: {
    title: "Post loan or lease instalment to GL",
    titleShort: "Post instalment",
    description:
      "Post a scheduled loan or lease instalment atomically to the General Ledger (DR Principal Liability + DR Interest Expense / CR Bank or Payable).",
    success: "Instalment posted to General Ledger",
    postedNotice:
      "Posted instalment #{{number}} of {{facilityNumber}} as journal entry {{entryNumber}}.",
    paidOffNotice:
      "All instalments are posted — facility status is now Paid off.",
    submitAction: "Post to General Ledger",
    detailsSection: "Instalment & posting date",
    accountsSection: "GL account overrides (optional)",
    accountsHint:
      "Leave blank to use the accounts saved on the facility. Provide an exchange rate if the facility currency differs from the company functional currency.",
    openJournal: "Open journal entry",
    viewFacilities: "Back to loans & leases",
    back: "Back",
  },
  fields: {
    companyId: "Company",
    facilityId: "Facility ID",
    facilityNumber: "Facility number",
    facilityType: "Facility type",
    amortizationMethod: "Amortization method",
    dayCountBasis: "Day-count basis",
    name: "Facility name",
    lenderName: "Lender / lessor",
    currency: "Currency",
    principalAmount: "Principal amount",
    annualInterestRatePercent: "Annual interest rate (%)",
    startDate: "Start date (YYYY-MM-DD)",
    termMonths: "Term (months)",
    residualValue: "Residual / balloon value",
    liabilityAccountId: "Principal liability account",
    interestExpenseAccountId: "Interest expense account",
    cashAccountId: "Bank / accrued payable account",
    status: "Status",
    dryRun: "Dry-run preview only",
    instalmentId: "Instalment ID",
    instalmentNumber: "#",
    dueDate: "Due date",
    postingDate: "Posting date",
    exchangeRate: "Exchange rate (to functional currency)",
    openingBalance: "Opening balance",
    principalPayment: "Principal",
    interestPayment: "Interest",
    totalPayment: "Total payment",
    closingBalance: "Closing balance",
    journalEntryId: "Journal entry ID",
    journalEntryNumber: "Journal entry",
    postedAt: "Posted at",
    total: "Total",
    facilities: "Facilities",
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
