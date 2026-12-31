import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    assets: "स्थायी परिसंपत्तियाँ",
    taxPlan: "कर मूल्यह्रास",
  },
  method: {
    STRAIGHT_LINE: "सीधी रेखा",
    ACCELERATED: "त्वरित (SK §28)",
  },
  group: {
    GROUP_0: "समूह 0 (2 वर्ष)",
    GROUP_1: "समूह 1 (4 वर्ष)",
    GROUP_2: "समूह 2 (6 वर्ष)",
    GROUP_3: "समूह 3 (8 वर्ष)",
    GROUP_4: "समूह 4 (12 वर्ष)",
    GROUP_5: "समूह 5 (20 वर्ष)",
    GROUP_6: "समूह 6 (40 वर्ष)",
    CUSTOM: "कस्टम उपयोगी जीवन",
  },
  country: {
    SK: "स्लोवाकिया (अधिनियम 595/2003)",
    DE: "जर्मनी (EStG / AfA)",
    AT: "ऑस्ट्रिया (EStG)",
    XX: "सामान्य सीधी रेखा",
  },
  bookSource: {
    POSTED: "पोस्ट किया गया जीएल मूल्यह्रास",
    BOOK_PLAN: "पुस्तक मूल्यह्रास योजना",
    NONE: "कोई पुस्तक मूल्यह्रास नहीं",
  },
  adjustment: {
    ADD_BACK: "कर-आधार वृद्धि",
    DEDUCTION: "कर-आधार कटौती",
    NEUTRAL: "कोई अंतर नहीं",
  },
  status: {
    DRAFT_NEEDS_ACCOUNTANT_REVIEW: "ड्राफ्ट - अकाउंटेंट की मंजूरी आवश्यक",
    ACTIVE: "सक्रिय",
    INTERRUPTED: "निलंबित",
    UNCONFIGURED: "कॉन्फ़िगर नहीं किया गया",
  },
  fields: {
    companyId: "कंपनी",
    assetId: "स्थायी परिसंपत्ति",
    fiscalYear: "वित्तीय वर्ष",
    countryProfile: "देश प्रोफ़ाइल",
    taxGroup: "कर मूल्यह्रास समूह",
    usefulLifeYears: "उपयोगी जीवन (वर्ष)",
    taxMethod: "कर मूल्यह्रास विधि",
    taxCostBasisCents: "कर लागत आधार (सेंट्स)",
    taxStartYear: "प्रारंभ वर्ष",
    taxStartMonth: "प्रारंभ माह (1–12)",
    interruptedYears: "निलंबित वर्ष",
    notes: "टिप्पणियाँ",
    verificationStatus: "सत्यापन स्थिति",
    disclaimer: "वैधानिक अस्वीकरण",
    reconciliationSummary: "मिलान सारांश",
    assets: "परिसंपत्तियाँ",
    schedule: "कर अनुसूची",
    taxCostBasis: "कर लागत आधार",
  },
  placeholders: {
    interruptedYears: "अल्पविराम से अलग वर्ष (उदा. 2027, 2028)",
    notes: "वर्गीकरण साक्ष्य या समीक्षा टिप्पणी",
  },
  list: {
    title: "कर मूल्यह्रास और पुस्तक-बनाम-कर मिलान",
    titleShort: "कर मूल्यह्रास",
    description:
      "देश-प्रोफ़ाइल कर मूल्यह्रास अनुसूची, वैधानिक निलंबन और वार्षिक पुस्तक-बनाम-कर मिलान।",
    success: "कर मूल्यह्रास अनुसूचियाँ लोड हुईं",
    back: "वापस",
    configureAction: "कर प्रोफ़ाइल कॉन्फ़िगर करें",
    lifecycleAction: "जीवनचक्र जीएल प्रविष्टियाँ",
    disclaimerTitle: "अकाउंटेंट की स्वीकृति आवश्यक",
    reconciliationTitle: "वार्षिक पुस्तक-बनाम-कर मिलान",
    scheduleTitle: "वर्ष-दर-वर्ष कर अनुसूची",
    selectAssetPrompt: "वर्ष-दर-वर्ष कर अनुसूची देखने के लिए एक परिसंपत्ति पंक्ति चुनें।",
    emptyTitle: "इस कंपनी में कोई स्थायी परिसंपत्ति नहीं",
    emptyDescription:
      "पहले स्थायी परिसंपत्तियाँ बनाएँ, फिर उनके कर प्रोफ़ाइल कॉन्फ़िगर करें।",
    noProfileYet: "इस परिसंपत्ति के लिए अभी कर प्रोफ़ाइल कॉन्फ़िगर नहीं है।",
    metrics: {
      totalBook: "वार्षिक पुस्तक मूल्यह्रास",
      totalTax: "वार्षिक कर मूल्यह्रास",
      netDelta: "पुस्तक − कर अंतर",
      configured: "कर योजना वाली परिसंपत्तियाँ",
      allAssets: "कुल परिसंपत्तियाँ: {{count}}",
    },
    columns: {
      asset: "परिसंपत्ति",
      profile: "समूह और विधि",
      bookCharge: "पुस्तक मूल्यह्रास",
      taxCharge: "कर मूल्यह्रास",
      delta: "अंतर पु − कर",
      adjustment: "कर-आधार प्रभाव",
      actions: "क्रियाएँ",
    },
    scheduleColumns: {
      year: "वर्ष",
      activeYear: "सक्रिय वर्ष",
      openingValue: "प्रारंभिक मूल्य",
      improvement: "तकनीकी सुधार",
      taxCharge: "कर प्रभार",
      accumulated: "संचित",
      closingValue: "अंतिम मूल्य",
      status: "स्थिति",
    },
  },
  configure: {
    title: "परिसंपत्ति कर मूल्यह्रास प्रोफ़ाइल कॉन्फ़िगर करें",
    titleShort: "कर प्रोफ़ाइल",
    description:
      "वैधानिक समूह, विधि, कर लागत आधार, प्रारंभ अवधि और वैकल्पिक निलंबित वर्ष सेट करें।",
    success: "कर प्रोफ़ाइल सहेजा गया",
    submitAction: "कर प्रोफ़ाइल सहेजें",
    viewListAction: "कर मिलान देखें",
    previewTitle: "नियतात्मक अनुसूची पूर्वावलोकन",
    savedTitle: "सहेजा गया कर प्रोफ़ाइल",
    interruptedYearsHelp:
      "कर मूल्यह्रास निलंबित करने के लिए अल्पविराम से अलग वर्ष (वर्ष 1 निलंबित नहीं हो सकता)।",
  },
  errors: {
    validation: {
      title: "अमान्य कर प्रोफ़ाइल",
      description:
        "देश प्रोफ़ाइल, समूह, विधि, प्रारंभ अवधि और निलंबित वर्षों की जाँच करें।",
    },
    unauthorized: {
      title: "साइन इन आवश्यक",
      description: "कर मूल्यह्रास अनुसूचियाँ देखने या कॉन्फ़िगर करने के लिए साइन इन करें।",
    },
    forbidden: {
      title: "पहुँच अस्वीकृत",
      description: "कर प्रोफ़ाइल कॉन्फ़िगर करने के लिए अकाउंटेंट भूमिका आवश्यक है।",
    },
    notFound: {
      title: "परिसंपत्ति नहीं मिली",
      description: "चयनित स्थायी परिसंपत्ति इस कंपनी में नहीं मिली।",
    },
    conflict: {
      title: "कॉन्फ़िगरेशन विवाद",
      description: "कर प्रोफ़ाइल अपडेट करने में असमर्थ।",
    },
    server: {
      title: "कर योजना त्रुटि",
      description: "कर मूल्यह्रास अनुसूची की गणना या सहेजना विफल रहा।",
    },
    network: {
      title: "नेटवर्क त्रुटि",
      description: "सर्वर से संपर्क नहीं हो सका। पुनः प्रयास करें।",
    },
    unknown: {
      title: "अप्रत्याशित त्रुटि",
      description: "एक अप्रत्याशित त्रुटि हुई।",
    },
    unsavedChanges: {
      title: "असहेजे गए परिवर्तन",
      description: "कर प्रोफ़ाइल में असहेजे गए परिवर्तन हैं।",
    },
    invalidCostBasis: "0 से बड़ी राशि दर्ज करें।",
    invalidStartYear: "प्रारंभ वर्ष 1900 और 2999 के बीच होना चाहिए।",
    invalidStartMonth: "प्रारंभ माह 1 और 12 के बीच होना चाहिए।",
    invalidUsefulLife: "उपयोगी जीवन 1 से 100 वर्षों के बीच पूर्णांक होना चाहिए।",
    statutoryLifeMismatch:
      "उपयोगी जीवन वैधानिक स्लोवाक मूल्यह्रास समूह अवधि से मेल खाना चाहिए।",
    acceleratedNotEligible:
      "त्वरित कर मूल्यह्रास केवल स्लोवाक वैधानिक समूह 2 और 3 के लिए अनुमत है (अधिनियम 595/2003 §28)।",
    interruptionYearOneForbidden:
      "सेवा में रखने के पहले वर्ष (वर्ष 1) में कर मूल्यह्रास निलंबित नहीं किया जा सकता।",
    interruptionBeforeStart:
      "निलंबित वर्ष कर मूल्यह्रास प्रारंभ वर्ष से पहले नहीं हो सकते।",
    invalidInterruptedYear: "निलंबित वर्ष वैध कैलेंडर वर्ष होने चाहिए।",
  },
};
