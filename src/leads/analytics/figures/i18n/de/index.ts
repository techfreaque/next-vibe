import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/de";

import { translations as funnelTranslations } from "@/leads/analytics/funnel/i18n/de";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  tags: funnelTranslations.tags,
  get: {
    ...funnelTranslations.get,
    title: "Leads und Registrierungen",
    titleShort: "Leads",
    description:
      "Wie weit Leads und Registrierungen kommen, welche Seiten Käufer bringen und aus welchen Netzen Wellen kommen.",
  },
  figures: {
    acquisitionFirstChats: "Besucher, die gechattet haben",
    landingCoverage: "Registrierungen mit bekannter Einstiegsseite",
    funnelSignupStarted: "Begonnene Registrierungen",
    funnelSignupBounced: "Unzustellbare Registrierungsmails",
    funnelSignupExpired: "Abgelaufene Registrierungen",
    leadFunnel: funnelTranslations.widget.funnelTitle,
    signupFunnel: funnelTranslations.widget.signupTitle,
    landingPages: "Registrierungen und Käufer nach Landingpage",
    flaggedClusters: "Auffällige Gruppen",
    burstLeads: "Leads aus Wellen",
    guestCredits: "Gratis-Credits, von Gästen verbraucht",
    guestSpenders: "Gäste, die Credits verbraucht haben",
    burstNetworks: "Wellen nach Netz",
  },
};
