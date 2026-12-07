import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "कोटेशन",
  tags: {
    payment: "भुगतान",
    estimate: "कोटेशन",
  },
  post: {
    title: "कोटेशन स्वीकार करें",
    titleShort: "कोटेशन स्वीकार करें",
    description: "पूरा नाम लिखकर कोटेशन स्वीकार करें। इससे ऑर्डर पक्का होता है।",
    response: {
      status: "स्थिति",
      acceptedName: "स्वीकार किया",
      acceptedAt: "स्वीकार करने की तारीख",
      orderNumber: "ऑर्डर नंबर",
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
      declined: "यह कोटेशन अस्वीकार हो चुका है, अब इसे स्वीकार नहीं किया जा सकता।",
      expired: "इस कोटेशन की वैधता खत्म हो गई है, अब इसे स्वीकार नहीं किया जा सकता।",
    },
    success: {
      title: "कोटेशन स्वीकार हुआ",
      description: "धन्यवाद। आपका ऑर्डर पक्का हो गया है।",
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
  name: {
    label: "आपका पूरा नाम",
    description: "यह नाम इस कोटेशन पर आपके हस्ताक्षर माना जाएगा",
    placeholder: "राहुल शर्मा",
  },
  confirmTerms: {
    label: "मैं कोटेशन और उसकी शर्तें स्वीकार करता/करती हूँ",
    description: "स्वीकार करते ही दिखाए गए दामों पर ऑर्डर पक्का होता है",
  },
  widget: {
    intro:
      "हस्ताक्षर के तौर पर अपना पूरा नाम लिखें। स्वीकार करते ही दिखाए गए दामों पर ऑर्डर पक्का होता है।",
    submit: "स्वीकार करें और ऑर्डर दें",
    cancel: "वापस",
    doneTitle: "कोटेशन स्वीकार हुआ",
    doneBy: "{{name}} ने {{date}} को स्वीकार किया। धन्यवाद।",
    doneDescription: "धन्यवाद। आपका ऑर्डर पक्का हो गया है।",
    orderNumber: "ऑर्डर नंबर: {{number}}",
  },
};
