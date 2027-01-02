import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "कोटेशन",
  tags: { payment: "payment", estimate: "मूल्य प्रस्ताव" },
  post: {
    title: "कोटेशन अस्वीकार करें",
    titleShort: "कोटेशन अस्वीकार करें",
    description: "कोटेशन को ग्राहक द्वारा अस्वीकृत चिह्नित करें",
    form: {
      title: "कोटेशन अस्वीकार करें",
      description: "कोटेशन को ग्राहक द्वारा अस्वीकृत चिह्नित करें",
    },
    response: { success: "सफल", message: "स्थिति का संदेश" },
    errors: {
      unauthorized: {
        title: "अनधिकृत",
        description: "ऑथेंटिकेशन ज़रूरी है",
      },
      validation: {
        title: "वैलिडेशन एरर",
        description: "पैरामीटर गलत हैं",
      },
      server: { title: "सर्वर एरर", description: "आंतरिक सर्वर एरर" },
      unknown: {
        title: "अनजान एरर",
        description: "कोई अनजान एरर आई",
      },
      network: {
        title: "नेटवर्क एरर",
        description: "नेटवर्क एरर हुई",
      },
      forbidden: { title: "मना है", description: "एक्सेस नहीं मिला" },
      notFound: { title: "नहीं मिला", description: "कोटेशन नहीं मिला" },
      conflict: {
        title: "टकराव",
        description: "मौजूदा स्थिति में यह कार्रवाई नहीं हो सकती",
      },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "बिना सेव किए बदलाव हैं",
      },
    },
    success: {
      title: "सफल",
      description: "कोटेशन को ग्राहक द्वारा अस्वीकृत चिह्नित करें",
    },
  },
  estimateId: {
    label: "कोटेशन ID",
    description: "जिस कोटेशन पर कार्रवाई करनी है",
  },
  widget: {
    loading: "कोटेशन लोड हो रहा है",
    unavailable: "सिर्फ़ भेजे गए कोटेशन अस्वीकार किए जा सकते हैं।",
    total: "कुल",
    back: "वापस",
    submit: "कोटेशन अस्वीकार करें",
    declined: "कोटेशन अस्वीकृत चिह्नित हुआ।",
    confirmTitle: "इस कोटेशन को अस्वीकार करें?",
    confirmDescription:
      "इससे कोटेशन अस्वीकृत चिह्नित हो जाएगा। यह कार्रवाई वापस नहीं हो सकती।",
    confirmButton: "अस्वीकार करें",
    cancelButton: "रद्द करें",
  },
};
