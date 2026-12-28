import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    pos: "POS",
    dashboard: "डैशबोर्ड",
  },
  get: {
    title: "काउंटर और दिन की बिक्री",
    titleShort: "ओवरव्यू",
    description:
      "काउंटर खोलें या बंद करें, शिफ़्ट का हिसाब देखें और हर मुद्रा में बिक्री व रिफ़ंड जाँचें।",
    companyId: {
      label: "कंपनी",
      description: "जिस कंपनी का डैशबोर्ड डेटा दिखाना है",
    },
    period: "अवधि",
    noCompany: "आप अभी किसी कंपनी से नहीं जुड़े हैं। नई कंपनी बनाएं या न्योता मांगें।",
    noTills: {
      title: "अभी कोई टिल नहीं",
      message: "काउंटर पर बेचना शुरू करने के लिए टिल जोड़ें।",
    },
    actions: {
      salesHistory: "बिक्री और रसीदें",
      newTill: "नया टिल",
      createTill: "टिल जोड़ें",
    },
    links: {
      sales: "बिक्री और रसीदें",
      tills: "टिल मैनेज करें",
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
