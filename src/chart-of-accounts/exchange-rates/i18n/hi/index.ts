import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "अकाउंटिंग",
  tags: {
    ledger: "लेजर",
    fx: "fx",
    rates: "एक्सचेंज रेट",
  },
  fields: {
    companyId: "कंपनी",
    baseCurrency: "1 इकाई",
    quoteCurrency: "की कीमत इसमें",
    rate: "एक्सचेंज रेट",
    rateDate: "तारीख",
    source: "स्रोत",
    asOfDate: "इस तारीख का मूल्य",
    dryRun: "सिर्फ़ प्रीव्यू",
    postReversalNextDay: "अगले दिन अपने आप वापस करें",
    currency: "करेंसी",
    limit: "अधिकतम पंक्तियाँ",
  },
  list: {
    title: "एक्सचेंज रेट",
    titleShort: "विनिमय दरें",
    description:
      "दूसरी मुद्राओं को आपकी मुद्रा में बदलने की दरें। यूरोपीय केंद्रीय बैंक इन्हें हर कार्यदिवस जारी करता है।",
    syncEcbAction: "आज की दरें लाएँ",
    setManualAction: "दर दर्ज करें",
    revalueAction: "अवधि के अंत में बकाया का मूल्य निकालें",
    empty: "अभी कोई विनिमय दर नहीं",
    countLabel: "स्टोर किए रेट",
    latestDate: "आख़िरी रेट की तारीख़",
    sourceEcb: "केंद्रीय बैंक",
    sourceManual: "हाथ से दर्ज",
    success: "एक्सचेंज रेट लोड हुए",
  },
  set: {
    title: "विनिमय दर दर्ज करें",
    description:
      "उस दिन इस कंपनी के लिए आपकी दर यूरोपीय केंद्रीय बैंक की दर से पहले मानी जाती है।",
    action: "रेट सेव करें",
    success: "एक्सचेंज रेट सेव हुआ",
    reads: "1 {{base}} = {{rate}} {{quote}}",
  },
  sync: {
    title: "आज की विनिमय दरें लाएँ",
    description: "यूरोपीय केंद्रीय बैंक की ताज़ा यूरो दरें लाता है।",
    action: "दरें लाएँ",
    success: "विनिमय दरें आ गईं",
    upsertedCount: "रेट अपडेट हुए",
  },
  revaluation: {
    title: "दूसरी मुद्रा की बकाया रकम का मूल्य",
    description:
      "अवधि के अंत में दूसरी मुद्रा के बकाया बिल और बैंक शेष उस दिन की दर से आँके जाते हैं। लाभ या हानि बुक होती है।",
    action: "FX रीवैल्यूएशन चलाएँ",
    previewAction: "रीवैल्यूएशन का प्रीव्यू",
    postAction: "अंतर बुक करें",
    success: "FX रीवैल्यूएशन पूरा हुआ",
    noAdjustments: "दूसरी मुद्रा में कुछ बकाया नहीं है।",
    functionalCurrency: "आपकी मुद्रा",
    totalUnrealized: "दर से लाभ या हानि",
    journalEntryId: "रीवैल्यूएशन जर्नल एंट्री",
    reversalEntryId: "अगले दिन की रिवर्सल एंट्री",
    missingRates: "इनकी दर नहीं मिली",
    account: "अकाउंट",
    foreignBalance: "मूल बैलेंस",
    carryingFunctional: "बही में मूल्य",
    closingRate: "उस दिन की दर",
    revaluedFunctional: "नया मूल्य",
    unrealizedDelta: "अंतर",
    previewBanner: "अभी बुक नहीं हुआ",
    postedBanner: "अंतर बुक हो गया",
    parametersSection: "तारीख",
    openJournal: "जर्नल एंट्री खोलें",
  },
  errors: {
    validation: {
      title: "इनपुट गलत है",
      description: "करेंसी कोड, तारीख़ और एक्सचेंज रेट के मान जाँचें।",
    },
    unauthorized: {
      title: "साइन इन ज़रूरी है",
      description: "एक्सचेंज रेट और FX रीवैल्यूएशन देखने के लिए ऑथेंटिकेट करें।",
    },
    forbidden: {
      title: "एक्सेस नहीं मिला",
      description: "इस कार्रवाई के लिए अकाउंटेंट की अनुमति चाहिए।",
    },
    notFound: {
      title: "नहीं मिला",
      description: "माँगी गई कंपनी या एक्सचेंज रेट का डेटा नहीं मिला।",
    },
    conflict: {
      title: "टकराव",
      description: "खुली अकाउंटिंग अवधि या ज़रूरी FX अकाउंट ग़ायब हैं।",
    },
    network: {
      title: "नेटवर्क एरर",
      description: "ECB एक्सचेंज रेट फ़ीड तक नहीं पहुँच सके।",
    },
    server: {
      title: "सर्वर एरर",
      description: "FX डेटा प्रोसेस करते समय अप्रत्याशित एरर आई।",
    },
    unknown: {
      title: "अनजान एरर",
      description: "अप्रत्याशित एरर आई।",
    },
    unsavedChanges: {
      title: "बिना सेव किए बदलाव",
      description: "आपके बदलाव सेव नहीं हुए हैं।",
    },
  },
};
