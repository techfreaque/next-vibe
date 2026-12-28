import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "सब्सक्रिप्शन मिलान",
    titleShort: "प्लान मिलान",
    description:
      "समाप्ति तिथि के बाद भी सक्रिय रहे Stripe और Whop सब्सक्रिप्शन प्रदाता से दोबारा पढ़ें और जवाब को वेबहुक वाले रास्ते से लागू करें। जो प्लान हमने बंद कर दिए पर प्रदाता अब भी रिन्यू कर रहा है, उन्हें भी रोकता है।",
    tag: "भुगतान",
    container: {
      title: "सब्सक्रिप्शन मिलान",
      description:
        "रद्दीकरण तिथि या अवधि समाप्त होने के बाद के प्लान प्रदाता से जाँचे जाते हैं",
    },
    fields: {
      graceHours: {
        label: "अतिरिक्त समय (घंटे)",
        description: "केवल वे प्लान जो कम से कम इतने समय से बकाया हैं",
      },
      limit: {
        label: "अधिकतम प्लान",
        description: "प्रति रन जाँचे जाने वाले प्लान की सीमा",
      },
      dryRun: {
        label: "ट्रायल रन",
        description: "केवल देखें और गिनें, कुछ न बदलें",
      },
    },
    response: {
      checkedCount: "जाँचे गए प्लान",
      endedCount: "समाप्त प्लान",
      updatedCount: "अपडेट किए गए प्लान",
      failedCount: "विफल लुकअप",
      dryRun: "ट्रायल रन",
    },
    errors: {
      unauthorized: {
        title: "अनधिकृत",
        description: "इसे चलाने के लिए एडमिन के रूप में साइन इन करें",
      },
      forbidden: {
        title: "निषिद्ध",
        description: "केवल एडमिन सब्सक्रिप्शन का मिलान कर सकते हैं",
      },
      server: {
        title: "सर्वर त्रुटि",
        description: "सब्सक्रिप्शन का मिलान नहीं हो सका",
      },
      unknown: { title: "अज्ञात त्रुटि", description: "कुछ गलत हो गया" },
      validation: { title: "अमान्य इनपुट", description: "घंटे और सीमा के मान जाँचें" },
    },
    success: {
      title: "सब्सक्रिप्शन का मिलान हुआ",
      description: "बकाया प्लान Stripe और Whop में जाँचे गए",
    },
  },
  task: {
    name: "सब्सक्रिप्शन मिलान",
    description:
      "हर घंटे: समाप्ति तिथि के बाद भी सक्रिय Stripe और Whop प्लान दोबारा पढ़ता है और हमारे बंद किए वे प्लान रोकता है जो अब भी रिन्यू हो रहे हैं",
  },
};
