import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    periodKind: {
      year: "साल",
      quarter: "तिमाही",
      month: "महीने",
    },
    direction: {
      improving: "सुधर रहा है",
      worsening: "बिगड़ रहा है",
      stable: "स्थिर",
      unknown: "इतिहास कम है",
    },
  },
  tags: {
    ratios: "फ़ाइनेंशियल रेशियो",
    reports: "रिपोर्ट",
  },
  ratios: {
    currentRatio: "करंट रेशियो",
    quickRatio: "क्विक रेशियो",
    cashRatio: "कैश रेशियो",
    grossMargin: "ग्रॉस मार्जिन",
    operatingMargin: "ऑपरेटिंग मार्जिन",
    netMargin: "नेट मार्जिन",
    roa: "एसेट्स पर रिटर्न (ROA)",
    roe: "इक्विटी पर रिटर्न (ROE)",
    debtRatio: "डेट रेशियो",
    equityRatio: "इक्विटी रेशियो",
    debtToEquity: "डेट-इक्विटी रेशियो",
    interestCoverage: "इंटरेस्ट कवरेज",
    assetTurnover: "एसेट टर्नओवर",
    dso: "पेमेंट मिलने में लगे दिन (DSO)",
    dpo: "सप्लायर को चुकाने में लगे दिन (DPO)",
    dio: "स्टॉक रहने के दिन (DIO)",
  },
  amounts: {
    revenue: "रेवेन्यू",
    netProfit: "शुद्ध लाभ",
    totalAssets: "कुल एसेट्स",
    totalEquity: "इक्विटी",
    cash: "कैश और बैंक",
  },
  history: {
    title: "रेशियो का इतिहास",
    titleShort: "रेशियो इतिहास",
    description:
      "आपके मुख्य फ़ाइनेंशियल रेशियो साल, तिमाही या महीने के हिसाब से एक साथ: पिछली अवधि से बदलाव, औसत और दिशा। सेव की गई अवधियाँ दिखाती हैं कि उस समय क्या रिपोर्ट हुआ था।",
    success: "रेशियो इतिहास लोड हो गया",
    show: "तुलना करें",
    saveSnapshot: "पूरी हो चुकी अवधियाँ सेव करें",
    toDate: "(अब तक)",
    savedValue: "सेव किया गया: {{value}}",
    empty: "इन अवधियों में कोई एंट्री नहीं",
    emptyMessage: "ज़्यादा अवधियाँ या लंबी अवधि का प्रकार चुनें।",
    formulaTitle: "फ़ॉर्मूला वर्ज़न {{version}}",
    disclaimer:
      "रेशियो सीधे पोस्ट किए गए लेजर से आते हैं, फ़ाइनेंशियल एनालिसिस वाले फ़ॉर्मूलों से ही। ये मैनेजमेंट के आँकड़े हैं, ऑडिट किया हुआ स्टेटमेंट नहीं।",
    errors: {
      mixedCurrencies:
        "खातों में कंपनी की करेंसी वाली रकम के बिना कई करेंसी मिली हुई हैं, इसलिए रेशियो की तुलना नहीं हो सकती।",
    },
  },
  snapshot: {
    title: "रेशियो सेव करें",
    titleShort: "सेव करें",
    description:
      "हर पूरी हो चुकी अवधि के रेशियो इस्तेमाल हुए फ़ॉर्मूला वर्ज़न के साथ लॉक कर देता है। बाद में उन अवधियों में हुई एंट्री फ़र्क के रूप में दिखेंगी।",
    success: "रेशियो सेव हो गए",
    submit: "सेव करें",
    result: "सेव हुए: {{saved}}। पहले से सेव थे: {{kept}}।",
    errors: {
      nothingComplete: "अभी तक एंट्री वाली कोई पूरी अवधि सेव करने के लिए नहीं है।",
    },
  },
  fields: {
    companyId: "कंपनी",
    periodKind: "किस आधार पर तुलना",
    periods: "अवधियाँ",
    periodsHint: "कितनी अवधियाँ दिखानी हैं, मौजूदा अवधि मिलाकर (2 से 12)।",
    currency: "करेंसी",
    formulaVersion: "फ़ॉर्मूला वर्ज़न",
    columns: "अवधियाँ",
    ratios: "रेशियो",
    amounts: "मूल आँकड़े",
    ratio: "रेशियो",
    amount: "आँकड़ा",
    change: "पिछली अवधि से बदलाव",
    average: "औसत",
    trend: "दिशा",
    overwrite: "सेव की गई वैल्यू बदलें",
    overwriteHint: "पहले सेव किए गए आँकड़ों की जगह मौजूदा आँकड़े सेव करता है।",
    saved: "सेव हुए",
    kept: "रखे गए",
  },
  errors: {
    validation: {
      title: "अपना इनपुट जाँचें",
      description: "कुछ फ़ील्ड खाली हैं या गलत हैं।",
    },
    network: {
      title: "नेटवर्क एरर",
      description: "सर्वर से संपर्क नहीं हो सका। फिर से कोशिश करें।",
    },
    unauthorized: {
      title: "साइन इन ज़रूरी है",
      description: "आगे बढ़ने के लिए साइन इन करें।",
    },
    forbidden: {
      title: "एक्सेस नहीं है",
      description:
        "रेशियो सेव करने के लिए इस कंपनी में अकाउंटेंट, एडमिन या मालिक के अधिकार चाहिए।",
    },
    notFound: {
      title: "नहीं मिला",
      description: "यह कंपनी मौजूद नहीं है।",
    },
    server: {
      title: "कुछ गड़बड़ हो गई",
      description: "रेशियो की गणना नहीं हो पाई। फिर से कोशिश करें।",
    },
    unknown: {
      title: "अनपेक्षित एरर",
      description: "कुछ अनपेक्षित हुआ। फिर से कोशिश करें।",
    },
    unsavedChanges: {
      title: "बदलाव सेव नहीं हुए",
      description: "आपके कुछ बदलाव अभी सेव नहीं हुए हैं।",
    },
    conflict: {
      title: "अभी संभव नहीं",
      description: "डेटा बदल गया है। पेज रीलोड करें और फिर से कोशिश करें।",
    },
  },
};
