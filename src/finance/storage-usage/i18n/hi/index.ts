import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    storageProjectedBytes: "12 महीने बाद अनुमानित स्टोरेज",
    storageProjectedCost: "12 महीने बाद हर महीने स्टोरेज लागत",
    storageCostNow: "अभी हर महीने स्टोरेज लागत",
    storageQuota: "स्टोरेज सीमा",
  },
  title: "स्टोरेज का इस्तेमाल और खर्च",
  titleShort: "स्टोरेज",
  description: "अपनी कंपनी की संग्रहित फ़ाइलें देखें और स्टोरेज की लागत का अनुमान लगाएँ।",
  submit: "रिपोर्ट अपडेट करें",
  success: "स्टोरेज की गणना हो गई",
  noPrice: "दर के बिना लागत उपलब्ध नहीं है",
  noFiles: "अभी कोई फ़ाइल सेव नहीं है।",
  duplicateNote:
    "सक्रिय अटैचमेंट की अतिरिक्त प्रतियाँ: {{count}} ({{size}})। हटाए गए अटैचमेंट स्थायी रूप से मिटाए जाने तक जगह लेते हैं।",
  unknown: "अज्ञात",
  loading: "स्टोरेज रिपोर्ट लोड हो रही है…",
  estimates: "लागत और क्षमता के अनुमान",
  scope:
    "तीनों श्रेणियाँ कुल में शामिल हैं। रिपोर्ट में फ़ाइलों का आकार गिना जाता है। बैकअप और डेटाबेस की अतिरिक्त जगह इसमें शामिल नहीं हैं।",
  growthScope:
    "नवीनतम महीना अभी पूरा नहीं हुआ है। केवल माप के समय तक संग्रहित फ़ाइलें गिनी गई हैं।",
  usage: "{{size}} · फ़ाइलें: {{count}}",
  growthRow: "जोड़ा: {{added}} ({{count}} फ़ाइलें) · संग्रहित: {{total}}",
  fileRow: "{{store}} · {{date}} · {{size}}",
  utc: "{{time}} UTC",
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
    snapshotAt: "माप का समय",
    currencyPlaceholder: "कंपनी की मुद्रा",
    moreOptions: "दर और स्टोरेज सीमा",
    companyId: "कंपनी",
    pricePerGbMonth: "प्रति GiB प्रति महीना कीमत",
    pricePerGbMonthHelp:
      "रिपोर्ट में शामिल फ़ाइलों की मासिक लागत का अनुमान लगाने के लिए दर दर्ज करें।",
    priceCurrency: "कीमत की मुद्रा",
    priceCurrencyHelp: "ख़ाली: कंपनी की मुद्रा।",
    quotaMb: "स्टोरेज लिमिट (MiB)",
    quotaMbHelp: "वैकल्पिक। 80 % से चेतावनी देता है और बताता है कि लिमिट कब पूरी होगी।",
    reportCompanyName: "कंपनी",
    totalBytes: "कुल सेव",
    totalFiles: "फ़ाइलें",
    stores: "स्टोरेज की स्थिति",
    store: "प्रकार",
    files: "फ़ाइलें",
    size: "साइज़",
    duplicateBytes: "डुप्लिकेट कॉपी",
    duplicateFiles: "डुप्लिकेट फ़ाइलें",
    growth: "संग्रहित फ़ाइलों में मासिक बढ़त",
    month: "महीना",
    addedFiles: "नई फ़ाइलें",
    addedBytes: "जुड़ा",
    cumulativeBytes: "उस महीने तक संग्रहित",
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
