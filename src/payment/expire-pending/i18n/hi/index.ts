import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "पेंडिंग पेमेंट एक्सपायर करें",
    titleShort: "पेंडिंग एक्सपायर",
    description:
      "जो चेकआउट बहुत देर तक बिना पेमेंट के रहे, उन्हें एक्सपायर्ड मार्क करें, ताकि पेमेंट लिस्ट और फ़नल असली आंकड़े दिखाएं।",
    tag: "पेमेंट",
    container: {
      title: "पेंडिंग पेमेंट एक्सपायर करें",
      description: "कटऑफ़ के बाद भी पेंडिंग चेकआउट का कभी पेमेंट नहीं हुआ",
    },
    fields: {
      olderThanHours: {
        label: "इससे पुराने (घंटे)",
        description: "इतने घंटे से पहले खुले पेंडिंग चेकआउट एक्सपायर होंगे",
      },
      dryRun: {
        label: "ड्राई रन",
        description: "सिर्फ़ गिनें, कुछ न बदलें",
      },
    },
    response: {
      expiredCount: "एक्सपायर्ड चेकआउट",
      dryRun: "ड्राई रन",
    },
    errors: {
      unauthorized: {
        title: "अनधिकृत",
        description: "इसे चलाने के लिए एडमिन के रूप में साइन इन करें",
      },
      forbidden: {
        title: "अनुमति नहीं",
        description: "सिर्फ़ एडमिन पेमेंट एक्सपायर कर सकते हैं",
      },
      server: { title: "सर्वर एरर", description: "पेंडिंग पेमेंट एक्सपायर नहीं हो सके" },
      unknown: { title: "अज्ञात एरर", description: "कुछ गड़बड़ हो गई" },
      validation: { title: "गलत इनपुट", description: "घंटों की संख्या जांचें" },
    },
    success: {
      title: "पेंडिंग पेमेंट एक्सपायर हुए",
      description: "पुराने चेकआउट एक्सपायर्ड मार्क हो गए",
    },
  },
  task: {
    name: "पेंडिंग पेमेंट एक्सपायर करें",
    description: "हर घंटे: 24 घंटे बाद भी पेंडिंग चेकआउट एक्सपायर होते हैं",
  },
};
