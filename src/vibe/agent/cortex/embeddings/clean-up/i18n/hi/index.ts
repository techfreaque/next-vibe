import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "खोज प्रविष्टियाँ साफ़ करें",
    titleShort: "सफ़ाई",
    description:
      "Cortex की वे खोज प्रविष्टियाँ गिनें या हटाएँ जिनकी चैट, फ़ाइल, स्किल या कार्य अब मौजूद नहीं है।",
    status: { loading: "चल रहा है...", done: "हो गया" },
    tags: { cortex: "Cortex" },
    fields: {
      dryRun: {
        label: "केवल गिनें",
        description: "दिखाता है कि क्या हटेगा, बदलता कुछ नहीं। हटाने के लिए बंद करें।",
      },
    },
    submitButton: { label: "शुरू करें", loadingText: "चल रहा है..." },
    response: {
      done: "हटाया गया",
      counted: "गिना गया, कुछ नहीं हटाया गया",
      chats: "हटाई गई चैट",
      uploads: "हटाई गई फ़ाइलें",
      results: "हटाए गए खोज और जनरेशन संदेश",
      skills: "हटाई गई स्किल",
      tasks: "हटाए गए कार्य",
      renamed: "चैट के आज के नाम पर लाई गईं",
      earlierNames: "पुराने नाम वाली दोहरी प्रविष्टियाँ",
      unsure: "रखी गईं: अनिश्चित या अब भी ज़रूरी",
    },
    errors: {
      validation: {
        title: "गलत इनपुट",
        description: "अमान्य रिक्वेस्ट",
      },
      network: {
        title: "ऑफ़लाइन",
        description: "सर्वर तक नहीं पहुँच पा रहे",
      },
      unauthorized: {
        title: "लॉग इन नहीं हैं",
        description: "पहले लॉग इन करें",
      },
      forbidden: {
        title: "सिर्फ़ एडमिन",
        description: "एडमिन एक्सेस चाहिए",
      },
      notFound: {
        title: "नहीं मिला",
        description: "रिसोर्स नहीं मिला",
      },
      server: {
        title: "सर्वर एरर",
        description: "एम्बेडिंग सर्विस फ़ेल हो गई",
      },
      unknown: {
        title: "एरर",
        description: "कुछ गड़बड़ हो गई",
      },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "पहले सेव करें या छोड़ दें",
      },
      conflict: {
        title: "पहले से चल रहा है",
        description: "सफ़ाई पहले से चल रही है",
      },
    },
    success: {
      title: "हो गया",
      description:
        "Cortex की वे खोज प्रविष्टियाँ गिनें या हटाएँ जिनकी चैट, फ़ाइल, स्किल या कार्य अब मौजूद नहीं है।",
    },
  },
};
