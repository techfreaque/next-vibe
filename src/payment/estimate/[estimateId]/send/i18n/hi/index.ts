import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "एस्टिमेट",
  tags: { payment: "payment", estimate: "मूल्य प्रस्ताव" },
  post: {
    title: "प्रस्ताव भेजें या उसका भेजा जाना दर्ज करें",
    titleShort: "कोटेशन भेजें",
    description: "कोटेशन ग्राहक को ईमेल करें, या दर्ज करें कि आपने इसे खुद भेज दिया है।",
    form: {
      title: "कोटेशन भेजें",
      description: "कोटेशन ग्राहक को ईमेल करें, या दर्ज करें कि आपने इसे खुद भेज दिया है।",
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
      notFound: { title: "नहीं मिला", description: "एस्टिमेट नहीं मिला" },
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
      title: "कोटेशन भेजा गया",
      description: "कोटेशन भेजा गया",
    },
  },
  estimateId: {
    label: "एस्टिमेट ID",
    description: "जिस एस्टिमेट पर कार्रवाई करनी है",
  },
  widget: {
    markOnly: "भेजा हुआ चिह्नित करें, बिना ईमेल",
    back: "वापस",
    submit: "ईमेल से भेजें",
    sent: "कोटेशन भेजा गया",
    sendNote:
      "ग्राहक को एक लिंक मिलता है, जिससे वह कोटेशन पढ़कर ऑनलाइन स्वीकार या अस्वीकार कर सकता है। इसके बाद इसे बदला नहीं जा सकता।",
  },
  share: {
    emailFailed: "कोटेशन भेजा हुआ चिह्नित है, लेकिन ईमेल नहीं गया। लिंक कॉपी करके खुद भेजें।",
    emailTo: "किसे भेजें",
    viewUrl: "ग्राहक लिंक",
    emailedTo: "भेजा गया",
    emailed:
      "कोटेशन {{email}} पर भेजा गया, ऑनलाइन स्वीकार या अस्वीकार करने के लिंक के साथ।",
    noEmail: "कोई ईमेल नहीं गया। ग्राहक को ऑनलाइन जवाब देना हो तो लिंक कॉपी करें।",
    copyLink: "ग्राहक लिंक कॉपी करें",
    linkCopied: "लिंक कॉपी हुआ",
  },
  email: {
    subject: "{{company}} से कोटेशन {{number}}",
    text: "{{company}} ने आपको कोटेशन {{number}} भेजा है।\n\nइसे पढ़ें और ऑनलाइन स्वीकार या अस्वीकार करें:\n{{url}}",
  },
};
