import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "अकाउंटिंग",
  },
  get: {
    title: "अकाउंटिंग के आँकड़े",
    titleShort: "आँकड़े",
    description:
      "कैश और बैंक का बैलेंस, मुनाफ़ा और बही-खातों की स्थिति, डैशबोर्ड के लिए आँकड़ों में।",
    fields: {
      companyId: {
        label: "कंपनी",
        description: "जिस कंपनी का डैशबोर्ड लोड करना है",
      },
      range: "अवधि",
      figures: "केवल ये आँकड़े",
    },
    figures: {
      cashBalance: {
        label: "कैश और बैंक",
        description: "आज सभी कैश और बैंक खातों का पोस्ट किया गया बैलेंस",
        lastPosted: "आखिरी पोस्ट की गई कैश/बैंक प्रविष्टि {{timestamp}}",
      },
      profit: {
        label: "मुनाफ़ा",
        description: "आज तक पोस्ट की गई प्रविष्टियों से आय घटा खर्च",
      },
      income: {
        label: "आय",
        description: "आज तक पोस्ट की गई आय",
      },
      costs: {
        label: "खर्च",
        description: "आज तक पोस्ट किया गया खर्च",
      },
      resultByMonth: {
        label: "हर महीने की आय और खर्च",
        description: "हर महीने की पोस्ट की गई आय, खर्च और मुनाफ़ा",
      },
      books: {
        label: "बही-खातों की स्थिति",
        description: "आज खुली अवधि और वे प्रविष्टियाँ जो अभी पोस्ट नहीं हुईं",
        currentPeriod: "मौजूदा अवधि",
        noPeriod: "कोई खुली अवधि नहीं",
        noPeriodHint: "जर्नल एंट्री पोस्ट करने से पहले अकाउंटिंग अवधि खोलें।",
        reviewPeriods: "समीक्षा और क्लोज़",
        drafts: "ड्राफ़्ट प्रविष्टियाँ",
      },
    },
    errors: {
      unauthorized: {
        title: "अनधिकृत",
        description: "लॉगिन ज़रूरी है",
      },
      validation: {
        title: "वैलिडेशन एरर",
        description: "अपने इनपुट जाँचें",
      },
      forbidden: {
        title: "मना है",
        description: "इस कंपनी का एक्सेस नहीं",
      },
      server: {
        title: "सर्वर एरर",
        description: "डैशबोर्ड लोड नहीं हो सका",
      },
      unknown: {
        title: "अनजान एरर",
        description: "अप्रत्याशित एरर आई",
      },
      conflict: {
        title: "टकराव",
        description: "डेटा टकराव",
      },
      network: {
        title: "नेटवर्क एरर",
        description: "सर्वर तक नहीं पहुँच सके",
      },
      notFound: {
        title: "नहीं मिला",
        description: "कंपनी नहीं मिली",
      },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "आपके बदलाव सेव नहीं हुए हैं",
      },
    },
    success: {
      title: "सफल",
      description: "डैशबोर्ड डेटा लोड हुआ",
    },
  },
};
