import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    purchasing: "खरीदारी",
    dashboard: "डैशबोर्ड",
  },
  get: {
    title: "खरीदारी का सारांश",
    titleShort: "सारांश",
    description: "आपकी कंपनी के सप्लायर भुगतान, नए बिल, खुले परचेज़ ऑर्डर और डिलीवरी।",
    companyId: {
      label: "कंपनी",
      description: "जिस कंपनी का डैशबोर्ड डेटा दिखाना है",
    },
    period: "अवधि",
    noCompany: "आप अभी किसी कंपनी से नहीं जुड़े हैं। नई कंपनी बनाएं या न्योता मांगें।",
    actions: {
      newOrder: "नया परचेज़ ऑर्डर",
      newSupplier: "नया सप्लायर",
    },
    links: {
      orders: "सभी परचेज़ ऑर्डर",
      suppliers: "सप्लायर",
      bills: "सप्लायर बिल",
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
