import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    productType: {
      service: "सर्विस",
      physical: "सामान",
      digital: "डिजिटल",
    },
  },
  tags: {
    products: "प्रोडक्ट",
    catalog: "कैटलॉग",
    update: "अपडेट",
  },
  patch: {
    title: "प्रोडक्ट बदलें",
    titleShort: "प्रोडक्ट बदलें",
    description: "मौजूदा कैटलॉग प्रोडक्ट के फ़ील्ड अपडेट करें।",
    purchasePrice: {
      title: "खरीद कीमत",
      label: "प्रति इकाई खरीद कीमत",
      description:
        "कर से पहले की प्रति इकाई कीमत भरें। इससे तुलना के लिए छूटे हुए खरीद खर्च का अनुमान लगेगा।",
      invalid: "शून्य या उससे अधिक की सही खरीद कीमत भरें।",
      currencyChanged:
        "उत्पाद की मुद्रा बदल गई है। रिपोर्ट फिर खोलें और कीमत दोबारा भरें।",
      save: "खरीद कीमत सहेजें",
      saved: "खरीद कीमत सहेजी गई",
      next: "नई सूची देखें। जिन दूसरे उत्पादों की कीमत बाकी है, उनकी कीमत भी भर सकते हैं।",
      back: "क्रम सूची देखें",
    },
    productId: {
      label: "प्रोडक्ट ID",
      description: "जिस प्रोडक्ट को अपडेट करना है उसकी ID",
    },
    name: {
      label: "प्रोडक्ट का नाम",
      description: "प्रोडक्ट का नया नाम",
      placeholder: "वेब डिज़ाइन पैकेज",
    },
    productDescription: {
      label: "विवरण",
      description: "प्रोडक्ट का नया विवरण",
      placeholder: "5 पेज तक की पूरी वेबसाइट डिज़ाइन",
    },
    sku: {
      label: "आइटम नंबर",
      description: "इस प्रोडक्ट के लिए आपका अपना नंबर",
      placeholder: "WD-001",
    },
    ean: {
      label: "EAN",
      description: "सामान पर छपे बारकोड का नंबर (EAN/GTIN)",
      placeholder: "4012345678901",
    },
    type: {
      label: "प्रोडक्ट की किस्म",
      description: "प्रोडक्ट की नई किस्म",
      placeholder: "किस्म चुनें",
    },
    unit: {
      label: "यूनिट",
      description: "कीमत किसकी है: घंटा, पीस, लाइसेंस",
      placeholder: "घंटा",
    },
    basePrice: {
      label: "नेट कीमत",
      description: "VAT के बिना, प्रति यूनिट",
      placeholder: "150.00",
    },
    currency: {
      label: "करेंसी",
      description: "नया 3 अक्षर का ISO करेंसी कोड",
      placeholder: "EUR",
    },
    defaultTaxRate: {
      label: "वैट",
      description:
        "नए कोटेशन और इनवॉइस पर यही दर लगती है। दशमलव में: 19% के लिए 0.19",
      placeholder: "0.19",
    },
    categoryId: {
      label: "कैटेगरी",
      description: "लिस्ट में प्रोडक्ट को समूहों में रखती है",
    },
    imageUrl: {
      label: "इमेज URL",
      description: "प्रोडक्ट इमेज का नया URL",
      placeholder: "https://example.com/product.jpg",
    },
    isActive: {
      label: "सक्रिय",
      description: "प्रोडक्ट कैटलॉग में उपलब्ध है या नहीं",
    },
    errors: {
      validation: {
        title: "वैलिडेशन एरर",
        description: "फ़ील्ड जाँचें और फिर कोशिश करें",
      },
      unauthorized: {
        title: "साइन इन नहीं है",
        description: "प्रोडक्ट अपडेट करने के लिए साइन इन करें",
      },
      forbidden: {
        title: "प्रतिबंधित",
        description: "आपके पास यह प्रोडक्ट अपडेट करने की अनुमति नहीं है",
      },
      conflict: {
        title: "टकराव",
        description: "टकराव हुआ",
      },
      server: {
        title: "सर्वर एरर",
        description: "हमारी तरफ़ कुछ गड़बड़ हुई। फिर कोशिश करें।",
      },
      unknown: {
        title: "अज्ञात एरर",
        description: "कुछ अनपेक्षित हुआ",
      },
      network: {
        title: "नेटवर्क एरर",
        description: "कनेक्शन जाँचें और फिर कोशिश करें",
      },
      notFound: {
        title: "नहीं मिला",
        description: "प्रोडक्ट नहीं मिला",
      },
      unsavedChanges: {
        title: "बिना सेव बदलाव",
        description: "आपके बदलाव सेव नहीं हुए हैं",
      },
    },
    success: {
      title: "प्रोडक्ट अपडेट हुआ",
      description: "प्रोडक्ट का ब्योरा सेव हो गया।",
    },
    response: {
      id: "प्रोडक्ट ID",
      name: "प्रोडक्ट का नाम",
    },
    widget: {
      save: "बदलाव सेव करें",
      catalogCompany: "कैटलॉग कंपनी",
      billingCadence: "बिलिंग अंतराल",
      oneTime: "एक बार की खरीद",
      personalCatalog: "निजी कैटलॉग",
      companyUnavailable: "कंपनी का नाम उपलब्ध नहीं",
      couldNotLoad: "प्रोडक्ट लोड नहीं हो सका।",
      retry: "फिर कोशिश करें",
      backToList: "प्रोडक्ट पर वापस",
      back: "वापस",
    },
  },
};
