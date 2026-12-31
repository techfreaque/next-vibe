import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    registerTotals: "मुद्रा के हिसाब से बिक्री",
  },
  category: "बिक्री",
  tags: {
    sales: "बिक्री",
    register: "बिक्री रजिस्टर",
  },
  enums: {
    channel: {
      website: "वेबसाइट",
      pos: "दुकान का काउंटर",
      invoice: "इनवॉइस",
    },
    kind: {
      sale: "बिक्री",
      refund: "रिफंड",
    },
  },
  list: {
    title: "सारी बिक्री",
    titleShort: "सारी बिक्री",
    description:
      "हर बिक्री और हर रिफंड एक ही लिस्ट में: वेबसाइट पेमेंट, इनवॉइस और दुकान का काउंटर, पैसा आने के दिन की तारीख के साथ।",
    fields: {
      companyId: {
        label: "कंपनी",
        description: "वह कंपनी जिसकी बिक्री आप देखना चाहते हैं।",
      },
      search: {
        label: "खोजें",
        description: "नंबर या ग्राहक का नाम।",
        placeholder: "नंबर या ग्राहक",
      },
      channel: {
        label: "चैनल",
        description: "बिक्री कहाँ हुई।",
        placeholder: "सभी चैनल",
      },
      kind: {
        label: "प्रकार",
        description: "बिक्री या रिफंड।",
        placeholder: "बिक्री और रिफंड",
      },
      from: { label: "से", description: "पहला दिन (इनवॉइस तारीख)।" },
      to: { label: "तक", description: "आखिरी दिन (इनवॉइस तारीख)।" },
      page: { label: "पेज", description: "पेज नंबर।" },
      pageSize: { label: "प्रति पेज", description: "प्रति पेज पंक्तियाँ।" },
    },
    response: {
      total: "बिक्री की संख्या",
      currentPage: "पेज",
      pageSizeApplied: "प्रति पेज",
      pageCount: "पेज",
      selectedCompanyId: "कंपनी",
      sales: "बिक्री",
      id: "ID",
      source: "दस्तावेज़",
      day: "तारीख",
      number: "नंबर",
      customerName: "ग्राहक",
      channel: "चैनल",
      provider: "पेमेंट प्रोवाइडर",
      kind: "प्रकार",
      currency: "मुद्रा",
      amount: "राशि",
      pageTotals: "इस पेज के कुल",
      totals: "मुद्रा के हिसाब से कुल",
    },
    widget: {
      loading: "बिक्री लोड हो रही है...",
      empty: "इस अवधि में कोई बिक्री नहीं।",
      emptyHint: "वेबसाइट पेमेंट, इनवॉइस और दुकान की बिक्री पेमेंट वाले दिन यहाँ दिखती है।",
      noMatch: "इन फ़िल्टर से कोई बिक्री मेल नहीं खाती।",
      count: "{{total}} में से {{shown}} बिक्री",
      previous: "पिछला",
      next: "अगला",
      pageOf: "पेज {{page}} / {{pages}}",
      noCustomer: "कोई ग्राहक नहीं",
      presetThisYear: "इस साल",
      presetRefunds: "रिफंड",
      presetWebsite: "वेबसाइट",
      all: "सभी",
    },
    errors: {
      validation: {
        title: "इनपुट जाँचें",
        description: "कोई फ़िल्टर वैल्यू सही नहीं है।",
      },
      unauthorized: {
        title: "पहले साइन इन करें",
        description: "अपनी बिक्री देखने के लिए साइन इन करें।",
      },
      forbidden: {
        title: "इस कंपनी का एक्सेस नहीं",
        description: "आप इस कंपनी के सदस्य नहीं हैं।",
      },
      conflict: {
        title: "डेटा बदल गया",
        description: "लोड होते समय कुछ बदल गया। लिस्ट फिर से लोड करें।",
      },
      server: {
        title: "बिक्री लोड नहीं हुई",
        description: "सर्वर बिक्री लोड नहीं कर सका। फिर से कोशिश करें।",
      },
      unknown: {
        title: "कुछ गड़बड़ हो गई",
        description: "बिक्री लोड नहीं हो सकी। फिर से कोशिश करें।",
      },
      network: {
        title: "कनेक्शन नहीं",
        description: "इंटरनेट कनेक्शन जाँचें और फिर से कोशिश करें।",
      },
      notFound: {
        title: "कंपनी नहीं मिली",
        description: "यह कंपनी मौजूद नहीं है या हटा दी गई।",
      },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "पहले अपने बदलाव सेव करें या छोड़ें।",
      },
    },
    success: {
      title: "बिक्री लोड हुई",
      description: "अवधि की सारी बिक्री और रिफंड।",
    },
  },
};
