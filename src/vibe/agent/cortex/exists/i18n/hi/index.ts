/* eslint-disable i18next/no-literal-string */
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { cortex: "Cortex" },
  post: {
    title: "Cortex फ़ाइलें जाँचें",
    description: "जाँचें कि दिए गए Cortex पाथ से कौन-सी फ़ाइलें खोली जा सकती हैं।",
    paths: "फ़ाइल पाथ",
    submit: "फ़ाइलें जाँचें",
    available: "उपलब्ध",
    unavailable: "फ़ाइल उपलब्ध नहीं है",
    success: {
      title: "जाँच पूरी हुई",
      description: "Cortex ने हर पाथ की जाँच की।",
    },
    errors: {
      validation: {
        title: "गलत इनपुट",
        description: "पाथ जाँचें",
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
        title: "एक्सेस नहीं है",
        description: "आप इसे नहीं पढ़ सकते",
      },
      notFound: {
        title: "नहीं मिला",
        description: "इस पाथ पर कुछ नहीं है",
      },
      server: {
        title: "सर्वर एरर",
        description: "कुछ टूट गया",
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
        title: "टकराव",
        description: "वर्शन मेल नहीं खाता",
      },
    },
  },
};
