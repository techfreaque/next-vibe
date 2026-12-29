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
    breakdownSubtitle:
      "Sources are ranked by leads. First payments count customers who paid for the first time in this date range.",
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
    visitorToSignup: "Visitor to signup",
    automatedSignups: "Automated signups",
    automatedSignupsHint:
      "Included in Signups. Many accounts within an hour from one outdated browser, without a single page event",
    bridgeWithoutAutomated: "The bridge leaves out automated signups.",
    visitorToSignupHint:
      "Signups without automated ones, divided by human visits",
    visitorToSignupNoVisits: "No visits recorded in this period",
    botsExcludedChip: "{{count}} bot visits excluded",
    coverageUnknownChip:
      "{{percent}} unknown source ({{unknown}} of {{total}} signups)",
    coverageFullChip: "100% attributed",
    coverageNoSignupsChip: "No signups yet in this period",
    completeDaysCaption: "{{days}} complete days, weekday aligned",
    todayPaceLabel: "Today so far ({{day}} to {{time}} UTC)",
    todayPaceHeadline: "{{signups}} signups, {{payers}} first payers",
    todayPaceDetail:
      "Same hours yesterday: {{signups}} signups, {{payers}} first payers",
    todayPaceOpen: "View today",
    answerZero:
      "No signups or first payers in this period (prior period was also 0).",
    answerZeroNoPrior: "No signups or first payers in this period.",
    answerFromZero:
      "{{signups}} signups (up from 0) and {{payers}} first payers in this period.",
    answerUp:
      "{{signups}} signups (up {{change}} from {{prior}}) and {{payers}} first payers (vs {{priorPayers}}).",
    answerDown:
      "{{signups}} signups (down {{change}} from {{prior}}) and {{payers}} first payers (vs {{priorPayers}}).",
    answerSteady:
      "{{signups}} signups (unchanged from {{prior}}) and {{payers}} first payers (vs {{priorPayers}}).",
    answerCurrent:
      "{{signups}} signups and {{payers}} first payers in this period.",
    whyTitle: "Why it changed",
    whySubtitle:
      "Exact split of the signup change into traffic volume vs conversion rate, plus source contribution.",
    bridgeTitle: "Traffic vs conversion bridge",
    bridgePrior: "Prior period",
    bridgeTraffic: "Traffic volume effect",
    bridgeTrafficDetail: "{{visitDelta}} visits at {{rate}} prior rate",
    bridgeConversion: "Conversion rate effect",
    bridgeConversionDetail: "Rate moved to {{rate}} on {{visits}} visits",
    bridgeCurrent: "Current period",
    bridgeFormula: "{{prior}} {{traffic}} {{conversion}} = {{current}} signups",
    bridgeUnavailableCoverage:
      "Visit tracking starts on {{date}}, so the traffic-vs-conversion bridge is only available once both periods are covered.",
    bridgeUnavailableZero:
      "Human visits are 0 in at least one period, so a traffic-vs-conversion split cannot be computed.",
    bridgeUnavailableNoPrior:
      "Select a period with a prior comparison to compute the traffic-vs-conversion bridge.",
    contributionTitle: "Source contribution",
    contributionSubtitle: "Signup change by source, ranked by impact",
    contributionEmpty: "No source signup changes in this period.",
    contributionRate: "{{rate}} conv.",
    signalsTitle: "What to do",
    signalsSubtitle: "{{matched}} of {{checked}} rules matched",
    signalsEmptyTitle:
      "No action signals triggered ({{checked}} rules checked)",
    signalsEmptyDetail:
      "Rules watch for creator or campaign sources with 30+ signups and 0 payers, 50%+ surges (30+ signups), 10%+ drops (20+ signups), known-source coverage under 70%, and new sources with 10+ signups.",
    signalCreatorTitle: "{{source}}: {{signups}} signups, 0 first payers",
    signalCreatorDetail:
      "{{visits}} human visits and {{signups}} signups with no first payment yet.",
    signalCreatorRule:
      "Rule: Creator or campaign source with 30+ signups and 0 payers",
    signalSurgeTitle: "{{source}} rose {{percent}}",
    signalSurgeDetail:
      "{{signups}} signups vs {{prior}} prior ({{payers}} first payers).",
    signalSurgeRule: "Rule: Source up 50%+ with 30+ signups",
    signalDropTitle: "{{source}} fell {{percent}}",
    signalDropDetail:
      "{{signups}} signups vs {{prior}} prior ({{payers}} first payers).",
    signalDropRule: "Rule: Source down 10%+ with 20+ signups",
    signalCoverageTitle: "{{percent}} of signups have no known source",
    signalCoverageDetail:
      "{{unknown}} of {{total}} signups arrived without an attributed external source.",
    signalCoverageRule: "Rule: Known-source attribution coverage below 70%",
    signalNewTitle: "New source: {{source}} ({{signups}} signups)",
    signalNewDetail:
      "{{signups}} signups (0 in the prior period) and {{payers}} first payers.",
    signalNewRule: "Rule: New source with 10+ signups",
    signalOpenSignups: "View {{count}} signups",
    signalOpenPayers: "View {{count}} payers",
    moreBreakdowns: "More breakdowns",
    peakDayChip: "Peak: {{date}} ({{count}})",
  },
};
