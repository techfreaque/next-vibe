import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "NOWPayments मिलान",
    titleShort: "क्रिप्टो मिलान",
    description:
      "अनसुलझे क्रिप्टो भुगतान NOWPayments से दोबारा पढ़ें और हस्ताक्षरित IPN वाले रास्ते से पूरा करें।",
    tag: "भुगतान",
    container: {
      title: "NOWPayments मिलान",
      description: "सहेजे गए भुगतान ID वाले चेकआउट NOWPayments में जाँचे जाते हैं",
    },
    fields: {
      lookbackDays: {
        label: "पीछे देखें (दिन)",
        description: "सिर्फ़ इतने दिनों के भीतर के चेकआउट",
      },
      limit: {
        label: "अधिकतम चेकआउट",
        description: "एक बार में पढ़े जाने वाले भुगतानों की ऊपरी सीमा",
      },
      dryRun: {
        label: "ड्राई रन",
        description: "सिर्फ़ गिनें, कुछ न बदलें",
      },
    },
    response: {
      checkedCount: "जाँचे गए चेकआउट",
      updatedCount: "अपडेट किए गए चेकआउट",
      failedCount: "असफल लुकअप",
      dryRun: "ड्राई रन",
    },
    errors: {
      unauthorized: {
        title: "अनधिकृत",
        description: "एडमिन के रूप में साइन इन करें",
      },
      forbidden: {
        title: "निषिद्ध",
        description: "सिर्फ़ एडमिन भुगतानों का मिलान कर सकते हैं",
      },
      server: {
        title: "सर्वर त्रुटि",
        description: "NOWPayments भुगतानों का मिलान नहीं हो सका",
      },
      unknown: { title: "अज्ञात त्रुटि", description: "कुछ गड़बड़ हो गई" },
      validation: {
        title: "अमान्य इनपुट",
        description: "दिन और सीमा के मान जाँचें",
      },
    },
    success: {
      title: "भुगतानों का मिलान हुआ",
      description: "अनसुलझे क्रिप्टो चेकआउट NOWPayments में जाँचे गए",
    },
  },
  task: {
    name: "NOWPayments मिलान",
    description:
      "हर घंटे: सहेजे गए भुगतान ID वाले अनसुलझे क्रिप्टो चेकआउट NOWPayments से दोबारा पढ़े जाते हैं",
  },
};
