import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "चैट",
  tags: {
    favorites: "पसंदीदा",
  },
  post: {
    title: "पसंदीदा जोड़ें",
    titleShort: "जोड़ें",
    description: "एक ही रिक्वेस्ट में कई पसंदीदा जोड़ें",
    favorites: {
      label: "पसंदीदा",
      description:
        "हर पसंदीदा के लिए एक एंट्री: skill या skill__variant ID और चाहें तो मॉडल चुनें",
    },
    errors: {
      validation: {
        title: "गलत रिक्वेस्ट",
        description: "पसंदीदा जांचें और फिर कोशिश करें",
      },
      network: {
        title: "कनेक्शन की गड़बड़ी",
        description: "आपके पसंदीदा नहीं जुड़े। फिर कोशिश करें",
      },
      unauthorized: {
        title: "साइन इन करें",
        description: "पसंदीदा जोड़ने के लिए साइन इन करें",
      },
      forbidden: {
        title: "अनुमति नहीं",
        description: "आप ये पसंदीदा नहीं जोड़ सकते",
      },
      notFound: {
        title: "Skill नहीं मिला",
        description: "इनमें से एक skill अब मौजूद नहीं है",
      },
      server: {
        title: "कुछ गलत हो गया",
        description: "आपके पसंदीदा नहीं जुड़े। फिर कोशिश करें",
      },
      unknown: {
        title: "अनचाही गड़बड़ी",
        description: "कुछ अनचाहा हुआ। फिर कोशिश करें",
      },
      unsavedChanges: {
        title: "बिना सेव बदलाव",
        description: "आपके बदलाव अभी सेव नहीं हुए",
      },
      conflict: {
        title: "पहले से जुड़े",
        description: "ये पसंदीदा बदल गए। रीफ़्रेश करके फिर कोशिश करें",
      },
    },
    widget: {
      submit: "पसंदीदा जोड़ें",
      summary: "{{created}} जोड़े गए, {{failed}} नहीं जुड़े",
      created: "जोड़े गए",
      failed: "नहीं जुड़े",
    },
    success: {
      title: "पसंदीदा जुड़ गए",
      description: "आपके पसंदीदा सेलेक्टर में तैयार हैं",
    },
  },
};
