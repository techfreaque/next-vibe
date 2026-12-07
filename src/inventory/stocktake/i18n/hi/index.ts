import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "inventory",
    stocktake: "stocktake",
    accounting: "accounting",
  },
  status: {
    DRAFT: "ड्राफ्ट",
    COUNTING: "गणना जारी",
    POSTED: "पोस्ट किया गया",
    CANCELLED: "रद्द",
  },
  list: {
    title: "स्टॉक गणना सत्र",
    titleShort: "स्टॉक गणना",
    description:
      "भौतिक इन्वेंटरी गणना सत्र, सिस्टम बनाम गिने गए अंतर और GL अंतर पोस्टिंग प्रबंधित करें।",
    success: "स्टॉक गणना सत्र लोड हो गए",
    empty: "इस कंपनी के लिए अभी तक कोई स्टॉक गणना सत्र दर्ज नहीं किया गया है।",
    pickCompany: "स्टॉक गणना सत्र देखने के लिए कोई कंपनी चुनें।",
    createAction: "नई स्टॉक गणना",
    postAction: "अंतर पोस्ट करें",
    openJournal: "जर्नल खोलें",
    allStatuses: "सभी स्थितियाँ",
    back: "वापस",
    totalLabel: "कुल सत्र",
    postedLabel: "पोस्ट किए गए सत्र",
    openLabel: "खुले सत्र",
  },
  create: {
    title: "स्टॉक गणना सत्र बनाएँ",
    titleShort: "नई स्टॉक गणना",
    description:
      "तिथि तक के लाइव स्टॉक स्तर कैप्चर करें, भौतिक गणना दर्ज करें और अंतर देखें।",
    success: "स्टॉक गणना सत्र बनाया गया",
    createdNotice:
      "{{lineCount}} पंक्ति(यों) और शुद्ध अंतर {{netVariance}} के साथ सत्र {{sessionNumber}} बनाया गया।",
    submitAction: "स्टॉक गणना बनाएँ",
    postNowAction: "स्टॉक और GL में अंतर पोस्ट करें",
    backToList: "सभी सत्र",
    sessionSection: "सत्र पैरामीटर",
    accountsSection: "GL अंतर खाते",
    linesSection: "गणना पंक्तियाँ",
    addLine: "गणना पंक्ति जोड़ें",
    removeLine: "हटाएँ",
  },
  post: {
    title: "स्टॉक गणना अंतर पोस्ट करें",
    titleShort: "गणना पोस्ट करें",
    description:
      "स्टॉक समायोजन मूवमेंट लिखें, लॉट परतें अपडेट करें और संतुलित GL अंतर जर्नल प्रविष्टि पोस्ट करें।",
    success: "स्टॉक गणना पोस्ट हो गई",
    postedNotice:
      "सत्र {{sessionNumber}} पोस्ट किया गया ({{adjustedLineCount}} समायोजन, शुद्ध अंतर {{netVariance}})।",
    replayNotice:
      "आइडेंपोटेंट रीप्ले: सत्र {{sessionNumber}} का मौजूदा पोस्ट परिणाम लौटाया गया।",
    submitAction: "स्टॉक गणना पोस्ट करें",
    sectionTitle: "पोस्टिंग पुष्टि",
    openJournal: "जर्नल प्रविष्टि देखें",
    backToList: "सभी सत्र",
  },
  fields: {
    id: "सत्र ID",
    sessionId: "स्टॉक गणना सत्र",
    companyId: "कंपनी",
    warehouseId: "वेयरहाउस",
    warehouseName: "वेयरहाउस",
    sessionNumber: "सत्र संख्या",
    asOfDate: "तिथि तक",
    currency: "मुद्रा",
    status: "स्थिति",
    inventoryAssetAccountId: "इन्वेंटरी संपत्ति खाता",
    varianceAccountId: "इन्वेंटरी अंतर खाता",
    varianceJournalEntryId: "अंतर जर्नल प्रविष्टि",
    varianceJournalEntryNumber: "जर्नल प्रविष्टि",
    notes: "नोट्स",
    idempotencyKey: "आइडेंपोटेंसी कुंजी",
    lines: "गणना पंक्तियाँ",
    productId: "उत्पाद",
    productName: "उत्पाद",
    binId: "बिन",
    lotId: "लागत लॉट",
    systemQty: "सिस्टम मात्रा",
    countedQty: "गिनी गई मात्रा",
    varianceQty: "अंतर मात्रा",
    unitCostCents: "इकाई लागत (सेंट्स)",
    varianceValueCents: "अंतर मूल्य (सेंट्स)",
    netVarianceValue: "शुद्ध अंतर",
    reason: "कारण",
    lineCount: "पंक्तियाँ",
    varianceLineCount: "अंतर पंक्तियाँ",
    adjustedLineCount: "समायोजित पंक्तियाँ",
    idempotentReplay: "आइडेंपोटेंट रीप्ले",
    postedAt: "पोस्ट समय",
    createdAt: "बनाने का समय",
    sessions: "सत्र",
    total: "कुल",
    actions: "क्रियाएँ",
  },
  placeholders: {
    asOfDate: "YYYY-MM-DD",
    notes: "साइकिल काउंट नोट्स या भौतिक ऑडिट दायरा",
    idempotencyKey: "डुप्लिकेट पोस्टिंग रोकने हेतु अद्वितीय कुंजी",
    reason: "जैसे क्षतिग्रस्त इकाई, कमी, अधिशेष",
  },
  errors: {
    unauthorized: {
      title: "साइन इन आवश्यक है",
      description: "स्टॉक गणना सत्र एक्सेस करने के लिए साइन इन करें।",
    },
    validation: {
      title: "अमान्य स्टॉक गणना विवरण",
      description: "वेयरहाउस, तिथि, गिनी गई मात्रा और GL खाते जाँचें।",
    },
    forbidden: {
      title: "एक्सेस अस्वीकृत",
      description: "आपको इस कंपनी के लिए स्टॉक गणना प्रबंधित करने की अनुमति नहीं है।",
    },
    notFound: {
      title: "नहीं मिला",
      description: "अनुरोधित स्टॉक गणना सत्र, वेयरहाउस, उत्पाद या लॉट नहीं मिला।",
    },
    conflict: {
      title: "स्टॉक गणना विवाद",
      description:
        "सत्र पोस्ट नहीं किया जा सकता क्योंकि यह पहले ही पोस्ट या रद्द है, स्टॉक सीमा का उल्लंघन करता है, या बंद अवधि में है।",
    },
    server: {
      title: "सर्वर त्रुटि",
      description: "अभी स्टॉक गणना संचालन प्रोसेस नहीं किया जा सका।",
    },
    unknown: {
      title: "अप्रत्याशित त्रुटि",
      description: "स्टॉक गणना के दौरान एक अप्रत्याशित त्रुटि हुई।",
    },
    network: {
      title: "नेटवर्क त्रुटि",
      description: "स्टॉक गणना के दौरान कनेक्शन बाधित हो गया।",
    },
    unsavedChanges: {
      title: "सहेजे न गए बदलाव",
      description: "इस स्टॉक गणना फ़ॉर्म में आपके बदलाव सहेजे नहीं गए हैं।",
    },
    invalidDate: "एक मान्य कैलेंडर तिथि (YYYY-MM-DD) दर्ज करें।",
    invalidAccount:
      "इन्वेंटरी संपत्ति और अंतर खाते इस कंपनी के सक्रिय, पोस्ट-योग्य खाते होने चाहिए।",
    missingAccounts:
      "गैर-शून्य अंतर पोस्ट करने के लिए इन्वेंटरी संपत्ति और अंतर दोनों GL खाते आवश्यक हैं।",
    periodClosed: "स्टॉक गणना तिथि के लिए कोई खुली लेखा अवधि उपलब्ध नहीं है।",
    alreadyPosted: "यह स्टॉक गणना सत्र पहले ही पोस्ट किया जा चुका है।",
    sessionCancelled: "रद्द किए गए स्टॉक गणना सत्र पोस्ट नहीं किए जा सकते।",
    invalidLot: "संदर्भित लागत लॉट इस वेयरहाउस और उत्पाद से संबंधित नहीं है।",
    lotUnderflow: "अंतर समायोजन संबंधित लागत लॉट को शून्य से नीचे कर देगा।",
    insufficientStock: "स्टॉक समायोजन वेयरहाउस की नेगेटिव-स्टॉक नीति का उल्लंघन करेगा।",
    duplicateIdempotencyKey:
      "यह आइडेंपोटेंसी कुंजी पहले से किसी अन्य स्टॉक गणना सत्र में उपयोग हो चुकी है।",
    lotCurrencyMismatch:
      "संदर्भित लागत लॉट की मुद्रा स्टॉक गणना सत्र की मुद्रा से मेल नहीं खाती।",
    missingExchangeRate:
      "स्टॉक गणना मुद्रा को कंपनी की कार्यात्मक मुद्रा में बदलने के लिए कोई विनिमय दर उपलब्ध नहीं है।",
    invalidSerialQty: "सीरियल लॉट की गिनी गई मात्रा 0 या 1 होनी चाहिए।",
    unbalancedJournal: "गणना की गई स्टॉक अंतर जर्नल पंक्तियाँ अमान्य या असंतुलित हैं।",
  },
};
