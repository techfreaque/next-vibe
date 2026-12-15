import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { payment: "भुगतान", invoice: "इनवॉइस" },
  invoiceId: {
    label: "इनवॉइस",
    description: "वह इनवॉइस जिसे ग्राहक के अग्रिम से चुकाया जाएगा",
  },
  amount: {
    label: "समायोजित राशि",
    description:
      "खाली छोड़ें, तो इनवॉइस और अग्रिम जितना अनुमति दें उतना समायोजित होगा।",
    placeholder: "0.00",
  },
  appliedAt: { label: "तारीख", description: "समायोजन की पोस्टिंग तारीख" },
  response: {
    currency: "मुद्रा",
    openAmount: "बकाया",
    availableAdvance: "ग्राहक का बचा अग्रिम",
    hasCustomer: "ग्राहक जुड़ा है",
    appliedAmount: "समायोजित",
  },
  get: {
    title: "ग्राहक अग्रिम",
    titleShort: "अग्रिम",
    description: "इस इनवॉइस की बकाया राशि और ग्राहक का बचा हुआ अग्रिम।",
    success: { title: "अग्रिम लोड हुआ", description: "ग्राहक अग्रिम लोड हुआ" },
  },
  post: {
    title: "ग्राहक अग्रिम समायोजित करें",
    titleShort: "अग्रिम समायोजित करें",
    description:
      "यह इनवॉइस उस पैसे से चुकाएं जो ग्राहक ने पहले दिया था या पिछले इनवॉइस पर ज़्यादा चुकाया था।",
    success: {
      title: "अग्रिम समायोजित हुआ",
      description: "इनवॉइस ग्राहक के अग्रिम से चुकाया गया",
    },
  },
  errors: {
    requestKeyConflict: "यह कुंजी पहले से किसी दूसरे अनुरोध की है।",
    validation: { title: "इनपुट जांचें", description: "कुछ फ़ील्ड सही नहीं हैं" },
    network: { title: "नेटवर्क त्रुटि", description: "अपना कनेक्शन जांचें" },
    unauthorized: {
      title: "साइन इन नहीं है",
      description: "इनवॉइस संभालने के लिए साइन इन करें",
    },
    forbidden: {
      title: "पहुंच नहीं",
      description: "इस इनवॉइस को संभालने की अनुमति चाहिए",
    },
    notFound: { title: "इनवॉइस नहीं मिला", description: "यह इनवॉइस मौजूद नहीं है" },
    server: { title: "सर्वर त्रुटि", description: "अग्रिम समायोजित नहीं हो सका" },
    unknown: { title: "अज्ञात त्रुटि", description: "एक अनपेक्षित त्रुटि हुई" },
    unsavedChanges: {
      title: "बिना सहेजे बदलाव",
      description: "आपके बदलाव सहेजे नहीं गए हैं",
    },
    conflict: {
      title: "इनवॉइस चुकाया नहीं जा सकता",
      description: "अग्रिम सिर्फ़ उन खुले इनवॉइस पर लगता है जिन पर राशि बकाया हो",
    },
    amountPrecision: "अधिकतम दो दशमलव अंकों वाली धनात्मक राशि दर्ज करें।",
    ledgerRequired:
      "अग्रिम सिर्फ़ उन इनवॉइस पर चलता है जो किसी कंपनी के बहीखाते से जुड़े हों।",
    notOpen: "अग्रिम सिर्फ़ उन खुले इनवॉइस पर लगता है जिन पर राशि बकाया हो।",
    noCustomer: "इस इनवॉइस में कोई ग्राहक नहीं है। पहले कोई संपर्क जोड़ें।",
    noAdvance: "इस ग्राहक के पास इस मुद्रा में कोई अग्रिम नहीं बचा।",
    moreThanOpen: "राशि इनवॉइस की बकाया राशि से ज़्यादा है।",
    moreThanAdvance: "राशि ग्राहक के बचे अग्रिम से ज़्यादा है।",
    advanceAccount:
      "इस कंपनी में ग्राहक अग्रिम का कोई सक्रिय खाता नहीं है। ग्राहकों से मिला अग्रिम प्रकार का खाता जोड़ें।",
    issuancePosting:
      "अग्रिम समायोजित करने से पहले इनवॉइस की प्राप्य राशि पोस्ट होनी चाहिए।",
    posting: "तारीख, खुली लेखा अवधि और खाते जांचें।",
  },
  widget: {
    loading: "इनवॉइस लोड हो रहा है…",
    back: "वापस",
    details: "अग्रिम समायोजित करें",
    submit: "अग्रिम समायोजित करें",
    applied: "{{amount}} समायोजित। {{open}} अभी बकाया।",
    settled: "इनवॉइस अग्रिम से चुका दिया गया।",
    open: "बकाया: {{amount}}",
    available: "बचा अग्रिम: {{amount}}",
    noAdvanceTitle: "समायोजित करने को कोई अग्रिम नहीं",
    noAdvanceMessage:
      "जब ग्राहक इनवॉइस से ज़्यादा चुकाए, तो भुगतान दर्ज करते समय अतिरिक्त राशि को ग्राहक अग्रिम रखने वाला विकल्प चुनें।",
    apply: "अग्रिम समायोजित करें",
    viewInvoice: "इनवॉइस देखें",
    retry: "फिर कोशिश करें",
  },
  enums: {
    invoiceStatus: {
      draft: "ड्राफ़्ट",
      open: "खुला",
      paid: "चुकाया गया",
      void: "रद्द",
      uncollectible: "वसूली नामुमकिन",
    },
  },
  requestKey: {
    label: "अनुरोध कुंजी",
    description:
      "दोबारा भेजने पर वही कुंजी दें, ताकि बुकिंग दो बार न हो। अगले अनुरोध के लिए नई कुंजी दें।",
  },
};
