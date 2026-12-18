import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "बैलेंस का इंतज़ार कर रहे रिफ़ंड दोबारा भेजें",
    titleShort: "रिफ़ंड दोबारा भेजें",
    description:
      "वे सुरक्षा रिफ़ंड दोबारा भेजता है जिन्हें प्रोवाइडर ने मर्चेंट बैलेंस कम होने से ठुकरा दिया। रिफ़ंड पक्का होने तक क्रेडिट बने रहते हैं; पूरा रिफ़ंड होने पर ग्राहक को सूचना जाती है।",
    tag: "भुगतान",
    submit: "अभी चलाएं",
    fields: {
      limit: {
        label: "अधिकतम केस",
        description: "एक बार में दोबारा भेजे जाने वाले केस की सीमा",
      },
    },
    response: {
      waitingCount: "इंतज़ार में केस",
      completedCount: "पूरा रिफ़ंड हुआ",
      stillWaitingCount: "अभी भी इंतज़ार में",
      noticesSent: "भेजी गई सूचनाएं",
    },
    errors: {
      unauthorized: {
        title: "साइन इन नहीं",
        description: "एडमिन के रूप में साइन इन करें",
      },
      forbidden: {
        title: "अनुमति नहीं",
        description: "सिर्फ़ एडमिन रिफ़ंड दोबारा भेज सकते हैं",
      },
      server: { title: "सर्वर त्रुटि", description: "रिफ़ंड दोबारा नहीं भेजे जा सके" },
      unknown: { title: "अज्ञात त्रुटि", description: "कुछ गलत हो गया" },
      validation: { title: "गलत इनपुट", description: "सीमा जांचें" },
    },
    success: {
      title: "रन पूरा",
      description: "इंतज़ार वाले रिफ़ंड प्रोवाइडर को दोबारा भेजे गए",
    },
  },
  task: {
    name: "बैलेंस का इंतज़ार कर रहे रिफ़ंड दोबारा भेजें",
    description: "हर 30 मिनट: कम बैलेंस से ठुकराए गए सुरक्षा रिफ़ंड दोबारा भेजता है",
  },
};
