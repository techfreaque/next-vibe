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
    breakdownSubtitle:
      "स्रोत संभावित ग्राहकों की संख्या के क्रम में हैं। पहले भुगतान में वे ग्राहक गिने जाते हैं जिन्होंने इस अवधि में पहली बार भुगतान किया।",
    agentsTitle: "कौन आता है",
    agentsSubtitle: "user agent से एजेंट परिवार।",
    browserLanguagesTitle: "ब्राउज़र भाषाएँ (पिछले 30 दिन)",
    browserLanguagesSubtitle: "गैर-बॉट लीड की मुख्य ब्राउज़र भाषा, URL लोकेल से अलग।",
    filtersTitle: "सेगमेंट",
    filtersSubtitle: "इस पेज का हर आँकड़ा सीमित करें।",
    apply: "लागू करें",
    empty: "इस अवधि में कोई लीड नहीं।",
    emptyHint: "दूसरी तारीखें चुनें या कोई फ़िल्टर हटाएँ।",
    visitorToSignup: "विज़िटर से साइनअप",
    automatedSignups: "ऑटोमेटेड साइनअप",
    automatedSignupsHint:
      "साइनअप में शामिल। एक ही पुराने ब्राउज़र से एक घंटे में कई अकाउंट, पेज पर कोई गतिविधि नहीं",
    bridgeWithoutAutomated: "इस तुलना में ऑटोमेटेड साइनअप शामिल नहीं हैं।",
    visitorToSignupHint:
      "ऑटोमेटेड साइनअप छोड़कर बाकी साइनअप, मानव विज़िट से विभाजित",
    visitorToSignupNoVisits: "इस अवधि में कोई विज़िट दर्ज नहीं हुई",
    botsExcludedChip: "{{count}} बॉट विज़िट बाहर रखे गए",
    coverageUnknownChip:
      "{{percent}} अज्ञात स्रोत ({{total}} में से {{unknown}} साइनअप)",
    coverageFullChip: "100% स्रोत ज्ञात",
    coverageNoSignupsChip: "इस अवधि में अभी कोई साइनअप नहीं",
    completeDaysCaption: "{{days}} पूर्ण दिन, सप्ताह के दिन के अनुसार",
    todayPaceLabel: "आज अब तक ({{day}} को {{time}} UTC तक)",
    todayPaceHeadline: "{{signups}} साइनअप, {{payers}} पहले भुगतानकर्ता",
    todayPaceDetail:
      "कल इसी समय तक: {{signups}} साइनअप, {{payers}} पहले भुगतानकर्ता",
    todayPaceOpen: "आज देखें",
    answerZero:
      "इस अवधि में कोई साइनअप या पहला भुगतान नहीं हुआ (पिछली अवधि में भी 0 था)।",
    answerZeroNoPrior: "इस अवधि में कोई साइनअप या पहला भुगतान नहीं हुआ।",
    answerFromZero:
      "इस अवधि में {{signups}} साइनअप (0 से ऊपर) और {{payers}} पहले भुगतानकर्ता हुए।",
    answerUp:
      "{{signups}} साइनअप ({{prior}} से {{change}} अधिक) और {{payers}} पहले भुगतानकर्ता (पिछले {{priorPayers}} के मुकाबले)।",
    answerDown:
      "{{signups}} साइनअप ({{prior}} से {{change}} कम) और {{payers}} पहले भुगतानकर्ता (पिछले {{priorPayers}} के मुकाबले)।",
    answerSteady:
      "{{signups}} साइनअप ({{prior}} के समान) और {{payers}} पहले भुगतानकर्ता (पिछले {{priorPayers}} के मुकाबले)।",
    answerCurrent:
      "इस अवधि में {{signups}} साइनअप और {{payers}} पहले भुगतानकर्ता हुए।",
    whyTitle: "यह क्यों बदला",
    whySubtitle:
      "साइनअप में बदलाव का ट्रैफ़िक बनाम रूपांतरण दर में सटीक विभाजन और स्रोत योगदान।",
    bridgeTitle: "ट्रैफ़िक बनाम रूपांतरण ब्रिज",
    bridgePrior: "पिछली अवधि",
    bridgeTraffic: "ट्रैफ़िक मात्रा प्रभाव",
    bridgeTrafficDetail: "पिछली दर {{rate}} पर {{visitDelta}} विज़िट",
    bridgeConversion: "रूपांतरण दर प्रभाव",
    bridgeConversionDetail: "{{visits}} विज़िट पर दर {{rate}} हुई",
    bridgeCurrent: "वर्तमान अवधि",
    bridgeFormula: "{{prior}} {{traffic}} {{conversion}} = {{current}} साइनअप",
    bridgeUnavailableCoverage:
      "विज़िट ट्रैकिंग {{date}} से शुरू हुई, इसलिए दोनों अवधियाँ कवर होने पर ही ब्रिज उपलब्ध होगा।",
    bridgeUnavailableZero:
      "कम से कम एक अवधि में मानव विज़िट 0 हैं, इसलिए विभाजन की गणना नहीं हो सकती।",
    bridgeUnavailableNoPrior: "ब्रिज की गणना के लिए पिछली तुलना वाली अवधि चुनें।",
    contributionTitle: "स्रोत योगदान",
    contributionSubtitle: "प्रभाव के क्रम में स्रोत के अनुसार साइनअप परिवर्तन",
    contributionEmpty: "इस अवधि में स्रोत के अनुसार कोई बदलाव नहीं।",
    contributionRate: "{{rate}} दर",
    signalsTitle: "क्या करें",
    signalsSubtitle: "{{checked}} में से {{matched}} नियम सक्रिय",
    signalsEmptyTitle: "कोई कार्रवाई संकेत सक्रिय नहीं ({{checked}} नियम जाँचे गए)",
    signalsEmptyDetail:
      "नियम 30+ साइनअप और 0 भुगतान वाले क्रिएटर/कैंपेन स्रोत, 50%+ बढ़त (30+ साइनअप), 10%+ गिरावट (20+ साइनअप), 70% से कम स्रोत कवरेज और 10+ साइनअप वाले नए स्रोत जाँचते हैं।",
    signalCreatorTitle: "{{source}}: {{signups}} साइनअप, 0 पहले भुगतानकर्ता",
    signalCreatorDetail:
      "{{visits}} मानव विज़िट और {{signups}} साइनअप, अभी तक कोई पहला भुगतान नहीं।",
    signalCreatorRule:
      "नियम: 30+ साइनअप और 0 भुगतानकर्ता वाला क्रिएटर या कैंपेन स्रोत",
    signalSurgeTitle: "{{source}} में {{percent}} की बढ़त",
    signalSurgeDetail:
      "{{signups}} साइनअप बनाम पहले {{prior}} ({{payers}} पहले भुगतानकर्ता)।",
    signalSurgeRule: "नियम: 30+ साइनअप के साथ स्रोत 50%+ ऊपर",
    signalDropTitle: "{{source}} में {{percent}} की गिरावट",
    signalDropDetail:
      "{{signups}} साइनअप बनाम पहले {{prior}} ({{payers}} पहले भुगतानकर्ता)।",
    signalDropRule: "नियम: 20+ साइनअप के साथ स्रोत 10%+ नीचे",
    signalCoverageTitle: "{{percent}} साइनअप का कोई ज्ञात स्रोत नहीं",
    signalCoverageDetail:
      "{{total}} में से {{unknown}} साइनअप बिना किसी बाहरी स्रोत के आए।",
    signalCoverageRule: "नियम: ज्ञात स्रोत कवरेज 70% से कम",
    signalNewTitle: "नया स्रोत: {{source}} ({{signups}} साइनअप)",
    signalNewDetail:
      "{{signups}} साइनअप (पिछली अवधि में 0) और {{payers}} पहले भुगतानकर्ता।",
    signalNewRule: "नियम: 10+ साइनअप वाला नया स्रोत",
    signalOpenSignups: "{{count}} साइनअप देखें",
    signalOpenPayers: "{{count}} भुगतानकर्ता देखें",
    moreBreakdowns: "अन्य विभाजन",
    peakDayChip: "शिखर: {{date}} ({{count}})",
  },
};
