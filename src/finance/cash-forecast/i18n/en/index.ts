export const translations = {
  title: "30 / 60 / 90-Day Cash Flow Forecast",
  titleShort: "Cash forecast",
  description:
    "See what cash you expect to have in 30, 60 and 90 days. Follow the invoices, bills and estimated tax payments behind it.",
  companyId: {
    label: "Company",
    description: "Company to build the cash flow forecast for",
    placeholder: "Select company",
  },
  asOfDate: {
    label: "As-of Date",
    description:
      "Valuation date for starting GL cash and forecast horizons (UTC)",
    placeholder: "YYYY-MM-DD",
  },
  currency: {
    label: "Currency",
    description:
      "Single reporting currency (mixed currencies are never summed)",
    placeholder: "Company default",
  },
  usePaymentDelayAdjustment: {
    label: "Adjust by Customer Payment Delay",
    description:
      "Shift expected AR collection dates using each customer's historical average days late (clamped to 0–90 days)",
  },
  tags: {
    finance: "Finance",
    cashForecast: "Cash Forecast",
    planning: "Planning",
  },
  response: {
    company: "Company",
    currency: "Currency",
    asOfDate: "As-of Date",
    usePaymentDelayAdjustment: "Delay Adjustment Active",
    startingCash: "Starting Cash",
    estimatedNetVatPayable: "Estimated Net VAT Payable",
    nextVatDueDate: "Next VAT Due Date",
    customerDelaysAppliedCount: "Delay-Adjusted Receivables",
    horizonDays: "Horizon (Days)",
    endDate: "End Date",
    openingCash: "Opening Cash",
    expectedInflows: "Expected Inflows",
    expectedOutflows: "Expected Outflows",
    netFlow: "Net Cash Flow",
    projectedClosingCash: "Projected Closing Cash",
    minimumProjectedCash: "Minimum Projected Cash",
    lowCashWarning: "Low Cash Warning",
    bucket: "Time Bucket",
    inflows: "Inflows",
    outflows: "Outflows",
    itemCount: "Items",
    openInvoicesCount: "Open Invoices",
    openBillsCount: "Open Bills",
    recurringSchedulesCount: "Recurring Schedules",
    glLinesCount: "GL Cash Lines",
    id: "Event ID",
    kind: "Source Type",
    direction: "Direction",
    sourceId: "Source ID",
    reference: "Reference",
    counterparty: "Counterparty",
    dueDate: "Due Date",
    expectedDate: "Expected Date",
    appliedDelayDays: "Delay (Days)",
    amount: "Amount",
    confidence: "Confidence",
  },
  buckets: {
    overdue: "Overdue",
    days_0_30: "0–30 Days",
    days_31_60: "31–60 Days",
    days_61_90: "61–90 Days",
    beyond_90: "Beyond 90 Days",
  },
  kinds: {
    AR_INVOICE: "Invoice to customer",
    RECURRING_INVOICE: "Recurring Invoice",
    AP_BILL: "Supplier Bill",
    TAX_VAT_ESTIMATE: "Est. Net VAT",
  },
  directions: {
    inflow: "Inflow",
    outflow: "Outflow",
  },
  confidences: {
    committed: "Committed",
    scheduled: "Scheduled",
    estimated: "Estimated",
  },
  widget: {
    closingIncludesOverdue:
      "The projected closing balance includes overdue receipts and payments.",
    back: "Back",
    selectCompany:
      "Select a company to view its 30 / 60 / 90-day cash flow forecast.",
    selectCompanyHint:
      "Starts from posted GL cash and bank balances in a single currency.",
    horizonCardTitle: "{{days}}-Day Projection",
    horizonClosingLabel: "Closing",
    horizonMinLabel: "Min cash: {{amount}}",
    horizonNetLabel: "Net: {{amount}}",
    lowCashAlertTitle: "Projected Negative Cash Balance",
    lowCashAlertBody:
      "Projected liquidity drops to {{amount}} within the 90-day forecast horizon. Review upcoming outflows and overdue collections.",
    excludedCurrencyTitle: "Other Currencies Excluded",
    excludedCurrencyBody:
      "To avoid mixing currencies, records in other currencies are excluded from {{currency}} totals: {{details}}.",
    excludedCurrencyItem:
      "{{currency}} ({{invoices}} invoices, {{bills}} bills, {{schedules}} schedules, {{glLines}} GL lines)",
    delayAppliedNote:
      "Customer payment delay shifted {{count}} receivable(s) based on historical paid invoices.",
    delayDisabledNote:
      "Showing contractual due dates without historical customer payment-delay shifts.",
    bucketTableTitle: "Cash Flow by Horizon Bucket",
    itemsTableTitle: "Itemized Upcoming Cash Events",
    filterAll: "All ({{count}})",
    filterInflows: "Inflows ({{count}})",
    filterOutflows: "Outflows ({{count}})",
    colBucket: "Bucket",
    colInflows: "Inflows",
    colOutflows: "Outflows",
    colNetFlow: "Net Flow",
    colCount: "Items",
    colSource: "Source",
    colReference: "Reference",
    colCounterparty: "Counterparty",
    colDueDate: "Due Date",
    colExpectedDate: "Expected Date",
    colConfidence: "Confidence",
    colAmount: "Amount",
    delayBadge: "+{{days}}d delay",
    emptyItems: "No upcoming cash events match this filter.",
    downloadCsv: "Download CSV",
    copyCsv: "Copy CSV",
    copiedCsv: "Copied",
    copyFailed: "Copy failed",
    openTaxCalendar: "Tax Calendar",
  },
  errors: {
    unauthorized: {
      title: "Unauthorized",
      description: "Sign in to view the cash flow forecast.",
    },
    forbidden: {
      title: "Access Denied",
      description:
        "You do not have permission to view this company's cash forecast.",
    },
    validation: {
      title: "Invalid Parameters",
      description: "Provide a valid company, currency, and as-of date.",
    },
    notFound: {
      title: "Company Not Found",
      description: "The requested company could not be found.",
    },
    conflict: {
      title: "Conflict",
      description: "The cash forecast request could not be completed.",
    },
    server: {
      title: "Server Error",
      description: "Failed to compute the cash flow forecast.",
    },
    network: {
      title: "Network Error",
      description: "Could not reach the server to load the cash flow forecast.",
    },
    unknown: {
      title: "Unexpected Error",
      description:
        "An unexpected error occurred while building the cash flow forecast.",
    },
    unsavedChanges: {
      title: "Unsaved Changes",
      description: "There are unsaved changes on this form.",
    },
  },
  success: {
    title: "Cash Flow Forecast Loaded",
    description: "30 / 60 / 90-day cash flow forecast calculated successfully.",
  },
};
