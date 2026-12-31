import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/it";

import { translations as funnelTranslations } from "@/leads/analytics/funnel/i18n/it";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  tags: funnelTranslations.tags,
  get: {
    ...funnelTranslations.get,
    title: "Lead e iscrizioni",
    titleShort: "Lead",
    description:
      "Fin dove arrivano lead e iscrizioni, quali pagine portano acquirenti e quali reti arrivano a ondate.",
  },
  figures: {
    acquisitionFirstChats: "Visitatori che hanno iniziato una chat",
    landingCoverage: "Registrazioni con pagina d'ingresso nota",
    funnelSignupStarted: "Registrazioni iniziate",
    funnelSignupBounced: "Email di registrazione respinte",
    funnelSignupExpired: "Registrazioni scadute",
    leadFunnel: funnelTranslations.widget.funnelTitle,
    signupFunnel: funnelTranslations.widget.signupTitle,
    landingPages: "Iscrizioni e acquirenti per pagina di ingresso",
    flaggedClusters: "Gruppi segnalati",
    burstLeads: "Lead da ondate",
    guestCredits: "Crediti gratuiti spesi dagli ospiti",
    guestSpenders: "Ospiti che hanno speso crediti",
    burstNetworks: "Ondate per rete",
  },
};
