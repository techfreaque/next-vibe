import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "बिक्री",
  tags: {
    sales: "बिक्री",
    dashboard: "डैशबोर्ड",
  },
  get: {
    title: "बिक्री एक नज़र में",
    titleShort: "सारांश",
    description:
      "खुले कोटेशन, भेजने और बिल बनाने के लिए बाकी ऑर्डर, और इस महीने की बिक्री।",
    companyId: {
      label: "कंपनी",
      description: "वह कंपनी जिसकी बिक्री आप देखना चाहते हैं।",
    },
    period: "अवधि",
    noCompany: "आप अभी किसी कंपनी से नहीं जुड़े हैं। नई कंपनी बनाएं या न्योता मांगें।",
    actions: {
      newQuote: "नया कोटेशन",
      newOrder: "नया ऑर्डर",
    },
    links: {
      sales: "सारी बिक्री",
      orders: "सभी ऑर्डर",
      quotes: "सभी कोटेशन",
      invoices: "इनवॉइस",
    },
    errors: {
      validation: {
        title: "जानकारी जांचें",
        description: "कंपनी ID सही नहीं है।",
      },
      unauthorized: {
        title: "पहले साइन इन करें",
        description: "अपनी बिक्री देखने के लिए साइन इन करें।",
      },
      forbidden: {
        title: "इस कंपनी तक पहुंच नहीं",
        description: "आप इस कंपनी के सदस्य नहीं हैं।",
      },
      conflict: {
        title: "डेटा बदल गया",
        description: "लोड होते समय कुछ बदल गया। सारांश फिर से लोड करें।",
      },
      server: {
        title: "बिक्री लोड नहीं हो सकी",
        description: "सर्वर सारांश लोड नहीं कर सका। फिर से कोशिश करें।",
      },
      unknown: {
        title: "कुछ गड़बड़ हो गई",
        description: "सारांश लोड नहीं हो सका। फिर से कोशिश करें।",
      },
      network: {
        title: "इंटरनेट कनेक्शन नहीं",
        description: "अपना इंटरनेट कनेक्शन जांचें और फिर से कोशिश करें।",
      },
      notFound: {
        title: "कंपनी नहीं मिली",
        description: "यह कंपनी मौजूद नहीं है या हटा दी गई है।",
      },
      unsavedChanges: {
        title: "बदलाव सेव नहीं हुए",
        description: "पहले अपने बदलाव सेव करें या हटा दें।",
      },
    },
    success: {
      title: "बिक्री सारांश लोड हो गया",
      description: "आपके मौजूदा कोटेशन और ऑर्डर।",
    },
  },
};
