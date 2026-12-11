import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "सप्लायर बिल रद्द करें",
  titleShort: "बिल रद्द करें",
  description:
    "ऐसा बिल वापस लें जो कभी मंज़ूर नहीं हुआ, जैसे दो बार दर्ज हुआ या गलत ऑर्डर पर बना। यह रद्द के रूप में रिकॉर्ड में रहता है और अब बिल की गई मात्रा में नहीं गिना जाता।",
  billId: "बिल संदर्भ",
  reason: "कारण",
  reasonPlaceholder: "जैसे: दो बार दर्ज हुआ",
  status: "स्थिति",
  voidedAt: "रद्द करने की तारीख",
  cancel: "वापस",
  confirmTitle: "यह बिल रद्द करें?",
  confirm: "बिल रद्द करें",
  viewBill: "बिल पर वापस जाएं",
  notVoidable:
    "सिर्फ ड्राफ्ट और प्राप्त बिल रद्द हो सकते हैं। मंज़ूर बिल को सप्लायर क्रेडिट नोट से ठीक करें।",
  hasPayments: "इस बिल से पहले ही भुगतान जुड़ा है। पहले वह मिलान हटाएं।",
  success: {
    title: "बिल रद्द हुआ",
    description: "ऑर्डर की मात्रा फिर से बिल की जा सकती है।",
  },
  errors: {
    unauthorized: {
      title: "लॉग इन नहीं",
      description: "बिल रद्द करने के लिए लॉग इन करें",
    },
    validation: {
      title: "जानकारी जांचें",
      description: "500 अक्षरों तक का कारण लिखें",
    },
    server: {
      title: "सर्वर त्रुटि",
      description: "बिल रद्द नहीं हुआ। कुछ नहीं बदला।",
    },
    unknown: {
      title: "अज्ञात त्रुटि",
      description: "कुछ गलत हुआ। कुछ नहीं बदला।",
    },
    network: {
      title: "नेटवर्क त्रुटि",
      description: "सर्वर तक नहीं पहुंच सके",
    },
    forbidden: {
      title: "पहुंच नहीं",
      description: "बिल रद्द करने के लिए अकाउंटेंट भूमिका चाहिए",
    },
    notFound: {
      title: "नहीं मिला",
      description: "बिल नहीं मिला",
    },
    conflict: {
      title: "रद्द नहीं हो सकता",
      description: "बिल मंज़ूर, भुगतान किया हुआ या पहले से रद्द है",
    },
    unsavedChanges: {
      title: "बिना सेव बदलाव",
      description: "कुछ बदलाव सेव नहीं हुए",
    },
  },
  tags: {
    payment: "भुगतान",
    bill: "बिल",
  },
  enums: {
    billStatus: {
      DRAFT: "ड्राफ़्ट",
      RECEIVED: "प्राप्त",
      APPROVED: "मंज़ूर",
      PAID: "चुकाया",
      DISPUTED: "विवादित",
      VOIDED: "रद्द",
    },
  },
};
