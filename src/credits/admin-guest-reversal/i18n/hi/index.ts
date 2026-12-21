import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { credits: "क्रेडिट", admin: "प्रशासन" },
  title: "अतिथि की कटौती वापस करें",
  description: "अतिथि की एक कटौती को उसके मूल मासिक कोटे में वापस जोड़ें।",
  fields: {
    debitId: "कटौती की आईडी",
    spendingLeadId: "क्रेडिट खर्च करने वाले अतिथि की आईडी",
    caseReference: "मामले का संदर्भ",
  },
  submit: "कटौती वापस करें",
  result: {
    restored: "वापस किए गए मुफ़्त क्रेडिट",
    periodId: "कोटे का महीना",
    replayed: "कटौती पहले ही वापस की जा चुकी है",
  },
  errors: {
    validation: {
      title: "गलत इनपुट",
      description: "कटौती और अतिथि की आईडी जाँचें।",
    },
    unauthorized: {
      title: "लॉग इन नहीं",
      description: "अतिथि की एक कटौती को उसके मूल मासिक कोटे में वापस जोड़ें।",
    },
    forbidden: {
      title: "सिर्फ़ एडमिन",
      description: "अतिथि की एक कटौती को उसके मूल मासिक कोटे में वापस जोड़ें।",
    },
    notFound: {
      title: "कटौती नहीं मिली",
      description: "कटौती और अतिथि की आईडी जाँचें।",
    },
    conflict: {
      title: "कटौती वापस नहीं की जा सकती",
      description:
        "अतिथि के मूल वॉलेट, साझा कोटे या मौजूदा महीने की पुष्टि नहीं हो सकी।",
    },
    server: { title: "सर्वर एरर", description: "कटौती वापस नहीं हो सकी।" },
    network: {
      title: "नेटवर्क एरर",
      description: "रिक्वेस्ट सर्वर तक नहीं पहुंची",
    },
    unknown: {
      title: "अनजान एरर",
      description: "कुछ अनचाहा गलत हो गया",
    },
    unsavedChanges: {
      title: "बिना सेव किए बदलाव",
      description: "पहले अपने बदलाव सेव करें या हटाएं",
    },
  },
  success: {
    title: "कटौती वापस की गई",
    description: "वापसी का विवरण ऑडिट लॉग में दर्ज किया गया।",
  },
};
