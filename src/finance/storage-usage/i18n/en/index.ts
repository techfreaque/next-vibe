export const translations = {
  title: "Storage use and cost",
  titleShort: "Storage",
  description:
    "How much space your receipts, original documents and attachments take, how fast it grows and what it costs per month.",
  submit: "Show storage",
  success: "Storage calculated",
  noPrice: "Enter a price",
  noFiles: "No files stored yet.",
  duplicateNote:
    "{{count}} attachments are identical copies of another file ({{size}}). Remove them on their records to save space.",
  tags: {
    storage: "Storage",
    costs: "Costs",
  },
  enums: {
    store: {
      originals: "Original accounting documents",
      attachments: "Attachments",
      deletedAttachments: "Removed attachments (kept for the audit trail)",
    },
    quota: {
      noQuota: "No limit set",
      ok: "Within the limit",
      near: "Close to the limit",
      over: "Over the limit",
    },
  },
  fields: {
    currencyPlaceholder: "Company currency",
    moreOptions: "More options",
    companyId: "Company",
    pricePerGbMonth: "Price per GB and month",
    pricePerGbMonthHelp:
      "What your storage provider charges, including backups. Empty: sizes only, no cost.",
    priceCurrency: "Price currency",
    priceCurrencyHelp: "Empty: the company currency.",
    quotaMb: "Storage limit (MB)",
    quotaMbHelp:
      "Optional. Warns from 80 % and shows when the limit is reached.",
    reportCompanyName: "Company",
    totalBytes: "Stored in total",
    totalFiles: "Files",
    stores: "By kind",
    store: "Kind",
    files: "Files",
    size: "Size",
    duplicateBytes: "Duplicate copies",
    duplicateFiles: "Duplicate files",
    growth: "Growth by month",
    month: "Month",
    addedFiles: "New files",
    addedBytes: "Added",
    cumulativeBytes: "Total at month end",
    averageMonthlyGrowthBytes: "Average growth per month (last 6 months)",
    projectedBytes12Months: "Expected in 12 months",
    monthlyCost: "Cost per month now",
    projectedMonthlyCost12Months: "Cost per month in 12 months",
    usedPercent: "Limit used",
    quotaStatus: "Limit",
    monthsUntilFull: "Months until the limit is reached",
    largestFiles: "Largest files",
    filename: "File",
    storedAt: "Stored on",
  },
  errors: {
    validation: {
      title: "Check the input",
      description: "Some values are missing or invalid.",
    },
    network: {
      title: "Connection problem",
      description: "The request did not reach the server. Try again.",
    },
    unauthorized: {
      title: "Sign in required",
      description: "Sign in to see storage use.",
    },
    forbidden: {
      title: "No access",
      description: "Your role in this company does not allow this.",
    },
    notFound: {
      title: "Not found",
      description: "The company does not exist here.",
    },
    server: {
      title: "Server error",
      description: "The calculation failed. Try again later.",
    },
    unknown: {
      title: "Unexpected error",
      description: "Something went wrong. Try again.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "Save or discard your changes first.",
    },
    conflict: {
      title: "Conflict",
      description: "The data changed while reading. Try again.",
    },
  },
};
