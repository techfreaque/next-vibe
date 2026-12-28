import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "भुगतान रद्द करें",
  description:
    "जब पैसा वापस चला गया हो या भुगतान गलती से दर्ज हुआ हो। इसके बाद बिल फिर से बकाया हो जाता है। खातों में दोनों प्रविष्टियां रहती हैं।",
  invoiceId: "इनवॉइस रेफ़रेंस",
  entryId: "प्रविष्टि",
  date: "किस तारीख से रद्द",
  reason: "क्यों?",
  reasonPlaceholder: "जैसे, बैंक ने यह पेमेंट लौटा दिया",
  datePlaceholder: "आज",
  viewInvoice: "इनवॉइस देखें",
  reversal: "उल्टी प्रविष्टि",
  originalDate: "भुगतान की तारीख",
  receiptAmount: "राशि",
  postingStatus: "पोस्टिंग स्टेटस",
  viewReversal: "उल्टी प्रविष्टि देखें",
  cancel: "रद्द करें",
  confirmTitle: "यह भुगतान रद्द करें?",
  confirm: "भुगतान रद्द करें",
  success: {
    title: "भुगतान रद्द हुआ",
    description: "बिल फिर से बकाया है।",
  },
  noPayments: "इस दस्तावेज़ में कोई दर्ज भुगतान नहीं है जिसे रद्द किया जा सके।",
  invalidDate: "मूल रसीद की तारीख़ से आज तक की कोई तारीख़ डालें।",
  noPeriod: "इस तारीख़ के लिए कोई खुली अकाउंटिंग अवधि नहीं है।",
  invalidReceipt: "इस इनवॉइस के लिए यह रसीद उलटी नहीं जा सकती।",
  advanceUsed:
    "इस भुगतान की अतिरिक्त राशि का कुछ हिस्सा पहले ही किसी दूसरे इनवॉइस पर लगाया जा चुका है। पहले उसे वापस लें।",
  invalidLines: "सेव की गई रसीद लाइनें अधूरी हैं या किसी दूसरी करेंसी या कंपनी की हैं।",
  errors: {
    unauthorized: {
      title: "अनधिकृत",
      description: "ऑथेंटिकेशन ज़रूरी है",
    },
    validation: {
      title: "वैलिडेशन एरर",
      description: "पेमेंट पैरामीटर गलत हैं",
    },
    server: {
      title: "सर्वर एरर",
      description: "आंतरिक सर्वर एरर हुआ",
    },
    unknown: {
      title: "अज्ञात एरर",
      description: "कोई अज्ञात एरर हुआ",
    },
    network: {
      title: "नेटवर्क एरर",
      description: "नेटवर्क एरर हुआ",
    },
    forbidden: {
      title: "प्रतिबंधित",
      description: "एक्सेस नहीं मिला",
    },
    notFound: {
      title: "नहीं मिला",
      description: "इनवॉइस नहीं मिला",
    },
    conflict: {
      title: "टकराव",
      description: "इनवॉइस पहले ही चुकाया या रद्द हो चुका है",
    },
    unsavedChanges: {
      title: "बिना सेव बदलाव",
      description: "कुछ बदलाव सेव नहीं हुए हैं",
    },
  },
  tags: { payment: "पेमेंट", invoice: "इनवॉइस" },
};
