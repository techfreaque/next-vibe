import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "पिछले मेमोरी रन ने क्या किया",
    titleShort: "पिछला मेमोरी रन",
    description:
      "पिछली बार AI ने क्या पढ़ा और आपकी यादों में क्या बदला। सब कुछ वापस लिया जा सकता है।",
    tags: { cortex: "Cortex" },
    status: { loading: "लोड हो रहा है...", done: "लोड हो गया" },
    response: { last: { content: "पिछला रन" } },
    none: "अभी तक किसी मेमोरी रन ने कुछ नहीं पढ़ा।",
    errors: {
      validation: {
        title: "सत्यापन त्रुटि",
        description: "पिछला मेमोरी रन लोड नहीं हो सका।",
      },
      network: {
        title: "नेटवर्क त्रुटि",
        description: "पिछला मेमोरी रन लोड नहीं हो सका।",
      },
      unauthorized: {
        title: "अनधिकृत",
        description: "पिछला मेमोरी रन लोड नहीं हो सका।",
      },
      forbidden: {
        title: "निषिद्ध",
        description: "पिछला मेमोरी रन लोड नहीं हो सका।",
      },
      notFound: {
        title: "नहीं मिला",
        description: "पिछला मेमोरी रन लोड नहीं हो सका।",
      },
      server: {
        title: "सर्वर त्रुटि",
        description: "पिछला मेमोरी रन लोड नहीं हो सका।",
      },
      unknown: {
        title: "अज्ञात त्रुटि",
        description: "पिछला मेमोरी रन लोड नहीं हो सका।",
      },
      unsavedChanges: {
        title: "असहेजे गए परिवर्तन",
        description: "पिछला मेमोरी रन लोड नहीं हो सका।",
      },
      conflict: {
        title: "संघर्ष",
        description: "पिछला मेमोरी रन लोड नहीं हो सका।",
      },
    },
    success: {
      title: "लोड हो गया",
      description:
        "पिछली बार AI ने क्या पढ़ा और आपकी यादों में क्या बदला। सब कुछ वापस लिया जा सकता है।",
    },
  },
  post: {
    title: "यादें व्यवस्थित करें",
    titleShort: "मेमोरी रन",
    description:
      "व्यक्ति की चैट और फ़ाइलों में जो नया है उसे पढ़ता है और उनकी यादें अपडेट करता है। यह उनके तय समय वाले टास्क के रूप में चलता है।",
    favoriteId: "मॉडल वाला पसंदीदा",
    subFolderId: "रन की चैट के लिए फ़ोल्डर",
    text: "रन ने क्या बताया",
    creditCost: "खर्च हुए क्रेडिट",
    memoryRun: "क्या पढ़ा और क्या बदला",
    failed: "मेमोरी रन पूरा नहीं हुआ।",
    taskOnly:
      "मेमोरी रन सिर्फ़ अपने टास्क से शुरू होता है: तय समय पर, या जब आप खुद टास्क चलाते हैं।",
    done: "मेमोरी रन पूरा हुआ",
  },
};
