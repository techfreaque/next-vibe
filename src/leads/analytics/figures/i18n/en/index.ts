import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/en";

import { translations as funnelTranslations } from "@/leads/analytics/funnel/i18n/en";

export const translations = {
  ...analyticsTranslations,
  tags: funnelTranslations.tags,
  get: {
    ...funnelTranslations.get,
    title: "Leads and signups",
    titleShort: "Leads",
    description:
      "How far leads and signups get, which pages bring buyers, and which networks arrive in bursts.",
  },
  figures: {
    leadFunnel: funnelTranslations.widget.funnelTitle,
    signupFunnel: funnelTranslations.widget.signupTitle,
    landingPages: "Signups and buyers by landing page",
    flaggedClusters: "Flagged groups",
    burstLeads: "Leads in bursts",
    guestCredits: "Free credits spent by guests",
    guestSpenders: "Guests who spent credits",
    burstNetworks: "Bursts by network",
  },
};
