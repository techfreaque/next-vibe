import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "कोटेशन",
  tags: {
    payment: "भुगतान",
    estimate: "कोटेशन",
  },
  post: {
    title: "कोटेशन अस्वीकार करें",
    titleShort: "कोटेशन अस्वीकार करें",
    description: "कोटेशन अस्वीकार करें और विक्रेता को कारण बताएँ",
    response: {
      status: "स्थिति",
      declineReason: "कारण",
      declinedAt: "अस्वीकार करने की तारीख",
    },
    errors: {
      unauthorized: {
        title: "साइन इन ज़रूरी है",
        description: "इस काम के लिए साइन इन करना होगा",
      },
      validation: {
        title: "जानकारी जाँचें",
        description: "कुछ फ़ील्ड खाली हैं या सही नहीं हैं",
      },
      server: {
        title: "सर्वर त्रुटि",
        description: "हमारी तरफ़ कुछ गड़बड़ हुई। 1 मिनट बाद फिर कोशिश करें",
      },
      unknown: {
        title: "अज्ञात त्रुटि",
        description: "कुछ अनपेक्षित हुआ",
      },
      network: {
        title: "कनेक्शन की समस्या",
        description: "इंटरनेट कनेक्शन जाँचें और फिर कोशिश करें",
      },
      forbidden: {
        title: "लिंक मान्य नहीं है",
        description: "कोटेशन का यह लिंक गलत या अधूरा है। ईमेल वाला लिंक इस्तेमाल करें",
      },
      notFound: {
        title: "कोटेशन नहीं मिला",
        description: "यह कोटेशन मौजूद नहीं है या अभी भेजा नहीं गया",
      },
      conflict: {
        title: "कोटेशन का जवाब दिया जा चुका है",
        description: "इस कोटेशन में अब बदलाव नहीं हो सकता",
      },
      unsavedChanges: {
        title: "बदलाव सेव नहीं हुए",
        description: "कुछ बदलाव अभी सेव नहीं हुए हैं",
      },
      accepted:
        "यह कोटेशन पहले ही स्वीकार हो चुका है। ऑर्डर बदलने के लिए विक्रेता से संपर्क करें।",
      expired: "इस कोटेशन की वैधता खत्म हो चुकी है। इसे अस्वीकार करने की ज़रूरत नहीं।",
    },
    success: {
      title: "कोटेशन अस्वीकार हुआ",
      description: "बताने के लिए धन्यवाद।",
    },
  },
  estimateId: {
    label: "कोटेशन",
    description: "यह लिंक जो कोटेशन खोलता है",
  },
  token: {
    label: "एक्सेस कोड",
    description: "कोटेशन ईमेल के लिंक में दिया कोड",
  },
  reason: {
    label: "आप क्यों अस्वीकार कर रहे हैं?",
    description: "छोटा सा कारण विक्रेता को बेहतर ऑफ़र देने में मदद करता है",
    placeholder: "कीमत हमारे बजट से ज़्यादा है",
  },
  widget: {
    intro: "छोटे में कारण बताएँ। विक्रेता आपका जवाब तुरंत देखेगा।",
    submit: "कोटेशन अस्वीकार करें",
    cancel: "वापस",
    doneTitle: "कोटेशन अस्वीकार हुआ",
    doneDescription: "बताने के लिए धन्यवाद। विक्रेता आपका कारण देख सकता है।",
  },
};
