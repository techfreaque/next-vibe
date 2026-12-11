import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "भुगतान",
    bill: "सप्लायर बिल",
  },
  billId: {
    label: "बिल",
    description: "वह बिल जिसे सप्लायर के पास जमा एडवांस से चुकाया जाएगा",
  },
  amount: {
    label: "लगाई जाने वाली राशि",
    description: "खाली छोड़ें तो बिल और एडवांस जितना अनुमति दें उतना लगेगा।",
    placeholder: "0.00",
  },
  appliedAt: {
    label: "तारीख",
    description: "सेटलमेंट की पोस्टिंग तारीख",
  },
  response: {
    currency: "मुद्रा",
    openAmount: "बाकी",
    availableAdvance: "सप्लायर के पास बचा एडवांस",
    hasSupplier: "सप्लायर जुड़ा है",
    appliedAmount: "लगाया गया",
  },
  get: {
    title: "सप्लायर एडवांस",
    titleShort: "एडवांस",
    description:
      "इस बिल की बाकी राशि और वह एडवांस जो सप्लायर के पास अभी भी आपका है।",
    success: {
      title: "एडवांस लोड हुआ",
      description: "सप्लायर एडवांस लोड हुआ",
    },
  },
  post: {
    title: "सप्लायर एडवांस लगाएं",
    titleShort: "एडवांस लगाएं",
    description:
      "यह बिल उस पैसे से चुकाएं जो आपने सप्लायर को पहले दिया या किसी पिछले बिल पर ज़्यादा भेजा।",
    success: {
      title: "एडवांस लगा दिया",
      description: "बिल सप्लायर एडवांस से चुका दिया गया",
    },
  },
  errors: {
    requestKeyConflict: "यह कुंजी पहले से किसी दूसरे अनुरोध की है।",
    validation: {
      title: "इनपुट जांचें",
      description: "कुछ फ़ील्ड सही नहीं हैं",
    },
    network: {
      title: "नेटवर्क त्रुटि",
      description: "अपना कनेक्शन जांचें",
    },
    unauthorized: {
      title: "साइन इन नहीं है",
      description: "बिल संभालने के लिए साइन इन करें",
    },
    forbidden: {
      title: "पहुंच नहीं",
      description: "बिल चुकाने के लिए अकाउंटेंट भूमिका चाहिए",
    },
    notFound: {
      title: "बिल नहीं मिला",
      description: "यह बिल मौजूद नहीं है",
    },
    server: {
      title: "सर्वर त्रुटि",
      description: "एडवांस नहीं लगाया जा सका",
    },
    unknown: {
      title: "अज्ञात त्रुटि",
      description: "एक अनपेक्षित त्रुटि हुई",
    },
    unsavedChanges: {
      title: "बदलाव सेव नहीं हुए",
      description: "आपके कुछ बदलाव सेव नहीं हुए",
    },
    conflict: {
      title: "बिल नहीं चुकाया जा सकता",
      description: "एडवांस सिर्फ़ उन स्वीकृत बिलों पर लगता है जिनमें राशि बाकी हो",
    },
    amountPrecision: "दो दशमलव स्थानों तक की धनात्मक राशि डालें।",
    notOpen: "एडवांस सिर्फ़ उन स्वीकृत बिलों पर लगता है जिनमें राशि बाकी हो।",
    noSupplier: "इस बिल में कोई सप्लायर नहीं है। पहले सप्लायर जोड़ें।",
    noAdvance: "इस मुद्रा में इस सप्लायर के पास आपका कोई एडवांस नहीं है।",
    moreThanOpen: "राशि बिल की बाकी राशि से ज़्यादा है।",
    moreThanAdvance: "राशि सप्लायर के पास बचे एडवांस से ज़्यादा है।",
    advanceAccount:
      "इस कंपनी में सप्लायर एडवांस का कोई सक्रिय खाता नहीं है। सप्लायर को दिए एडवांस प्रकार का खाता जोड़ें।",
    approvalPosting: "एडवांस लगाने से पहले बिल की देनदारी पोस्ट होनी चाहिए।",
    posting: "तारीख, खुली अकाउंटिंग अवधि और पोस्टिंग खाते जांचें।",
  },
  widget: {
    loading: "बिल लोड हो रहा है…",
    back: "वापस",
    details: "एडवांस लगाएं",
    submit: "एडवांस लगाएं",
    applied: "{{amount}} लगाया गया। {{open}} अभी बाकी है।",
    settled: "बिल एडवांस से चुका दिया गया।",
    open: "बाकी: {{amount}}",
    available: "बचा एडवांस: {{amount}}",
    noAdvanceTitle: "लगाने के लिए कोई एडवांस नहीं",
    noAdvanceMessage:
      "जब आप सप्लायर को बिल से ज़्यादा भुगतान करें, तो भुगतान दर्ज करते समय अतिरिक्त राशि को एडवांस के रूप में रखने का विकल्प चुनें।",
    apply: "एडवांस लगाएं",
    viewBill: "बिल देखें",
    retry: "फिर कोशिश करें",
  },
  enums: {
    billStatus: {
      DRAFT: "ड्राफ़्ट",
      RECEIVED: "प्राप्त",
      APPROVED: "स्वीकृत",
      PAID: "भुगतान हो गया",
      DISPUTED: "विवादित",
      VOIDED: "रद्द",
    },
  },
  requestKey: {
    label: "अनुरोध कुंजी",
    description:
      "दोबारा भेजने पर वही कुंजी दें, ताकि बुकिंग दो बार न हो। अगले अनुरोध के लिए नई कुंजी दें।",
  },
};
