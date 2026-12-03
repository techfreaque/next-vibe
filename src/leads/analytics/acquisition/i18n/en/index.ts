import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/en";

import { translations as leadAnalyticsTranslations } from "@/leads/analytics/i18n/en";

export const translations = {
  ...analyticsTranslations,
  ...leadAnalyticsTranslations,
  tags: {
    leads: "leads",
    analytics: "analytics",
  },
  get: {
    title: "Where customers come from",
    titleShort: "Customer sources",
    description:
      "See where visitors first found you and which sources brought new paying customers.",
    response: {
      window: "Period",
      kpis: "Key numbers",
      trend: "Trend",
      breakdown: "Breakdown",
      agents: "Agents",
      browserLanguagesLast30Days: "Browser languages (last 30 days)",
      coverage: "Tracking coverage",
    },
    errors: {
      unauthorized: { title: "Unauthorized", description: "Log in as admin." },
      validation: {
        title: "Invalid filters",
        description: "Check the period and filter values.",
      },
      server: {
        title: "The report couldn’t load",
        description: "Try loading customer sources again.",
      },
      unknown: { title: "Unknown error", description: "Something went wrong." },
      network: { title: "Network error", description: "Server not reachable." },
      forbidden: { title: "Forbidden", description: "Admins only." },
      notFound: { title: "Not found", description: "No report data." },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "Apply or discard your filter changes.",
      },
      conflict: { title: "Conflict", description: "Data changed. Reload." },
    },
    success: {
      title: "Report ready",
      description: "Acquisition report loaded.",
    },
  },
  widget: {
    firstPayments: "First payments",
    retry: "Try again",
    noActivity: "No activity in these dates",
    clearFilters: "Clear filters",
    showLast90Days: "Show last 90 days",

    revenue: "Revenue",
    humanVisits: "Human visits",
    botVisits: "Bot visits",
    botVisitsHint: "{{count}} bot visits",
    unknownLeadsHint: "{{count}} more without a user agent (unknown)",
    botsTitle: "Bot leads",
    botsSubtitle: "Crawlers, previews and scripts. Click a bar for its leads.",
    loading: "Loading acquisition report...",
    pageSubtitle:
      "Start with the sources table to see how many customers first paid in the selected dates.",
    coverage:
      "Visits are tracked since {{date}}. Older leads count, but without visits.",
    botShareHint: "{{percent}} of new leads",
    leadsTitle: "Human leads",
    leadsSubtitle: "New human leads. Click a bar for its leads.",
    visitsTitle: "Tracked visits",
    visitsSubtitle: "Tracked arrivals. Humans vs leads classified as bots.",
    conversionsTitle: "Signups and payers",
    conversionsSubtitle: "By the day each step happened.",
    breakdownTitle: "Customer sources and first payments",
    breakdownSubtitle: "Sources are ranked by leads. First payments count customers who paid for the first time in this date range.",
    agentsTitle: "Who shows up",
    agentsSubtitle: "Agent family from the user agent.",
    browserLanguagesTitle: "Browser languages (last 30 days)",
    browserLanguagesSubtitle:
      "Primary browser language of non-bot leads, independent of URL locale.",
    filtersTitle: "Segment",
    filtersSubtitle: "Narrow every number on this page.",
    apply: "Apply",
    empty: "No leads in this period.",
    emptyHint: "Try a different date range or remove a filter.",
  },
};
