import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/en";

import { translations as leadAnalyticsTranslations } from "@/leads/analytics/i18n/en";

export const translations = {
  figureNames: {
    platformAttention: "Platform: what needs attention",
    attention: "Business figures that need attention",
  },
  ...analyticsTranslations,
  ...leadAnalyticsTranslations,
  platformSummary: {
    reviewPayouts: "Review payout requests",
    creditsPurchased: "Credits purchased in 30 days",
    creditsUsed: "Credits used in 30 days",
    creditsUnused: "Unused paid credits",
    activeSubscriptions: "Active subscriptions",
    renewalsSoon: "Renewing in 7 days",
    pastDueSubscriptions: "Past-due subscriptions",
    pendingPayouts: "Pending payout requests",
    pendingPayoutValue: "Pending payouts",
    messagesSent: "Emails sent",
    messagesBounced: "Emails bounced",
    messagesFailed: "Emails failed",
    activeCompanies: "Active companies",
    inactiveCompanies: "Inactive companies",
    totalConnections: "Connections",
    grossReceipts: "Gross receipts",
    refunds: "Refunds",
    netReceipts: "Receipts after refunds",

    valuationBasis:
      "Margin uses credits at list price minus provider cost. Only usage with a recorded cost is included.",
    valuationCost: "Estimated AI cost",
    valuationMargin: "Estimated AI usage margin",
    newAccount: "Account registered",
    receivedPayment: "Payment received",
    completedTask: "Scheduled task completed",
    operations: "Operations",
    emptyActivity: "No activity in this period.",
    period: "Last 30 days compared with the previous 30 days",
    retry: "Try again",
    title: "Platform overview",
    description:
      "Review acquisition, revenue and service health over the last 30 days.",
    unavailable: "Unavailable",
    recent: "Recent activity",
    recentPayments: "Recent payments",
    emptyPayments: "No payments in the last 30 days.",
  },
  category: "Analytics",
  tags: {
    analytics: "Analytics",
    overview: "Overview",
  },
  get: {
    title: "Business overview",
    titleShort: "Overview",
    description:
      "Traffic, leads, signups, payers, revenue, AI cost and alerts for a period, compared with the previous period. Every number opens the report behind it.",
    response: { window: "Period" },
    widget: {
      today: "Today (UTC)",
      topCustomers: "Top customers",
      kpi: {
        toolOutOfCreditsRefusals: "Tool calls refused for insufficient credits",
        visits: "Human visits",
        humanLeads: "New leads",
        botLeadsHint: "{{count}} bot leads excluded",
        botVisitsHint: "{{count}} bot visits excluded",
        excludedLeadsHint:
          "{{bots}} bot and {{unknown}} unknown leads excluded",
        excludedVisitsHint:
          "{{bots}} bot and {{unknown}} unknown visits excluded",
        creditSpendHintNoPrevCost:
          "Provider cost {{cost}} (not recorded in the previous period). {{guests}} by guests.",
        creditSpendHintNoCost:
          "No provider costs recorded for this period. Guests used {{guests}}.",
        creditSpendHintNoCompare:
          "Provider cost {{cost}}. {{guests}} by guests.",
        payersHint: "Distinct payers in period",
        signups: "Signups",
        signupRateHint: "{{rate}} of new leads",
        payers: "Customers who paid",
        revenue: "Gross collections",
        revenueHint: "Payments received before refunds, in approximate USD",
        creditSpend: "AI usage (credits consumed)",
        creditSpendHint:
          "Provider cost {{cost}} (vs {{previous}}). {{guests}} by guests.",
        margin: "AI usage margin",
        marginHint:
          "Provider cost {{cost}}. Billed minus cost where cost is known.",
        marginRateHint:
          "{{margin}} on {{base}} with cost data ({{coverage}} of usage).",
        botShare: "Bot share of leads",
        botShareHint: "{{count}} bot leads, top source in Needs attention",
        botShareTopHint: "{{count}} bot leads. Top burst {{prefix}}.",
      },
      trafficChart: "Human leads and signups",
      trafficChartHint: "Bots excluded",
      moneyChart: "Gross collections over time",
      moneyChartHint: "Payments received per period, before refunds.",
      series: {
        leads: "New leads",
        signups: "Signups",
        revenueUsd: "Revenue",
      },
      sources: "Where leads come from (first touch)",
      sourcesDimension: "Channel",
      sourcesHint:
        "Activity in this period by each person's first-touch channel",
      referralsHint:
        "Clicks, signups and payments credited to the code in this period",
      revenueShare: "Revenue share",
      footerSources:
        "Revenue in these rows: {{rows}} of {{total}} collected in the period",
      footerReferrals:
        "Credited to codes (commission basis): {{rows}} of {{total}} collected in the period",
      referrals: "Top referral codes",
      referralsDimension: "Code",
      columns: {
        leads: "Leads",
        signups: "Signups",
        payers: "Payers",
        clicks: "Clicks",
        revenueUsd: "Revenue",
        clickToSignup: "Click to signup",
      },
      alerts: {
        title: "Needs attention",
        none: "Nothing needs attention in this period.",
        abuse:
          "{{count}} IP ranges with lead bursts, top {{prefix}} ({{leads}} leads)",
        payouts: "{{count}} payout requests waiting ({{amount}})",
        tasks: "{{count}} scheduled tasks failing",
        connections: "{{count}} remote connections unhealthy",
        failedPayments: "Failed payments in the last 30 days: {{count}}",
        disputes: "Open payment disputes: {{count}}",
        costCoverage:
          "Provider cost known for only {{coverage}} of AI usage, margin is partial",
        unattributed: "{{share}} of revenue has no known source ({{amount}})",
        errors:
          "{{count}} unresolved errors, {{occurrences}} occurrences in period",
        errorsSince:
          "{{count}} unresolved errors, {{occurrences}} occurrences since {{date}} (daily counts start then)",
      },
      open: {
        acquisition: "Acquisition report",
        funnel: "Funnel",
        referrals: "Referral overview",
        revenue: "Revenue report",
      },
      loading: "Loading overview",
    },
    errors: {
      unauthorized: {
        title: "Not signed in",
        description: "Sign in as an admin to see the business overview.",
      },
      validation: {
        title: "Invalid period",
        description: "Check the period and dates.",
      },
      server: {
        title: "Overview failed",
        description: "The overview could not be computed. Try again.",
      },
      unknown: {
        title: "Unexpected error",
        description: "Something went wrong while loading the overview.",
      },
      network: {
        title: "Network error",
        description: "The server could not be reached.",
      },
      forbidden: {
        title: "Admins only",
        description: "Only admins can see the business overview.",
      },
      notFound: {
        title: "Not found",
        description: "The overview is not available.",
      },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "Save or discard your changes first.",
      },
      conflict: {
        title: "Conflict",
        description: "The data changed while loading. Try again.",
      },
    },
    success: {
      title: "Overview loaded",
      description: "Business overview for the selected period.",
    },
  },
};
