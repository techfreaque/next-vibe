import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "भुगतान की बुकिंग दोबारा करें",
    titleShort: "बुकिंग दोबारा",
    description:
      "उन भुगतानों को फिर से बुक करता है जिनका webhook प्रोवाइडर के लेजर में दिखने से पहले आ गया। Whop, Stripe और NOWPayments, हर कोशिश के बीच बढ़ते अंतराल के साथ।",
    tag: "भुगतान",
    submit: "अभी चलाएं",
    yes: "हां",
    no: "नहीं",
    fields: {
      whopPaymentId: {
        label: "Whop भुगतान आईडी",
        description: "पहले से सत्यापित एक Whop बिक्री की बही प्रविष्टि दोबारा करें",
      },
      limit: {
        label: "अधिकतम भुगतान",
        description: "एक बार में दोबारा आज़माए जाने वाले भुगतानों की सीमा",
      },
      dryRun: {
        label: "ट्रायल रन",
        description: "सिर्फ बकाया गिनें, कुछ बुक न करें",
      },
    },
    response: {
      dueCount: "अभी बकाया",
      postedCount: "बुक हुए",
      pendingCount: "अभी इंतज़ार में",
      abandonedCount: "छोड़ दिए, हाथ से बुक करें",
      dryRun: "ट्रायल रन",
    },
    errors: {
      saleNotFound: {
        title: "Whop भुगतान आईडी",
        description: "इस आईडी से मेल खाती सत्यापित Whop बिक्री नहीं मिली",
      },
      unauthorized: {
        title: "लॉग इन नहीं",
        description: "इसे चलाने के लिए एडमिन के रूप में लॉग इन करें",
      },
      forbidden: {
        title: "अनुमति नहीं",
        description: "सिर्फ एडमिन भुगतान की बुकिंग दोबारा कर सकते हैं",
      },
      server: {
        title: "सर्वर त्रुटि",
        description: "भुगतान की बुकिंग दोबारा नहीं हो सकी",
      },
      unknown: { title: "अज्ञात त्रुटि", description: "कुछ गलत हो गया" },
      validation: { title: "गलत इनपुट", description: "सीमा जांचें" },
    },
    success: {
      title: "दोबारा कोशिश पूरी",
      description: "बकाया भुगतान प्रोवाइडर के पास जांचे गए",
    },
  },
  task: {
    name: "भुगतान की बुकिंग दोबारा करें",
    description:
      "हर 10 मिनट: उन भुगतानों को बुक करता है जिनका webhook प्रोवाइडर लेजर से पहले आया",
  },
};
