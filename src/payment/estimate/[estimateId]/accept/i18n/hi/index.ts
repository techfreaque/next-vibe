import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "एस्टिमेट",
  tags: { payment: "payment", estimate: "मूल्य प्रस्ताव" },
  post: {
    title: "एस्टिमेट स्वीकार करें",
    titleShort: "एस्टिमेट स्वीकार करें",
    description: "एस्टिमेट को कस्टमर की ओर से स्वीकार चिह्नित करें",
    form: {
      title: "एस्टिमेट स्वीकार करें",
      description: "एस्टिमेट को कस्टमर की ओर से स्वीकार चिह्नित करें",
    },
    response: {
      success: "सफल",
      message: "स्टेटस मैसेज",
      orderId: "सेल्स ऑर्डर ID",
      orderNumber: "सेल्स ऑर्डर",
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
      notFound: { title: "नहीं मिला", description: "एस्टिमेट नहीं मिला" },
      partner:
        "ग्राहक संपर्क आर्काइव है या किसी दूसरी कंपनी का है, या कोई प्रोडक्ट इस कंपनी के कैटलॉग में नहीं है। पहले कोटेशन ठीक करें।",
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
      title: "सफल",
      description: "एस्टिमेट को कस्टमर की ओर से स्वीकार चिह्नित करें",
    },
  },
  estimateId: {
    label: "एस्टिमेट ID",
    description: "जिस एस्टिमेट पर कार्रवाई करनी है",
  },
  widget: {
    cancel: "रद्द करें",
    loading: "एस्टिमेट लोड हो रहा है",
    unavailable: "इस प्रस्ताव से अभी ऑर्डर नहीं बन सकता।",
    total: "कुल",
    back: "वापस",
    submit: "एस्टिमेट स्वीकार करें",
    accepted: "एस्टिमेट स्वीकार चिह्नित हो गया।",
    orderCreated: "सेल्स ऑर्डर {{orderNumber}} बन गया और कन्फ़र्म हो गया।",
    openOrder: "सेल्स ऑर्डर खोलें",
    confirmOrder: "ग्राहक की सहमति दर्ज करें और पुष्टि किया हुआ ऑर्डर बनाएँ।",
    createOrder: "ऑर्डर बनाएँ",
    confirmMessage: "इससे एस्टिमेट कस्टमर की ओर से स्वीकार चिह्नित हो जाएगा।",
  },
};
