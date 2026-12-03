import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/hi";

import { translations as leadAnalyticsTranslations } from "@/leads/analytics/i18n/hi";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  ...leadAnalyticsTranslations,
  tags: {
    leads: "लीड्स",
    analytics: "एनालिटिक्स",
  },
  get: {
    title: "ग्राहक कहाँ से आते हैं",
    titleShort: "ग्राहकों के स्रोत",
    description:
      "देखें कि लोगों ने आपको कैसे ढूँढा और किन स्रोतों से नए भुगतान करने वाले ग्राहक आए।",
    response: {
      window: "अवधि",
      kpis: "मुख्य आँकड़े",
      trend: "ट्रेंड",
      breakdown: "ब्रेकडाउन",
      agents: "एजेंट",
      browserLanguagesLast30Days: "ब्राउज़र भाषाएँ (पिछले 30 दिन)",
      coverage: "ट्रैकिंग कवरेज",
    },
    errors: {
      unauthorized: {
        title: "अनधिकृत",
        description: "एडमिन के रूप में लॉग इन करें।",
      },
      validation: {
        title: "फ़िल्टर गलत हैं",
        description: "अवधि और फ़िल्टर के मान जाँचें।",
      },
      server: {
        title: "रिपोर्ट लोड नहीं हो सकी",
        description: "ग्राहकों के स्रोतों की रिपोर्ट दोबारा लोड करें।",
      },
      unknown: {
        title: "अज्ञात एरर",
        description: "कुछ गड़बड़ हुई।",
      },
      network: {
        title: "नेटवर्क एरर",
        description: "सर्वर तक नहीं पहुँच सके।",
      },
      forbidden: {
        title: "प्रतिबंधित",
        description: "सिर्फ़ एडमिन।",
      },
      notFound: {
        title: "नहीं मिला",
        description: "रिपोर्ट का कोई डेटा नहीं।",
      },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "अपने फ़िल्टर बदलाव लागू करें या छोड़ें।",
      },
      conflict: {
        title: "टकराव",
        description: "डेटा बदल गया। रीलोड करें।",
      },
    },
    success: {
      title: "रिपोर्ट तैयार",
      description: "अधिग्रहण रिपोर्ट लोड हुई।",
    },
  },
  widget: {
    firstPayments: "पहले भुगतान",
    retry: "फिर कोशिश करें",
    noActivity: "इन तारीखों में कोई गतिविधि नहीं",
    clearFilters: "फ़िल्टर हटाएँ",
    showLast90Days: "पिछले 90 दिन दिखाएँ",

    revenue: "राजस्व",
    humanVisits: "इंसानी विज़िट",
    botVisits: "बॉट विज़िट",
    botVisitsHint: "{{count}} बॉट विज़िट",
    unknownLeadsHint: "{{count}} और बिना user agent (अज्ञात)",
    botsTitle: "बॉट लीड",
    botsSubtitle: "क्रॉलर, प्रिव्यू और स्क्रिप्ट। लीड देखने के लिए बार पर क्लिक करें।",
    loading: "अधिग्रहण रिपोर्ट लोड हो रही है...",
    pageSubtitle:
      "तालिका बताती है कि चुनी हुई तारीखों में पहली बार भुगतान करने वाले ग्राहक कहाँ से आए।",
    coverage:
      "विज़िट {{date}} से ट्रैक होती हैं। पुराने लीड गिने जाते हैं, पर बिना विज़िट के।",
    botShareHint: "नए लीड का {{percent}}",
    leadsTitle: "इंसानी लीड",
    leadsSubtitle: "नए इंसानी लीड। लीड देखने के लिए बार पर क्लिक करें।",
    visitsTitle: "ट्रैक की गई विज़िट",
    visitsSubtitle: "ट्रैक की गई आमद। इंसान बनाम बॉट के रूप में वर्गीकृत लीड।",
    conversionsTitle: "साइन अप और भुगतान करने वाले",
    conversionsSubtitle: "हर स्टेप के होने के दिन के हिसाब से।",
    breakdownTitle: "ग्राहकों के स्रोत और पहले भुगतान",
    breakdownSubtitle: "स्रोत संभावित ग्राहकों की संख्या के क्रम में हैं। पहले भुगतान में वे ग्राहक गिने जाते हैं जिन्होंने इस अवधि में पहली बार भुगतान किया।",
    agentsTitle: "कौन आता है",
    agentsSubtitle: "user agent से एजेंट परिवार।",
    browserLanguagesTitle: "ब्राउज़र भाषाएँ (पिछले 30 दिन)",
    browserLanguagesSubtitle: "गैर-बॉट लीड की मुख्य ब्राउज़र भाषा, URL लोकेल से अलग।",
    filtersTitle: "सेगमेंट",
    filtersSubtitle: "इस पेज का हर आँकड़ा सीमित करें।",
    apply: "लागू करें",
    empty: "इस अवधि में कोई लीड नहीं।",
    emptyHint: "दूसरी तारीखें चुनें या कोई फ़िल्टर हटाएँ।",
  },
};
