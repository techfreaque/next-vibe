import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/pt";

import { translations as funnelTranslations } from "@/leads/analytics/funnel/i18n/pt";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  tags: funnelTranslations.tags,
  get: {
    ...funnelTranslations.get,
    title: "Leads e cadastros",
    titleShort: "Leads",
    description:
      "Até onde vão os leads e cadastros, quais páginas trazem compradores e quais redes chegam em picos.",
  },
  figures: {
    acquisitionFirstChats: "Visitantes que iniciaram um chat",
    landingCoverage: "Cadastros com página de entrada conhecida",
    funnelSignupStarted: "Cadastros iniciados",
    funnelSignupBounced: "E-mails de cadastro devolvidos",
    funnelSignupExpired: "Cadastros expirados",
    leadFunnel: funnelTranslations.widget.funnelTitle,
    signupFunnel: funnelTranslations.widget.signupTitle,
    landingPages: "Cadastros e compradores por página de entrada",
    flaggedClusters: "Grupos sinalizados",
    burstLeads: "Leads em picos",
    guestCredits: "Créditos grátis gastos por visitantes",
    guestSpenders: "Visitantes que gastaram créditos",
    burstNetworks: "Picos por rede",
  },
};
