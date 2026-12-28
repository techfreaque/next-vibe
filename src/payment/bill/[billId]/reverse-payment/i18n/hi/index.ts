import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "सप्लायर भुगतान रिवर्स करें",
  description: "लिखें कि यह भुगतान क्यों सुधारा जा रहा है। मूल एंट्री जर्नल में बनी रहेगी।",
  billId: "बिल संदर्भ",
  entryId: "भुगतान पोस्टिंग संदर्भ",
  date: "रिवर्सल तारीख",
  reason: "रिवर्सल का कारण",
  reasonPlaceholder: "जैसे, बैंक ने ट्रांसफ़र लौटा दिया",
  datePlaceholder: "आज",
  viewBill: "बिल देखें",
  reversal: "रिवर्सल एंट्री",
  originalDate: "भुगतान की तारीख",
  paymentAmount: "भुगतान राशि",
  postingStatus: "पोस्टिंग स्थिति",
  viewReversal: "रिवर्सल एंट्री देखें",
  cancel: "रद्द करें",
  confirmTitle: "इस भुगतान का रिवर्सल पोस्ट करें?",
  confirm: "रिवर्सल पोस्ट करें",
  success: {
    title: "भुगतान रिवर्स हुआ",
    description: "बिल की बाकी राशि में अब रिवर्सल शामिल है।",
  },
  noPayments: "इस दस्तावेज़ में कोई दर्ज भुगतान नहीं है जिसे रद्द किया जा सके।",
  invalidDate: "भुगतान की तारीख से आज तक की कोई तारीख चुनें।",
  noPeriod: "इस तारीख के लिए कोई खुली अकाउंटिंग अवधि नहीं है।",
  invalidPayment: "इस बिल के लिए यह भुगतान रिवर्स नहीं हो सकता।",
  advanceUsed:
    "इस भुगतान का कुछ अतिरिक्त हिस्सा किसी दूसरे बिल पर लग चुका है। पहले उसे रिवर्स करें।",
  invalidLines: "सेव की गई भुगतान लाइनें अधूरी हैं या किसी दूसरी मुद्रा या कंपनी की हैं।",
  errors: {
    unauthorized: {
      title: "अनधिकृत",
      description: "साइन इन ज़रूरी है",
    },
    validation: {
      title: "सत्यापन त्रुटि",
      description: "रिवर्सल की जानकारी सही नहीं है",
    },
    server: {
      title: "सर्वर त्रुटि",
      description: "सर्वर में आंतरिक त्रुटि हुई",
    },
    unknown: {
      title: "अज्ञात त्रुटि",
      description: "एक अज्ञात त्रुटि हुई",
    },
    network: {
      title: "नेटवर्क त्रुटि",
      description: "नेटवर्क त्रुटि हुई",
    },
    forbidden: {
      title: "पहुंच नहीं",
      description: "भुगतान रिवर्स करने के लिए अकाउंटेंट भूमिका चाहिए",
    },
    notFound: {
      title: "नहीं मिला",
      description: "बिल नहीं मिला",
    },
    conflict: {
      title: "टकराव",
      description: "यह भुगतान पहले ही रिवर्स हो चुका है या रिवर्स नहीं हो सकता",
    },
    unsavedChanges: {
      title: "बदलाव सेव नहीं हुए",
      description: "कुछ बदलाव सेव नहीं हुए",
    },
  },
  tags: {
    payment: "भुगतान",
    bill: "सप्लायर बिल",
  },
};
