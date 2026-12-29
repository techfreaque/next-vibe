import { translations as creditsTranslations } from "@/credits/i18n/en";

export const translations = {
  history: {
    get: {
      direction: creditsTranslations.history.get.direction,
      usageKind: creditsTranslations.history.get.usageKind,
      source: creditsTranslations.history.get.source,
      packId: creditsTranslations.history.get.packId,
    },
  },
  enums: {
    historyDirection: creditsTranslations.enums.historyDirection,
    historyUsageKind: creditsTranslations.enums.historyUsageKind,
    historySource: creditsTranslations.enums.historySource,
  },
  category: "Credits",
  tags: {
    credits: "credits",
    export: "export",
  },
  get: {
    title: "Export credit history (CSV)",
    titleShort: "Export CSV",
    description:
      "Download your credit history as a CSV file: every charge, purchase, grant and refund with date, type, model or feature, amount and balance after. Opens in Excel, Google Sheets or any accounting tool. Optional day range and type filter. Up to 10,000 rows per file.",
    from: {
      label: "From",
      description: "First day to include, YYYY-MM-DD. Leave empty for all.",
    },
    to: {
      label: "To",
      description: "Last day to include, YYYY-MM-DD. Leave empty for today.",
    },
    timeZone: {
      label: "Time zone",
      description:
        "IANA time zone for the days and the times in the file, for example Europe/Vienna. UTC when left out.",
    },
    typeFilter: {
      label: "Type",
      description: "Only rows of this transaction type.",
    },
    targetUserId: {
      label: "Account ID (admin)",
    },
    targetLeadId: {
      label: "Lead ID (admin)",
    },
    response: {
      fileName: { content: "File name" },
      csv: { content: "CSV" },
      rowCount: { content: "Rows" },
      truncated: { content: "Cut at the row limit" },
    },
    csv: {
      date: "Date ({{zone}})",
      type: "Type",
      detail: "Model or feature",
      amount: "Amount (credits)",
      balanceAfter: "Balance after",
      messageId: "Message ID",
    },
    widget: {
      intro:
        "Every credit movement in one file. Ready for Excel, Google Sheets or your bookkeeping.",
      button: "Export CSV",
      exporting: "Exporting…",
      download: "Download CSV",
      rows: "{{count}} rows",
      truncated:
        "Cut at {{max}} rows. Pick a shorter day range to get the rest.",
      empty: "No credit movements in this range.",
      failed: "Export failed. Try again.",
      saved: "Saved {{fileName}} to your Downloads folder.",
    },
    errors: {
      validation: {
        title: "Invalid range",
        description: "Use days as YYYY-MM-DD, with From before To.",
      },
      network: {
        title: "Network error",
        description: "Could not reach the server.",
      },
      unauthorized: {
        title: "Sign in required",
        description: "Sign in to export your credit history.",
      },
      forbidden: {
        title: "Not allowed",
        description: "You cannot export this ledger.",
      },
      notFound: {
        title: "Not found",
        description: "No ledger found for this account.",
      },
      server: {
        title: "Export failed",
        description: "The credit history could not be exported.",
      },
      unknown: {
        title: "Unexpected error",
        description: "Something went wrong during the export.",
      },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "Save or discard your changes first.",
      },
      conflict: {
        title: "Conflict",
        description: "The export conflicted with another request.",
      },
      rangeInverted: "From ({{from}}) is after To ({{to}}).",
    },
    success: {
      title: "Export ready",
      description: "Your credit history CSV is ready.",
    },
  },
};
