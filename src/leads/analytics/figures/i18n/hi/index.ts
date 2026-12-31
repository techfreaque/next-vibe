import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/hi";

import { translations as funnelTranslations } from "@/leads/analytics/funnel/i18n/hi";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  tags: funnelTranslations.tags,
  get: {
    ...funnelTranslations.get,
    title: "लीड और साइनअप",
    titleShort: "लीड",
    description:
      "लीड और साइनअप कहाँ तक पहुँचते हैं, कौन से पेज खरीदार लाते हैं और किन नेटवर्क से एक साथ बहुत लीड आते हैं।",
  },
  figures: {
    acquisitionFirstChats: "चैट शुरू करने वाले विज़िटर",
    landingCoverage: "साइनअप जिनका पहला पेज पता है",
    funnelSignupStarted: "शुरू किए गए साइनअप",
    funnelSignupBounced: "साइनअप मेल जो नहीं पहुँचे",
    funnelSignupExpired: "समय-सीमा पार कर चुके साइनअप",
    leadFunnel: funnelTranslations.widget.funnelTitle,
    signupFunnel: funnelTranslations.widget.signupTitle,
    landingPages: "लैंडिंग पेज के हिसाब से साइनअप और खरीदार",
    flaggedClusters: "चिह्नित समूह",
    burstLeads: "एक साथ आए लीड",
    guestCredits: "गेस्ट ने खर्च किए फ़्री क्रेडिट",
    guestSpenders: "क्रेडिट खर्च करने वाले गेस्ट",
    burstNetworks: "नेटवर्क के हिसाब से एक साथ आए लीड",
  },
};
