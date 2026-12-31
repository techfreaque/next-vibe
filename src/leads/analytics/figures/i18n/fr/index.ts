import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/fr";

import { translations as funnelTranslations } from "@/leads/analytics/funnel/i18n/fr";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  tags: funnelTranslations.tags,
  get: {
    ...funnelTranslations.get,
    title: "Leads et inscriptions",
    titleShort: "Leads",
    description:
      "Jusqu'où vont les leads et les inscriptions, quelles pages amènent des acheteurs et quels réseaux arrivent en rafale.",
  },
  figures: {
    acquisitionFirstChats: "Visiteurs ayant lancé un chat",
    landingCoverage: "Inscriptions dont la page d'entrée est connue",
    funnelSignupStarted: "Inscriptions commencées",
    funnelSignupBounced: "Mails d'inscription non remis",
    funnelSignupExpired: "Inscriptions expirées",
    leadFunnel: funnelTranslations.widget.funnelTitle,
    signupFunnel: funnelTranslations.widget.signupTitle,
    landingPages: "Inscriptions et acheteurs par page d'arrivée",
    flaggedClusters: "Groupes signalés",
    burstLeads: "Leads en rafale",
    guestCredits: "Crédits gratuits dépensés par les invités",
    guestSpenders: "Invités ayant dépensé des crédits",
    burstNetworks: "Rafales par réseau",
  },
};
