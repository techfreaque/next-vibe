import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payments: "पेमेंट",
  },
  run: {
    title: "रिन्यूअल रिमाइंडर",
    titleShort: "रिन्यूअल रिमाइंडर",
    description:
      "Whop सब्सक्राइबर्स को प्लान रिन्यू होने से 3 दिन पहले ईमेल भेजता है, हर बिलिंग पीरियड में एक बार। ड्राई रन बताता है कि किसे भेजना है, भेजता कुछ नहीं।",
    taskDescription: "हर घंटे: Whop सब्सक्राइबर्स को रिन्यूअल से 3 दिन पहले ईमेल",
    endingPlans: "एक बार के पेमेंट वाले प्लान",
    endingPlansHint:
      "जो प्लान रिन्यू होने के बजाय ख़त्म होते हैं (UPI), उन्हें भी दोबारा पेमेंट के लिंक के साथ मेल भेजें",
    dryRun: "ड्राई रन",
    dryRunHint: "बिना भेजे दिखाएं कि किसे भेजना है",
    due: "भेजना बाकी",
    sent: "भेजे गए",
    steps: "प्लान",
    submit: "रिमाइंडर चलाएं",
    success: "रिन्यूअल रिमाइंडर जांचे गए",
    nothing: "अगले 3 दिनों में कोई प्लान रिन्यू नहीं हो रहा",
    nothingHint: "जो प्लान 3 दिन में अपने आप रिन्यू होंगे, वे यहां दिखेंगे।",
    subscription: "सब्सक्रिप्शन",
    renewsAt: "रिन्यू होगा",
    outcomeLabel: "नतीजा",
    outcome: {
      due: "भेजना बाकी (ड्राई रन)",
      sent: "भेजा गया",
      alreadySent: "इस पीरियड के लिए पहले ही भेजा जा चुका",
      failed: "भेजना नाकाम, अगले रन में फिर कोशिश",
      noPayment: "कोई पूरा हुआ पेमेंट नहीं मिला",
    },
    errors: {
      validation: {
        title: "गलत अनुरोध",
        description: "इनपुट जांचें और फिर कोशिश करें",
      },
      unauthorized: {
        title: "साइन इन ज़रूरी",
        description: "एडमिन के तौर पर साइन इन करें",
      },
      forbidden: {
        title: "एक्सेस नहीं",
        description: "सिर्फ एडमिन के लिए",
      },
      notFound: {
        title: "नहीं मिला",
        description: "याद दिलाने को कुछ नहीं",
      },
      server: {
        title: "सर्वर एरर",
        description: "रिमाइंडर रन नाकाम रहा",
      },
      network: {
        title: "नेटवर्क एरर",
        description: "सर्वर तक नहीं पहुंच पाए",
      },
      unknown: {
        title: "अनजान एरर",
        description: "कुछ गड़बड़ हो गई",
      },
      unsavedChanges: {
        title: "बिना सेव बदलाव",
        description: "पहले बदलाव सेव करें",
      },
      conflict: {
        title: "टकराव",
        description: "दूसरा रन चल रहा है",
      },
    },
  },
};
