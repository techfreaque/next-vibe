import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "कोटेशन",
  tags: { payment: "payment", estimate: "मूल्य प्रस्ताव" },
  post: {
    title: "कोटेशन की कॉपी बनाएँ",
    titleShort: "कोटेशन की कॉपी बनाएँ",
    description: "इस कोटेशन को नए ड्राफ़्ट में क्लोन करें",
    form: {
      title: "कोटेशन की कॉपी बनाएँ",
      description: "इस कोटेशन को नए ड्राफ़्ट में क्लोन करें",
    },
    response: {
      success: "सफल",
      message: "स्टेटस मैसेज",
      newEstimateId: "नया कोटेशन",
      estimateNumber: "नया कोटेशन नंबर",
    },
    errors: {
      unauthorized: {
        title: "अनधिकृत",
        description: "लॉगिन ज़रूरी है",
      },
      validation: {
        title: "वैलिडेशन एरर",
        description: "गलत पैरामीटर",
      },
      server: { title: "सर्वर एरर", description: "इंटरनल सर्वर एरर" },
      unknown: {
        title: "अज्ञात एरर",
        description: "कोई अज्ञात एरर आया",
      },
      network: {
        title: "नेटवर्क एरर",
        description: "नेटवर्क एरर आया",
      },
      forbidden: { title: "अनुमति नहीं", description: "एक्सेस नहीं मिला" },
      notFound: { title: "नहीं मिला", description: "कोटेशन नहीं मिला" },
      conflict: {
        title: "टकराव",
        description: "मौजूदा स्टेटस में ये कार्रवाई नहीं हो सकती",
      },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "कुछ बदलाव सेव नहीं हुए हैं",
      },
    },
    success: {
      title: "कोटेशन की कॉपी बन गई",
      description: "एक नया ड्राफ़्ट कोटेशन बन गया है",
    },
  },
  estimateId: {
    label: "कोटेशन ID",
    description: "जिस कोटेशन की कॉपी बनानी है",
  },
  widget: {
    cancel: "रद्द करें",
    loading: "कोटेशन लोड हो रहा है",
    total: "कुल",
    created: "उन्हीं लाइनों के साथ ड्राफ़्ट {{number}} बन गया।",
    back: "वापस",
    submit: "कोटेशन की कॉपी बनाएँ",
    viewDuplicate: "कॉपी खोलें",
    duplicateNote: "उन्हीं लाइनों और ब्योरे के साथ एक नया ड्राफ़्ट कोटेशन बनेगा।",
  },
};
