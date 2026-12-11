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
    response: {
      selectedCompanyId: "कंपनी",
      canWrite: "कोटेशन और ऑर्डर बना सकते हैं",
      openQuoteCount: "खुले कोटेशन",
      toDeliverCount: "भेजने बाकी",
      toInvoiceCount: "बिल बनाना बाकी",
      confirmedThisMonthCount: "इस महीने के ऑर्डर",
      moneyByCurrency: "मुद्रा के हिसाब से रकम",
      salesByMonth: "इस साल महीने के हिसाब से बिक्री",
      recent: "नए ऑर्डर और कोटेशन",
    },
    widget: {
      loading: "बिक्री लोड हो रही है...",
      noCompany: "आप अभी किसी कंपनी से नहीं जुड़े हैं। नई कंपनी बनाएं या न्योता मांगें।",
      kpiOpenQuotes: "खुले कोटेशन",
      kpiToDeliver: "भेजने बाकी",
      kpiToInvoice: "बिल बनाना बाकी",
      kpiConfirmedThisMonth: "इस महीने के ऑर्डर",
      openQuotesValue: "कोटेशन में, अभी ऑर्डर नहीं",
      salesThisMonth: "इस महीने की बिक्री",
      recent: "नए ऑर्डर और कोटेशन",
      noRecent: "अभी कोई कोटेशन या ऑर्डर नहीं है। पहला कोटेशन बनाएं।",
      colNumber: "नंबर",
      colKind: "प्रकार",
      colCustomer: "ग्राहक",
      colDate: "तारीख",
      colTotal: "कुल",
      kindQuote: "कोटेशन",
      kindOrder: "ऑर्डर",
      newQuote: "नया कोटेशन",
      newOrder: "नया ऑर्डर",
      allOrders: "सभी ऑर्डर",
      allQuotes: "सभी कोटेशन",
      salesByMonth: "महीने के हिसाब से बिक्री (इस साल)",
      noSalesThisYear: "इस साल अभी तक कोई बिक्री नहीं।",
      colMonth: "महीना",
      colSales: "बिक्री",
      allSales: "सारी बिक्री",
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
