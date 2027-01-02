import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  lineShape: {
    positionNumber: "क्रमांक",
    section: "खंड",
    unit: "इकाई",
  },
  category: "कोटेशन",
  tags: {
    payment: "भुगतान",
    estimate: "कोटेशन",
  },
  get: {
    title: "आपका कोटेशन",
    titleShort: "कोटेशन",
    description: "कोटेशन पढ़ें और ऑनलाइन स्वीकार या अस्वीकार करें",
    response: {
      id: "कोटेशन ID",
      estimateNumber: "कोटेशन नंबर",
      status: "स्थिति",
      canRespond: "आपके जवाब का इंतज़ार",
      companyName: "भेजने वाला",
      companyEmail: "संपर्क ईमेल",
      customerName: "किसके लिए",
      title: "विषय",
      currency: "मुद्रा",
      validUntil: "मान्य तिथि तक",
      sentAt: "भेजा गया",
      notes: "नोट",
      terms: "शर्तें",
      subtotal: "कर से पहले राशि",
      taxAmount: "GST",
      total: "कुल",
      acceptedName: "स्वीकार किया",
      acceptedAt: "स्वीकार करने की तारीख",
      declineReason: "अस्वीकार करने का कारण",
      declinedAt: "अस्वीकार करने की तारीख",
      lineId: "लाइन ID",
      lineDescription: "विवरण",
      quantity: "मात्रा",
      unitPrice: "इकाई मूल्य",
      taxRate: "कर दर",
      lineTotal: "राशि",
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
    },
    success: {
      title: "कोटेशन",
      description: "आपका कोटेशन",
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
  widget: {
    submit: "कोटेशन खोलें",
    quote: "कोटेशन",
    preparedFor: "किसके लिए:",
    respondHint:
      "ऑर्डर पक्का करने के लिए कोटेशन स्वीकार करें, या अस्वीकार करें और कारण बताएँ।",
    accept: "कोटेशन स्वीकार करें",
    decline: "अस्वीकार करें",
    accepted: "आपने यह कोटेशन स्वीकार किया।",
    acceptedBy: "{{name}} ने {{date}} को स्वीकार किया।",
    declined: "आपने यह कोटेशन अस्वीकार किया।",
    declinedOn: "{{date}} को अस्वीकार किया गया।",
    expired: "इस कोटेशन की वैधता खत्म हो गई है।",
    expiredContact: "नया कोटेशन चाहिए? {{email}} पर लिखें।",
  },
};
