import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    total: "सभी सब्सक्रिप्शन",
  },
  get: {
    title: "सब्सक्रिप्शन ओवरव्यू",
    titleShort: "डैशबोर्ड",
    description: "सक्रिय, समाप्त होने वाले और ट्रायल सब्सक्रिप्शन",
    period: "अवधि",
    errors: {
      unauthorized: {
        title: "साइन इन ज़रूरी है",
        description: "अपना सब्सक्रिप्शन देखने के लिए साइन इन करें",
      },
      validation: {
        title: "वैलिडेशन एरर",
        description: "अमान्य पैरामीटर",
      },
      forbidden: {
        title: "एक्सेस नहीं मिला",
        description: "आपको इसे देखने की अनुमति नहीं है",
      },
      server: {
        title: "सर्वर एरर",
        description: "सब्सक्रिप्शन डेटा लोड नहीं हो सका",
      },
      unknown: {
        title: "अज्ञात एरर",
        description: "कुछ अनपेक्षित हुआ",
      },
      conflict: { title: "टकराव", description: "डेटा में टकराव" },
      network: {
        title: "कनेक्शन एरर",
        description: "अपना इंटरनेट कनेक्शन जाँचें",
      },
      notFound: {
        title: "नहीं मिला",
        description: "कोई सब्सक्रिप्शन नहीं मिला",
      },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "आपके बदलाव सेव नहीं हुए हैं",
      },
    },
    success: {
      title: "लोड हो गया",
      description: "सब्सक्रिप्शन डेटा लोड हो गया",
    },
    response: {
      activeCount: "अभी सक्रिय सब्सक्रिप्शन",
      cancelingCount: "जल्द ख़त्म होने वाले सब्सक्रिप्शन",
      trialCount: "ट्रायल वाले सब्सक्रिप्शन",
      totalCount: "कुल",
    },
  },
  widget: {
    renewalDiagnostics: "रिन्यूअल और पेमेंट फ़ेल",
    mySubscription: "मेरा सब्सक्रिप्शन",
    manage: "मैनेज करें",
  },
  figures: {
    title: "सब्सक्रिप्शन के आँकड़े",
    description: "एक्टिव, रद्द हो रहे और ट्रायल सब्सक्रिप्शन, डैशबोर्ड के लिए आँकड़ों में।",
    only: "केवल ये आँकड़े",
    byStatus: "स्टेटस के हिसाब से सब्सक्रिप्शन",
    byInterval: "बिलिंग अवधि के हिसाब से चालू सब्सक्रिप्शन",
    interval: "बिलिंग अवधि",
    status: "स्टेटस",
    count: "सब्सक्रिप्शन",
    canceledWithReason: "वजह के साथ रद्द प्लान",
    cancelReasons: "प्लान क्यों रद्द हुए",
    cancelAnswers: "रद्द करने वालों के जवाब",
    reason: "वजह",
    plans: "प्लान",
    followUps: "और जवाब",
    words: "उनके शब्दों में",
    canceledAt: "रद्द होने की तारीख",
    plan: "प्लान",
    cancellations: "रद्द प्लान",
    cancelCostly: "जो मॉडल बहुत महंगे लगे",
    paidPerAnswer: "प्रति जवाब चुकाया",
    model: "मॉडल",
  },
};
