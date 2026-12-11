import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "इन्वेंटरी",
  tags: {
    inventory: "इन्वेंटरी",
    digital: "डिजिटल स्टॉक",
  },
  get: {
    title: "डिजिटल स्टॉक",
    titleShort: "डिजिटल स्टॉक",
    description:
      "हर AI प्रोवाइडर के पास जमा प्रीपेड क्रेडिट, स्टॉक की तरह: बैलेंस, कीमत, री-ऑर्डर पॉइंट और हर महीने के टॉप-अप और खपत। साथ में आपके बेचे जाने वाले प्लान और पैक, बिकी यूनिट के साथ।",
    success: "डिजिटल स्टॉक लोड हुआ",
    back: "वापस",
    pickCompany: "डिजिटल स्टॉक देखने के लिए कंपनी चुनें।",
    walletsSection: "प्रोवाइडर के पास क्रेडिट",
    walletsHint:
      "बैलेंस हर घंटे की प्रोवाइडर रीडिंग से आता है। री-ऑर्डर पॉइंट = कम बैलेंस अलर्ट की सीमा।",
    walletsEmpty:
      "इस कंपनी के कोई प्रोवाइडर वॉलेट नहीं हैं। फ़ाइनेंस में प्रोवाइडर जोड़ते ही ये दिखेंगे।",
    movementsSection: "हर महीने की आवाजाही",
    movementsHint:
      "मापे गए महीने हर घंटे की रीडिंग जोड़ते हैं और गिने गए बैलेंस पर खत्म होते हैं। अनुमानित महीनों के टॉप-अप, बिल और बैंक लाइन से लिए जाते हैं। पहली रीडिंग ही स्टॉक की गिनती है: जो उपयोग हमारे लॉग में छूट गया, वह टॉप-अप के हिसाब से इन महीनों में बांटा जाता है।",
    allProviders: "सभी प्रोवाइडर",
    productsSection: "डिजिटल प्रोडक्ट",
    productsHint:
      "कैटलॉग के डिजिटल आइटम। प्लान और क्रेडिट पैक प्राइसिंग कॉन्फ़िग से अपने आप आते हैं। बिकी यूनिट साल की भुगतान हुई इनवॉइस लाइनें गिनती हैं।",
    productsEmpty: "इस कंपनी के कैटलॉग में कोई डिजिटल प्रोडक्ट नहीं है।",
    tieHint:
      "प्रोवाइडर क्रेडिट की कीमत {{value}} है। लेजर का प्रीपेड खाता {{ledger}} दिखाता है: {{gap}} का क्रेडिट अभी खर्च के रूप में दर्ज है।",
    tieOk: "लेजर का प्रीपेड खाता प्रोवाइडर क्रेडिट से मेल खाता है।",
    autoTopUp: "ऑटो टॉप-अप",
    retired: "बंद",
    noValue: "प्लान क्रेडिट, कोई नकद मूल्य नहीं",
    creditsUnit: "क्रेडिट",
  },
  fields: {
    companyId: "कंपनी",
    year: "साल",
    currency: "करेंसी",
    walletValue: "कुल क्रेडिट",
    prepaidLedgerBalance: "लेजर में प्रीपेड",
    unbookedPrepaid: "अभी लेजर में नहीं",
    lowCount: "कम या खाली",
    wallets: "वॉलेट",
    movements: "आवाजाही",
    products: "प्रोडक्ट",
    provider: "प्रोवाइडर",
    balance: "बैलेंस",
    value: "कीमत",
    reorderPoint: "री-ऑर्डर पॉइंट",
    status: "स्थिति",
    lastReading: "आखिरी रीडिंग",
    receipts: "टॉप-अप",
    issues: "खपत",
    month: "महीना",
    opening: "शुरुआती",
    adjustments: "गिनती समायोजन",
    closing: "अंतिम",
    closingValue: "महीने के अंत की कीमत",
    basis: "स्रोत",
    product: "प्रोडक्ट",
    sku: "SKU",
    interval: "बिलिंग",
    prices: "कीमतें",
    unitsSold: "बिकी यूनिट",
    revenue: "इनवॉइस राशि",
    lastSold: "आखिरी बिक्री",
  },
  status: {
    ok: "उपलब्ध",
    low: "कम",
    out: "खाली",
    unknown: "रीडिंग नहीं",
  },
  basis: {
    measured: "मापा गया",
    estimated: "अनुमानित",
  },
  interval: {
    MONTHLY: "मासिक",
    YEARLY: "वार्षिक",
    oneTime: "एक बार",
  },
  errors: {
    validation: {
      title: "गलत इनपुट",
      description: "कंपनी और साल जाँचें।",
    },
    unauthorized: {
      title: "साइन इन ज़रूरी",
      description: "डिजिटल स्टॉक देखने के लिए साइन इन करें।",
    },
    forbidden: {
      title: "पहुँच नहीं",
      description: "आप इस कंपनी का स्टॉक नहीं देख सकते।",
    },
    notFound: {
      title: "नहीं मिला",
      description: "यह कंपनी मौजूद नहीं है या निष्क्रिय है।",
    },
    conflict: {
      title: "टकराव",
      description: "डेटा बदल गया, फिर से लोड करें।",
    },
    server: {
      title: "सर्वर एरर",
      description: "डिजिटल स्टॉक निकाला नहीं जा सका।",
    },
    network: {
      title: "नेटवर्क एरर",
      description: "रिक्वेस्ट सर्वर तक नहीं पहुँची।",
    },
    unknown: {
      title: "अनजान एरर",
      description: "कुछ अनपेक्षित गड़बड़ हुई।",
    },
    unsavedChanges: {
      title: "बिना सेव बदलाव",
      description: "पहले सेव करें या बदलाव हटाएँ।",
    },
  },
};
