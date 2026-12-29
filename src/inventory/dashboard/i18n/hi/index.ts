import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "इन्वेंटरी",
    dashboard: "डैशबोर्ड",
  },
  get: {
    title: "इन्वेंटरी का सारांश",
    titleShort: "सारांश",
    description: "क्या स्टॉक में है, क्या कम हो रहा है और कौन से ट्रांसफ़र रास्ते में हैं।",
    companyId: {
      label: "कंपनी",
      description: "जिस कंपनी का डैशबोर्ड डेटा दिखाना है",
    },
    period: "अवधि",
    noCompany: "आप अभी किसी कंपनी से नहीं जुड़े हैं। नई कंपनी बनाएं या न्योता मांगें।",
    noWarehouses: {
      title: "अभी कोई वेयरहाउस नहीं",
      message: "स्टॉक लेने और एक जगह से दूसरी जगह भेजने के लिए वेयरहाउस बनाएँ।",
    },
    actions: {
      createProduct: "उत्पाद जोड़ें",
      reorder: "फिर से मँगाएँ",
      newTransfer: "नया ट्रांसफ़र",
      receiveStock: "स्टॉक प्राप्त करें",
      createWarehouse: "वेयरहाउस बनाएँ",
    },
    links: {
      stock: "स्टॉक लेवल",
      transfers: "ट्रांसफ़र",
      warehouses: "वेयरहाउस",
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
