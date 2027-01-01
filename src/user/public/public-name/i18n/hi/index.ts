import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "पब्लिक नाम जाँचें",
  titleShort: "पब्लिक नाम",
  description:
    "देखें कि पब्लिक नाम खाली है या नहीं। नाम लिया जा चुका हो, तो मिलते-जुलते खाली नाम दिखेंगे।",
  tag: "अकाउंट",
  fields: {
    name: {
      label: "पब्लिक नाम",
      description: "वह नाम जो दूसरों को दिखेगा।",
      placeholder: "जैसे, rahul_builds",
    },
    taken: "लिया जा चुका है",
    suggestions: "खाली नाम",
  },
  notice: {
    taken: "यह नाम लिया जा चुका है। कोई खाली नाम चुनें या दूसरा लिखें।",
    takenNumbered:
      "यह नाम लिया जा चुका है। कोई खाली नाम चुनें, नहीं तो हम इसमें एक नंबर जोड़ देंगे।",
    takenOnSave: "यह पब्लिक नाम लिया जा चुका है। कोई दूसरा चुनें।",
  },
  errors: {
    validation: {
      title: "वैलिडेशन एरर",
      description: "रिक्वेस्ट के पैरामीटर ग़लत हैं",
    },
    unauthorized: {
      title: "अनधिकृत",
      description: "ऑथेंटिकेशन ज़रूरी है",
    },
    server: {
      title: "सर्वर एरर",
      description: "सर्वर में आंतरिक एरर हुआ",
    },
    unknown: {
      title: "अज्ञात एरर",
      description: "कोई अज्ञात एरर हुआ",
    },
    network: {
      title: "नेटवर्क एरर",
      description: "नेटवर्क एरर हुआ",
    },
    forbidden: {
      title: "प्रतिबंधित",
      description: "एक्सेस प्रतिबंधित है",
    },
    notFound: {
      title: "नहीं मिला",
      description: "रिसोर्स नहीं मिला",
    },
    conflict: {
      title: "टकराव",
      description: "डेटा में टकराव हुआ",
    },
    unsavedChanges: {
      title: "बिना सेव किए बदलाव",
      description: "बदलाव सेव नहीं हुए",
    },
  },
  success: {
    title: "जाँच हो गई",
    description: "नाम की जाँच हो गई",
  },
};
