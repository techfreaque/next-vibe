import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/pl";

import { translations as funnelTranslations } from "@/leads/analytics/funnel/i18n/pl";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  tags: funnelTranslations.tags,
  get: {
    ...funnelTranslations.get,
    title: "Leady i rejestracje",
    titleShort: "Leady",
    description:
      "Jak daleko docierają leady i rejestracje, które strony przynoszą kupujących i z jakich sieci przychodzą fale.",
  },
  figures: {
    acquisitionFirstChats: "Odwiedzający, którzy zaczęli czat",
    landingCoverage: "Rejestracje ze znaną stroną wejścia",
    funnelSignupStarted: "Rozpoczęte rejestracje",
    funnelSignupBounced: "Niedoręczone maile rejestracyjne",
    funnelSignupExpired: "Wygasłe rejestracje",
    leadFunnel: funnelTranslations.widget.funnelTitle,
    signupFunnel: funnelTranslations.widget.signupTitle,
    landingPages: "Rejestracje i kupujący według strony wejścia",
    flaggedClusters: "Oznaczone grupy",
    burstLeads: "Leady z fal",
    guestCredits: "Darmowe kredyty zużyte przez gości",
    guestSpenders: "Goście, którzy zużyli kredyty",
    burstNetworks: "Fale według sieci",
  },
};
