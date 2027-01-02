import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  delete: {
    title: "हटाएँ",
    titleShort: "फ़ाइल हटाएँ",
    description:
      "फ़ाइल या फ़ोल्डर को ट्रैश में डालता है, जहाँ से उसे वापस लाया जा सकता है। स्किल और जुड़ी हुई मशीन की फ़ाइलें हमेशा के लिए हट जाती हैं।",
    dynamicTitle: "{{path}} हटाया गया",
    plannedTitle: "{{path}} हटाएँ",
    status: {
      loading: "हटा रहे हैं...",
      done: "हटा दिया",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "पाथ",
        description:
          "सटीक Cortex पाथ। पाथ, Cortex लिंक या मीडिया URL जाँचने के लिए पहले cortex-preview में change=delete चुनें।",
      },
      recursive: {
        label: "अंदर का सब कुछ भी",
        description: "अंदर की हर चीज़ भी हटाएँ",
      },
    },
    submitButton: {
      preview: "मिटाने से पहले जाँचें",
      label: "हटाएँ",
      loadingText: "हटा रहे हैं...",
    },
    response: {
      path: { content: "पाथ" },
      usedIn: { content: "अब भी यहाँ लिंक है" },
      nodesDeleted: { text: "हटाए गए" },
    },
    errors: {
      invalidPath:
        "यह पथ मान्य नहीं है। जिस आइटम को हटाना है, उसका सही पथ {{listTool}} से ढूँढें।",
      recursiveRequired:
        "फ़ोल्डर हटाने पर उसके अंदर की सामग्री भी हटती है। recursive को true तभी करें जब आप अंदर की सारी सामग्री हटाना चाहते हों।",
      validation: { title: "गलत इनपुट", description: "पाथ जाँचें" },
      network: { title: "ऑफ़लाइन", description: "सर्वर तक नहीं पहुँच पा रहे" },
      unauthorized: { title: "लॉग इन नहीं हैं", description: "पहले लॉग इन करें" },
      rootFolder:
        "{{path}} मुख्य फ़ोल्डर है और यह बना रहेगा। इसके अंदर की फ़ाइलें और फ़ोल्डर डिलीट करें, {{listTool}} उन्हें दिखाता है।",
      readOnly:
        "{{path}} सिर्फ़ पढ़ने के लिए है, इसे डिलीट नहीं किया जा सकता। सिर्फ़ आपकी यादों और दस्तावेज़ों की फ़ाइलें और फ़ोल्डर डिलीट हो सकते हैं।",
      forbidden: { title: "एक्सेस नहीं है", description: "इसे हटाया नहीं जा सकता" },
      notFoundAt:
        "{{path}} पर कुछ नहीं है। cortex-list से उसका फ़ोल्डर देखें और वहाँ से मिला पथ इस्तेमाल करें।",
      notFoundSimilar: "{{path}} पर कुछ नहीं है। मिलते-जुलते पाथ: {{paths}}",
      notFound: { title: "नहीं मिला", description: "इस पाथ पर कुछ नहीं है" },
      server: { title: "सर्वर एरर", description: "कुछ टूट गया" },
      unknown: { title: "एरर", description: "कुछ गड़बड़ हो गई" },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "पहले सेव करें या छोड़ दें",
      },
      conflict: {
        title: "खाली नहीं है",
        description: 'फ़ोल्डर में सामान है। "अंदर का सब कुछ भी" चुनें',
      },
    },
    success: {
      title: "हटा दिया",
      description: "ट्रैश में है",
    },
  },
};
