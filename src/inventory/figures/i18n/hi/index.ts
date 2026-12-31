import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    prepaidMovements: "हर महीने प्रीपेड बैलेंस में बदलाव",
    prepaidDifference: "प्रीपेड बैलेंस: बही से अंतर",
    prepaidLedger: "बही के अनुसार प्रीपेड बैलेंस",
    stockProductValues: "उत्पाद के हिसाब से स्टॉक मूल्य",
    stockCurrencyTotals: "मुद्रा के हिसाब से स्टॉक मूल्य",
  },
  tags: {
    inventory: "इन्वेंटरी",
  },
  get: {
    title: "इन्वेंटरी के आँकड़े",
    titleShort: "आँकड़े",
    description:
      "स्टॉक में मौजूद, कम और ख़त्म हो चुके प्रोडक्ट, ट्रांसफ़र और वेयरहाउस, डैशबोर्ड के लिए संख्याओं में।",
    fields: {
      companyId: {
        label: "कंपनी",
        description: "जिस कंपनी का डैशबोर्ड डेटा दिखाना है",
      },
      range: "अवधि",
      figures: "केवल ये आँकड़े",
    },
    figures: {
      productsInStock: {
        label: "स्टॉक में उत्पाद",
      },
      productsOutOfStock: {
        label: "स्टॉक ख़त्म वाले उत्पाद",
      },
      productsLowOnStock: {
        label: "कम स्टॉक वाले उत्पाद",
      },
      transfersInTransit: {
        label: "रास्ते में ट्रांसफ़र",
      },
      warehouses: {
        label: "वेयरहाउस",
      },
      stockToWatch: {
        label: "आज कम या खत्म",
      },
      stockValue: {
        label: "स्टॉक का मूल्य",
        description: "स्टॉक में रखे माल की लागत, पहले आया माल पहले निकलता है",
      },
      expiringValue: {
        label: "जल्द एक्सपायर होने वाला मूल्य",
        description: "30 दिनों में एक्सपायर होने वाले बैच की लागत",
      },
      expiredValue: {
        label: "एक्सपायर हो चुका मूल्य",
        description: "तारीख निकल चुके बैच की लागत",
      },
      stockByAge: {
        label: "उम्र के अनुसार स्टॉक",
        description: "माल कितने समय से स्टॉक में है",
      },
      prepaidValue: {
        label: "सप्लायर के पास जमा राशि",
        description: "पहले से भरे खातों में बची राशि",
      },
      prepaidLow: {
        label: "भरने लायक बैलेंस",
        description: "प्रीपेड खाते जो कम या खाली हैं",
      },
      prepaidBalances: {
        label: "हर सप्लायर के पास जमा राशि",
        description: "सबसे बड़ा बैलेंस पहले",
      },
    },
    columns: {
      reorder: "फिर से मँगाना",
      supplier: "सप्लायर",
      age: "उम्र",
      quantity: "मात्रा",
      value: "मूल्य",
      product: "प्रोडक्ट",
      warehouse: "वेयरहाउस",
      available: "उपलब्ध",
    },
    reorder: {
      noRule: "न्यूनतम स्टॉक तय नहीं है",
      covered: "आने वाली आपूर्ति से न्यूनतम स्टॉक पूरा होगा",
      needed: "फिर से मँगाना है",
      inactive: "उत्पाद सक्रिय नहीं है",
    },
    unnamedProduct: "बिना नाम का प्रोडक्ट",
    actions: {
      newOrder: "खुद ऑर्डर बनाएँ",
    },
    links: {
      valuation: "स्टॉक का मूल्यांकन",
      stock: "स्टॉक लेवल",
      transfers: "ट्रांसफ़र",
      warehouses: "वेयरहाउस",
      reorder: "क्या मँगाना है",
    },
    errors: {
      validation: {
        title: "वैलिडेशन एरर",
        description: "रिक्वेस्ट पैरामीटर गलत हैं",
      },
      network: {
        title: "नेटवर्क एरर",
        description: "नेटवर्क कनेक्शन में एरर",
      },
      unauthorized: {
        title: "अनधिकृत",
        description: "ऑथेंटिकेशन ज़रूरी है",
      },
      forbidden: {
        title: "प्रतिबंधित",
        description: "इस कंपनी का सदस्य होना ज़रूरी है",
      },
      notFound: {
        title: "नहीं मिला",
        description: "कंपनी नहीं मिली",
      },
      server: {
        title: "सर्वर एरर",
        description: "आंतरिक सर्वर एरर हुआ",
      },
      unknown: {
        title: "अज्ञात एरर",
        description: "कोई अज्ञात एरर हुआ",
      },
      unsavedChanges: {
        title: "बिना सेव बदलाव",
        description: "कुछ बदलाव सेव नहीं हुए हैं",
      },
      conflict: {
        title: "टकराव",
        description: "टकराव हुआ",
      },
    },
    success: {
      title: "सफल",
      description: "डैशबोर्ड डेटा लोड हुआ",
    },
  },
};
