import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "फ़ाइल का बदलाव पहले देखें",
    titleShort: "झलक",
    description:
      "दिखाता है कि संपादन, नया टेक्स्ट, हटाना या जगह बदलना Cortex की फ़ाइल में क्या बदलेगा। कुछ भी नहीं बदलता।",
    tags: { cortex: "Cortex" },
    status: { loading: "झलक लोड हो रही है...", done: "झलक तैयार" },
    fields: {
      change: { label: "बदलाव" },
      path: { label: "पाथ" },
      to: { label: "नया पाथ" },
      find: { label: "जो टेक्स्ट बदलना है" },
      replace: { label: "नया टेक्स्ट" },
      replaceAll: { label: "हर जगह बदलें" },
      content: { label: "फ़ाइल का नया टेक्स्ट" },
      recursive: { label: "फ़ोल्डर की सामग्री भी शामिल करें" },
      instanceId: { label: "इंस्टेंस" },
      threadId: { label: "चैट" },
    },
    response: {
      path: { content: "पाथ" },
      files: { content: "फ़ाइलें" },
      fileCount: { content: "फ़ाइलों की संख्या" },
      isNew: { content: "नई फ़ाइल" },
      diff: { content: "बदलाव" },
      instance: { content: "इंस्टेंस" },
      problem: { content: "कुछ क्यों नहीं बदलेगा" },
    },
    modes: {
      edit: "संपादन",
      write: "लिखना",
      delete: "हटाना",
      move: "जगह बदलना",
    },
    submit: "झलक दिखाएँ",
    widget: {
      onInstance: "{{instance}} पर",
      newFile: "नई फ़ाइल",
      unchanged: "टेक्स्ट जैसा है वैसा ही रहेगा।",
      deleteCount: "हटने वाली फ़ाइलें: {{count}}",
      moveCount: "दूसरी जगह जाने वाली फ़ाइलें: {{count}}",
      showAll: "सब दिखाएँ ({{count}})",
      showLess: "कम दिखाएँ",
      more: "{{count}} और फ़ाइलें यहाँ नहीं दिखाई गई हैं।",
      adjust: "बदलें",
      hide: "फ़ील्ड छिपाएँ",
      failed: "झलक लोड नहीं हो सकी। नीचे के फ़ील्ड दिखाते हैं कि क्या माँगा गया था।",
    },
    problems: {
      unreachable:
        "फ़ाइल {{instance}} पर है और उस इंस्टेंस ने उसकी सामग्री नहीं भेजी। बदलाव यहाँ नहीं दिख सकता। मंज़ूरी देने पर वह वहाँ फिर भी हो जाएगा।",
      missing: "यह फ़ाइल मौजूद नहीं है। मंज़ूरी देने पर कुछ नहीं बदलेगा।",
      noMatch: "जो टेक्स्ट बदलना है, वह फ़ाइल में नहीं है। मंज़ूरी देने पर कुछ नहीं बदलेगा।",
      notUnique:
        "बदला जाने वाला टेक्स्ट फ़ाइल में एक से ज़्यादा बार है। मंज़ूरी देने पर कुछ नहीं बदलेगा।",
      needsRecursive:
        "यह फ़ोल्डर है और इसकी सामग्री शामिल नहीं की गई। मंज़ूरी देने पर कुछ नहीं हटेगा।",
      targetTaken: "नई जगह पर पहले से कुछ है। मंज़ूरी देने पर कुछ नहीं हिलेगा।",
    },
    errors: {
      validation: { title: "सत्यापन त्रुटि", description: "झलक लोड नहीं हो सकी।" },
      network: { title: "नेटवर्क त्रुटि", description: "झलक लोड नहीं हो सकी।" },
      unauthorized: { title: "अनधिकृत", description: "झलक लोड नहीं हो सकी।" },
      forbidden: { title: "निषिद्ध", description: "झलक लोड नहीं हो सकी।" },
      notFound: { title: "नहीं मिला", description: "झलक लोड नहीं हो सकी।" },
      server: { title: "सर्वर त्रुटि", description: "झलक लोड नहीं हो सकी।" },
      unknown: { title: "अज्ञात त्रुटि", description: "झलक लोड नहीं हो सकी।" },
      unsavedChanges: {
        title: "असहेजे गए परिवर्तन",
        description: "झलक लोड नहीं हो सकी।",
      },
      conflict: { title: "संघर्ष", description: "झलक लोड नहीं हो सकी।" },
    },
    success: { title: "झलक तैयार", description: "कुछ भी नहीं बदला गया" },
  },
};
