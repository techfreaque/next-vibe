import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "स्वचालित सुरक्षा रिफ़ंड",
    titleShort: "ऑटो रिफ़ंड",
    description:
      "नए प्लान के साथ खरीदे गए क्रेडिट पैक खरीद के 24 घंटे बाद जांचता है: प्लान और पैक के 10% से कम क्रेडिट इस्तेमाल होने पर सुरक्षा रिफ़ंड शुरू होता है। कम मर्चेंट बैलेंस से ठुकराए गए रिफ़ंड भी दोबारा भेजता है और बीच में रुके रिफ़ंड पूरे करता है। रिफ़ंड पक्का होने तक क्रेडिट बने रहते हैं; पूरा रिफ़ंड होने पर ग्राहक को सूचना जाती है।",
    tag: "भुगतान",
    submit: "अभी चलाएं",
    fields: {
      limit: {
        label: "अधिकतम केस",
        description: "एक बार में दोबारा भेजे जाने वाले केस की सीमा",
      },
    },
    response: {
      packsChecked: "जांचे गए पैक",
      packsRefunded: "रिफ़ंड हुए पैक",
      packsDropped: "छोड़े गए पैक",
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
    name: "स्वचालित सुरक्षा रिफ़ंड",
    description:
      "हर 30 मिनट: खरीद के 24 घंटे बाद बिना इस्तेमाल वाले प्लान के पैक पर फ़ैसला करता है और कम बैलेंस से ठुकराए गए या बीच में रुके रिफ़ंड दोबारा भेजता है",
  },
};
