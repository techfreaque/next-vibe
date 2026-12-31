import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/sk";

import { translations as funnelTranslations } from "@/leads/analytics/funnel/i18n/sk";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  tags: funnelTranslations.tags,
  get: {
    ...funnelTranslations.get,
    title: "Kontakty a registrácie",
    titleShort: "Kontakty",
    description:
      "Ako ďaleko sa dostanú kontakty a registrácie, ktoré stránky privádzajú kupujúcich a z ktorých sietí prichádzajú nárasty.",
  },
  figures: {
    acquisitionFirstChats: "Návštevníci, ktorí začali chat",
    landingCoverage: "Registrácie so známou vstupnou stránkou",
    funnelSignupStarted: "Začaté registrácie",
    funnelSignupBounced: "Nedoručené registračné maily",
    funnelSignupExpired: "Vypršané registrácie",
    leadFunnel: funnelTranslations.widget.funnelTitle,
    signupFunnel: funnelTranslations.widget.signupTitle,
    landingPages: "Registrácie a kupujúci podľa vstupnej stránky",
    flaggedClusters: "Označené skupiny",
    burstLeads: "Kontakty pri náhlych nárastoch",
    guestCredits: "Bezplatné kredity spotrebované hosťami",
    guestSpenders: "Hostia, ktorí spotrebovali kredity",
    burstNetworks: "Nárasty podľa siete",
  },
};
