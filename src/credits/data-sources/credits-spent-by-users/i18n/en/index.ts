export const translations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    titleShort: "User Wallets (Legacy)",
    title: "User-Wallet Pack Spend (Legacy)",
    description:
      "Legacy. Sums usage debits booked on user wallets: pack credits only (subscriptions, purchased packs, referral, and admin grants, including admin accounts), excluding signed-in users' free credits. Use Credits Spent by Source (credits-spent-by-source) instead.",
    fields: {
      resolution: { label: "Resolution", description: "Computation timeframe" },
      range: { label: "Range", description: "Time range to query" },
      lookback: {
        label: "Lookback",
        description: "Extra bars before range start",
      },
      result: {
        label: "User-Wallet Pack Spend (Legacy)",
        description: "Output time series",
      },
      meta: { label: "Meta", description: "Node execution metadata" },
    },
    success: {
      title: "User-wallet pack spend computed",
      description: "User-wallet pack spend series returned",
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
