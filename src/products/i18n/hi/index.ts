import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  catalogUnits: {
    piece: "नग",
    box: "डिब्बा",
    hour: "घंटा",
    pack: "पैक",
    license: "लाइसेंस",
    month: "महीना",
  },
  // Lines of orders and other documents
  documentLine: {
    positionNumber: "क्रमांक",
    section: "खंड",
    unit: "इकाई",
    noUnit: "बिना इकाई",
    shape: "क्रमांक, इकाइयाँ और खंड",
    units: {
      H87: "नग",
      HUR: "घंटा",
      DAY: "दिन",
      MTR: "m",
      MTK: "m²",
      MTQ: "m³",
      KGM: "kg",
      TNE: "t",
      LTR: "l",
      KMT: "km",
      SET: "सेट",
      LS: "एकमुश्त",
      C62: "इकाई",
    },
    counted: {
      DAY: { one: "दिन", few: "दिन", many: "दिन", other: "दिन" },
      HUR: { one: "घंटा", few: "घंटे", many: "घंटे", other: "घंटे" },
      SET: { one: "सेट", few: "सेट", many: "सेट", other: "सेट" },
      C62: { one: "इकाई", few: "इकाइयाँ", many: "इकाइयाँ", other: "इकाइयाँ" },
    },
    searchProduct: "नाम या आइटम नंबर",
    noProduct: "कोई प्रोडक्ट नहीं मिला।",
    supplierPrice: "सप्लायर की कीमत",
    supplierPricesOnSave: "सप्लायर की कीमतें सेव करने पर जुड़ेंगी",
    item: "सामान या सेवा",
    itemExample: "यह क्या है?",
    quantity: "मात्रा",
    unitPrice: "कर से पहले प्रति इकाई कीमत",
    discount: "छूट %",
    taxRate: "वैट",
    otherRate: "दूसरी दर",
    total: "कुल",
    net: "कर से पहले",
    add: "पंक्ति जोड़ें",
    remove: "पंक्ति हटाएं",
    empty: "अभी कोई पंक्ति नहीं है। इन्हें बाद में भी जोड़ा जा सकता है।",
    invalid: {
      description: "लिखें कि यह किस चीज़ के लिए है।",
      quantity: "मात्रा 0 से ज़्यादा होनी चाहिए।",
      unitPrice: "कीमत भरें।",
      discount: "छूट जाँचें।",
      taxRate: "VAT दर जाँचें।",
    },
    pick: "प्रोडक्ट चुनें",
    linked: "प्रोडक्ट सूची से",
    unlink: "लिंक हटाएं",
    listPrice: "सूची की कीमत",
    noListPrice: "अभी सूची कीमत नहीं है: कीमत टाइप करें",
    pricesLoading: "कीमतें लोड हो रही हैं…",
    pricesOnSave: "सूची की कीमतें सेव करने पर जुड़ेंगी",
  },

  // Product category
  category: "प्रोडक्ट",

  // Enums
  enums: {
    productType: {
      service: "सर्विस",
      physical: "सामान",
      digital: "डिजिटल",
    },
  },

  // Product summary (single source of truth)
  summary:
    "हमारे पास Free है (बिना अकाउंट: महीने के {{freeCredits}} क्रेडिट, फ़्री अकाउंट: {{freeCreditsSignedIn}}, अकाउंट + न्यूज़लेटर: {{freeCreditsMax}}) और चार मंथली प्लान: {{subCredits}} क्रेडिट के लिए {{subPrice}}, {{plusCredits}} के लिए {{plusPrice}}, {{proCredits}} के लिए {{proPrice}} और {{ultraCredits}} के लिए {{ultraPrice}}। सब्सक्राइबर कभी भी क्रेडिट पैक ({{packCredits}} क्रेडिट के लिए {{packPrice}}) से टॉप अप कर सकते हैं, जो कभी एक्सपायर नहीं होते।",

  // Free tier product
  free: {
    name: "फ़्री टियर",
    description: "फ़्री क्रेडिट के साथ शुरू करें, कार्ड नहीं चाहिए",
  },

  // Subscription product
  subscription: {
    name: "Starter",
    description:
      "सभी {{modelCount}} चैट मॉडल के साथ हर महीने {{subCredits}} क्रेडिट",
    longDescription:
      "सभी {{modelCount}} चैट मॉडल के लिए {{subCredits}} क्रेडिट का मंथली सब्सक्रिप्शन",
    price: "मंथली सब्सक्रिप्शन की कीमत",
    cta: "अभी सब्सक्राइब करें",
    features: {
      credits: "हर महीने {{subCredits}} क्रेडिट",
      allModels: "सभी {{modelCount}} चैट मॉडल",
      allFeatures: "सारे फ़ीचर शामिल",
      cancel: "कभी भी रद्द करें",
    },
  },

  // Higher subscription tiers (credits and prices come from config)
  subscriptionPlus: {
    name: "Plus",
  },
  subscriptionPro: {
    name: "Pro",
  },
  subscriptionUltra: {
    name: "Ultra",
  },

  // Credit pack product
  creditPack: {
    name: "क्रेडिट पैक",
    description:
      "सिर्फ़ सक्रिय सदस्यता के साथ उपलब्ध। पैक से मिले क्रेडिट कभी एक्सपायर नहीं होते।",
    longDescription:
      "प्लान रिन्यू होने से पहले क्रेडिट कम पड़ गए? पैक जोड़ें। पैक आपके मंथली क्रेडिट के ऊपर जुड़ते हैं और कभी एक्सपायर नहीं होते।",
    features: {
      credits: "हर पैक में {{packCredits}} क्रेडिट",
      allModels: "सभी {{modelCount}} चैट मॉडल शामिल",
      allFeatures: "सारे फ़ीचर शामिल",
      multiple: "कई पैक खरीदें",
      permanent: "क्रेडिट कभी एक्सपायर नहीं होते",
    },
  },

  // Large credit pack: retired, no longer sold. Shown only on past purchases.
  creditPackLarge: {
    name: "बड़ा क्रेडिट पैक (बंद)",
    description: "अब नहीं बिकता। पहले खरीदे गए क्रेडिट वैध रहते हैं।",
  },
};
