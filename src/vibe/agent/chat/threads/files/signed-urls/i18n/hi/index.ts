import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "AI",
  tags: {
    files: "फ़ाइलें",
  },
  post: {
    title: "साइन की गई फ़ाइल लिंक",
    description:
      "चैट फ़ाइलों के लिए कम समय वाली लिंक, उन मीडिया प्लेयर और डाउनलोड के लिए जो आपका लॉगिन साथ नहीं भेज सकते।",
    container: {
      title: "साइन की गई फ़ाइल लिंक",
      description:
        "चैट फ़ाइलों के लिए कम समय वाली लिंक, उन मीडिया प्लेयर और डाउनलोड के लिए जो आपका लॉगिन साथ नहीं भेज सकते।",
    },
    paths: {
      label: "फ़ाइल पाथ",
      description: "पेज पर दिख रही चैट फ़ाइलों के स्टोरेज पाथ।",
    },
    response: {
      urls: "साइन की गई लिंक",
    },
    success: {
      title: "लिंक तैयार",
      description: "हर लिंक 1 घंटे तक चलती है।",
    },
    errors: {
      validation: {
        title: "अमान्य अनुरोध",
        description: "1 से 50 फ़ाइल पाथ भेजें।",
      },
      network: {
        title: "कनेक्शन टूट गया",
        description: "अपना कनेक्शन जांचें और फिर कोशिश करें।",
      },
      unauthorized: {
        title: "साइन इन नहीं है",
        description: "पेज रीलोड करें और फिर कोशिश करें।",
      },
      forbidden: {
        title: "पहुंच नहीं",
        description: "आप ये फ़ाइलें नहीं खोल सकते।",
      },
      notFound: {
        title: "नहीं मिला",
        description: "ये फ़ाइलें अब मौजूद नहीं हैं।",
      },
      server: {
        title: "सर्वर त्रुटि",
        description: "लिंक नहीं बन सकीं। फिर कोशिश करें।",
      },
      unknown: {
        title: "अज्ञात त्रुटि",
        description: "कुछ गड़बड़ हुई। फिर कोशिश करें।",
      },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "पहले अपने बदलाव सेव करें।",
      },
      conflict: {
        title: "टकराव",
        description: "पेज रीलोड करें और फिर कोशिश करें।",
      },
    },
  },
};
