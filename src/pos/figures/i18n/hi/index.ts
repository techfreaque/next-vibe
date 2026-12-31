import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    pos: "POS",
  },
  get: {
    title: "टिल के आँकड़े",
    titleShort: "आँकड़े",
    description: "बिक्री, रिफ़ंड और खुले टिल, डैशबोर्ड के लिए संख्याओं में।",
    fields: {
      companyId: {
        label: "कंपनी",
        description: "जिस कंपनी का डैशबोर्ड डेटा दिखाना है",
      },
      range: "अवधि",
      figures: "केवल ये आँकड़े",
    },
    figures: {
      grossSales: {
        label: "रिफ़ंड से पहले काउंटर बिक्री",
      },
      netSales: {
        label: "रिफ़ंड के बाद काउंटर बिक्री",
        description: "पूरी हुई बिक्री में से उसी अवधि के रिफ़ंड घटाकर",
      },
      refunds: {
        label: "काउंटर पर रिफ़ंड",
      },
      openTills: {
        label: "खुले टिल",
      },
      tills: {
        label: "टिल",
      },
    },
    sales: {
      one: "1 बिक्री",
      many: "{{count}} बिक्री",
    },
    refunds: {
      one: "1 रिफ़ंड",
      many: "{{count}} रिफ़ंड",
    },
    tillsActive: "{{total}} में से {{active}} सक्रिय",
    columns: {
      till: "टिल",
      location: "जगह",
      currency: "करेंसी",
      expectedCash: "काउंटर में इतनी नकदी होनी चाहिए",
      status: "स्थिति",
    },
    states: {
      selling: "बिक्री हो रही है",
      ready: "तैयार",
      inactive: "निष्क्रिय",
    },
    actions: {
      openRegister: "बेचना शुरू करो",
      reviewShift: "नकदी जाँचो",
      closeTill: "नकदी गिनो",
      openTill: "टिल खोलें",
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
