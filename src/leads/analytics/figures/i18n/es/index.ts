import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/es";

import { translations as funnelTranslations } from "@/leads/analytics/funnel/i18n/es";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  tags: funnelTranslations.tags,
  get: {
    ...funnelTranslations.get,
    title: "Prospectos y registros",
    titleShort: "Prospectos",
    description:
      "Hasta dónde llegan los prospectos y registros, qué páginas traen compradores y qué redes llegan en oleadas.",
  },
  figures: {
    acquisitionFirstChats: "Visitantes que iniciaron un chat",
    landingCoverage: "Registros con página de entrada conocida",
    funnelSignupStarted: "Registros iniciados",
    funnelSignupBounced: "Correos de registro devueltos",
    funnelSignupExpired: "Registros caducados",
    leadFunnel: funnelTranslations.widget.funnelTitle,
    signupFunnel: funnelTranslations.widget.signupTitle,
    landingPages: "Registros y compradores por página de entrada",
    flaggedClusters: "Grupos señalados",
    burstLeads: "Prospectos en oleadas",
    guestCredits: "Créditos gratis gastados por invitados",
    guestSpenders: "Invitados que gastaron créditos",
    burstNetworks: "Oleadas por red",
  },
};
