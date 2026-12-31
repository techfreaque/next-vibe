import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/en";

export const translations = {
  ...analyticsTranslations,
  category: "Referral",
  tags: {
    referral: "referral",
    admin: "admin",
    analytics: "analytics",
  },
  get: {
    title: "Referral Code Report",
    titleShort: "Code report",
    description:
      "One referral code end to end: who owns it, how clicks turn into leads, signups and paying users, the money it brought in, the commission it caused and the owner's payouts.",
    fields: {
      code: {
        label: "Referral code",
        description: "The code to report on (case does not matter)",
        placeholder: "Enter a referral code",
      },
    },
    response: {
      window: "Period",
      header: "Code",
      kpis: "Key numbers",
      funnel: "Funnel",
      trend: "Trend",
      balance: "Owner balance",
      earningsByLevel: "Commission by level",
      referredUsers: "Referred users",
      referredTotal: "Referred users in total",
      payouts: "Owner payouts",
    },
    widget: {
      owner: "Owner",
      ownerEmail: "Owner email",
      label: "Label",
      noLabel: "No label",
      bonus: "Signup bonus",
      bonusValue: "+{{credits}} credits with the first plan",
      noBonus: "None",
      status: "Status",
      active: "Active",
      inactive: "Inactive",
      created: "Created",
      uses: "Credited signups",
      editBonus: "Change bonus",
      reassign: "Reassign code",
      balance: {
        pending: "On hold (refund window)",
        available: "Available before queue",
        overCommitted:
          "Open requests exceed the confirmed balance. Do not approve all of them.",
        low: "Little is left after the open requests. Check them before you approve.",
        covered: "The balance covers the open requests.",
      },
      levels: {
        subtitle: "Caused by this code's users, this period",
        dimension: "Level",
        direct: "Direct (code owner)",
        upline: "Upline {{level}}",
        count: "Payments",
        total: "Earned",
        pending: "On hold",
        confirmed: "Confirmed",
        canceled: "Canceled",
      },
      users: {
        subtitle: "All time, biggest payers first. {{shown}} of {{total}}.",
        dimension: "User",
        payments: "Payments",
        revenue: "Revenue",
        commission: "Commission",
        signedUpAt: "Signed up",
      },
      payouts: {
        subtitle: "Every request of this partner",
        amount: "Amount",
        openAll: "Open in payouts",
        requestedAt: "Requested",
        processedAt: "Processed",
        paidIn: "Paid in",
      },
      pickCode: "Pick a code from the overview table, or type one above.",
      pickTitle: "No code selected",
      browseCodes: "Browse codes",
      subtitle:
        "Clicks, signups, revenue, commission and partner balance for one code.",
      loading: "Loading code report",
    },
  },
  errors: {
    validation: {
      title: "Invalid input",
      description: "Check the code and the period",
    },
    unauthorized: {
      title: "Not signed in",
      description: "Sign in as an admin to see referral analytics",
    },
    forbidden: {
      title: "Admins only",
      description: "Only admins can see referral analytics",
    },
    notFound: {
      title: "Code not found",
      description: "No referral code matches",
    },
    conflict: {
      title: "Conflict",
      description: "The data changed while loading, try again",
    },
    server: {
      title: "Server error",
      description: "Could not build the code report",
    },
    network: {
      title: "Network error",
      description: "Request did not reach the server",
    },
    unknown: {
      title: "Unknown error",
      description: "Something unexpected failed",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "Save or discard your changes first",
    },
    codeNotFound: "Referral code {{code}} does not exist",
  },
  success: {
    title: "Loaded",
    description: "Code report loaded",
  },
};
