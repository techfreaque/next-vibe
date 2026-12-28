import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "स्टोरेज का इस्तेमाल और खर्च",
  titleShort: "स्टोरेज",
  description:
    "आपकी रसीदें, मूल दस्तावेज़ और अटैचमेंट कितनी जगह लेते हैं, यह कितनी तेज़ी से बढ़ रही है और हर महीने इसका कितना खर्च आता है।",
  submit: "स्टोरेज दिखाएं",
  success: "स्टोरेज की गणना हो गई",
  noPrice: "कीमत डालें",
  noFiles: "अभी कोई फ़ाइल सेव नहीं है।",
  duplicateNote:
    "{{count}} अटैचमेंट किसी दूसरी फ़ाइल की हूबहू कॉपी हैं ({{size}})। जगह बचाने के लिए इन्हें उनके रिकॉर्ड से हटाएं।",
  tags: {
    storage: "स्टोरेज",
    costs: "खर्च",
  },
  enums: {
    store: {
      originals: "अकाउंटिंग के मूल दस्तावेज़",
      attachments: "अटैचमेंट",
      deletedAttachments: "हटाए गए अटैचमेंट (ऑडिट ट्रेल के लिए रखे गए)",
    },
    quota: {
      noQuota: "कोई लिमिट तय नहीं",
      ok: "लिमिट के अंदर",
      near: "लिमिट के क़रीब",
      over: "लिमिट से ज़्यादा",
    },
  },
  fields: {
    currencyPlaceholder: "कंपनी की मुद्रा",
    moreOptions: "और विकल्प",
    companyId: "कंपनी",
    pricePerGbMonth: "प्रति GB प्रति महीना कीमत",
    pricePerGbMonthHelp:
      "आपका स्टोरेज प्रोवाइडर बैकअप समेत कितना लेता है। ख़ाली: सिर्फ़ साइज़, कोई खर्च नहीं।",
    priceCurrency: "कीमत की मुद्रा",
    priceCurrencyHelp: "ख़ाली: कंपनी की मुद्रा।",
    quotaMb: "स्टोरेज लिमिट (MB)",
    quotaMbHelp: "वैकल्पिक। 80 % से चेतावनी देता है और बताता है कि लिमिट कब पूरी होगी।",
    reportCompanyName: "कंपनी",
    totalBytes: "कुल सेव",
    totalFiles: "फ़ाइलें",
    stores: "प्रकार के हिसाब से",
    store: "प्रकार",
    files: "फ़ाइलें",
    size: "साइज़",
    duplicateBytes: "डुप्लिकेट कॉपी",
    duplicateFiles: "डुप्लिकेट फ़ाइलें",
    growth: "हर महीने बढ़ोतरी",
    month: "महीना",
    addedFiles: "नई फ़ाइलें",
    addedBytes: "जुड़ा",
    cumulativeBytes: "महीने के अंत में कुल",
    averageMonthlyGrowthBytes: "औसत मासिक बढ़ोतरी (पिछले 6 महीने)",
    projectedBytes12Months: "12 महीने में अनुमानित",
    monthlyCost: "अभी हर महीने का खर्च",
    projectedMonthlyCost12Months: "12 महीने बाद हर महीने का खर्च",
    usedPercent: "इस्तेमाल हुई लिमिट",
    quotaStatus: "लिमिट",
    monthsUntilFull: "लिमिट पूरी होने में महीने",
    largestFiles: "सबसे बड़ी फ़ाइलें",
    filename: "फ़ाइल",
    storedAt: "सेव होने की तारीख़",
  },
  errors: {
    validation: {
      title: "इनपुट जांचें",
      description: "कुछ वैल्यू छूटी हैं या गलत हैं।",
    },
    network: {
      title: "कनेक्शन की समस्या",
      description: "रिक्वेस्ट सर्वर तक नहीं पहुंची। फिर से कोशिश करें।",
    },
    unauthorized: {
      title: "साइन इन ज़रूरी है",
      description: "स्टोरेज का इस्तेमाल देखने के लिए साइन इन करें।",
    },
    forbidden: {
      title: "एक्सेस नहीं है",
      description: "इस कंपनी में आपकी भूमिका इसकी अनुमति नहीं देती।",
    },
    notFound: {
      title: "नहीं मिला",
      description: "यह कंपनी यहां मौजूद नहीं है।",
    },
    server: {
      title: "सर्वर त्रुटि",
      description: "गणना नहीं हो पाई। बाद में फिर कोशिश करें।",
    },
    unknown: {
      title: "अनपेक्षित त्रुटि",
      description: "कुछ गड़बड़ हो गई। फिर से कोशिश करें।",
    },
    unsavedChanges: {
      title: "बदलाव सेव नहीं हुए",
      description: "पहले अपने बदलाव सेव करें या हटा दें।",
    },
    conflict: {
      title: "टकराव",
      description: "पढ़ते समय डेटा बदल गया। फिर से कोशिश करें।",
    },
  },
};
