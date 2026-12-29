import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "पेमेंट",
    dashboard: "डैशबोर्ड",
  },
  title: "व्यावसायिक दस्तावेज़",
  get: {
    title: "पेमेंट डैशबोर्ड",
    titleShort: "डैशबोर्ड",
    description: "बिक्री के चालान, आपूर्तिकर्ताओं के बिल और भुगतानों का सार",
    companyId: {
      label: "कंपनी",
      description: "जिस कंपनी का डैशबोर्ड डेटा दिखाना है",
    },
    period: "अवधि",
    noCompany: "आप अभी किसी कंपनी से नहीं जुड़े हैं। नई कंपनी बनाएं या न्योता मांगें।",
    actions: {
      newQuote: "नया मूल्य प्रस्ताव",
      newInvoice: "नया इनवॉइस",
    },
    links: {
      invoices: "सभी इनवॉइस",
      quotes: "मूल्य प्रस्ताव",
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
