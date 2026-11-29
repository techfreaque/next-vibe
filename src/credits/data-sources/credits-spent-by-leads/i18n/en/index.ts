export const translations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    titleShort: "Lead Wallets (Legacy)",
    title: "Lead-Wallet Spend (Legacy)",
    description:
      "Legacy. Sums usage debits booked on lead wallets, which hold free credits for guests, signed-in accounts, and admins alike (not guests only, and not paid credits). Use Credits Spent by Source (credits-spent-by-source) instead, or Free-Tier Spend for the daily cap axis.",
    fields: {
      resolution: { label: "Resolution", description: "Computation timeframe" },
      range: { label: "Range", description: "Time range to query" },
      lookback: {
        label: "Lookback",
        description: "Extra bars before range start",
      },
      result: {
        label: "Lead-Wallet Spend (Legacy)",
        description: "Output time series",
      },
      meta: { label: "Meta", description: "Node execution metadata" },
    },
    success: {
      title: "Lead-wallet spend computed",
      description: "Lead-wallet spend series returned",
    },
    errors: {
      unauthorized: {
        title: "Unauthorized",
        description: "Authentication required",
      },
      forbidden: { title: "Forbidden", description: "Admin access required" },
      server: { title: "Server error", description: "Query failed" },
      unknown: {
        title: "Unknown error",
        description: "An unexpected error occurred",
      },
      validation: {
        title: "Validation failed",
        description: "Invalid request parameters",
      },
      notFound: { title: "Not found", description: "Not found" },
      conflict: { title: "Conflict", description: "Conflict" },
      network: {
        title: "Network error",
        description: "Network request failed",
      },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "Save changes first",
      },
    },
  },
};
