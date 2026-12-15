import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  emailTemplate: {
    name: "बिलिंग सूचना",
    description:
      "भुगतान से जुड़े ईमेल जो हम ख़ुद भेजते हैं: इनवॉइस के साथ रसीद, क्रेडिट नोट के साथ रिफ़ंड, रिन्यूअल फ़ेल, कैंसलेशन, प्लान ख़त्म",
    category: "भुगतान",
    preview: {
      kind: {
        label: "प्रकार",
        description: "ईमेल किस भुगतान घटना के बारे में है",
        receipt: "रसीद",
        refund: "रिफ़ंड",
        delayedPaymentFailed: "लंबित भुगतान पूरा नहीं हुआ",
        paymentFailed: "रिन्यूअल भुगतान फ़ेल",
        cancelScheduled: "प्लान कैंसल, अवधि के अंत तक चालू",
        planEnded: "प्लान ख़त्म",
      },
      privateName: {
        label: "नाम",
        description: "ग्राहक का पहला नाम",
      },
      itemName: {
        label: "प्लान या पैक",
        description: "ग्राहक ने किस चीज़ के लिए भुगतान किया",
      },
      amount: {
        label: "राशि",
        description: "फ़ॉर्मैट की गई राशि (रसीद और रिफ़ंड)",
      },
      date: {
        label: "तारीख़",
        description: "भुगतान का दिन, रिफ़ंड का दिन, ग्रेस अवधि का अंत या एक्सेस का अंत",
      },
    },
  },

  email: {
    greeting: "नमस्ते {{privateName}},",
    greetingNoName: "नमस्ते,",
    processor:
      "हमारे कार्ड भुगतान {{processorName}} प्रोसेस करता है, इसलिए आपके कार्ड स्टेटमेंट में यह चार्ज {{processorName}} के नाम से दिखेगा।",
    help: "कोई सवाल? बस इस ईमेल का जवाब दें।",
    signoff: "{{appName}} टीम",
    receipt: {
      subject: "आपकी {{appName}} रसीद",
      previewText: "{{itemName}} के लिए {{amount}} मिल गए।",
      headline: "भुगतान मिल गया",
      body: "{{date}} को हमें {{itemName}} के लिए {{amount}} मिले। धन्यवाद!",
      next: "आपका इनवॉइस तैयार है। आपका प्लान और क्रेडिट आपके अकाउंट में हैं।",
      documentCta: "इनवॉइस देखें",
      cta: "अपना अकाउंट खोलें",
    },
    refund: {
      subject: "{{appName}} से आपका रिफ़ंड",
      previewText: "हमने {{itemName}} के {{amount}} वापस कर दिए।",
      headline: "रिफ़ंड हो गया",
      body: "{{date}} को हमने {{itemName}} के {{amount}} वापस कर दिए।",
      next: "पैसा उसी कार्ड पर वापस जाता है जिससे भुगतान हुआ था। आपके बैंक में दिखने में 5 से 10 कामकाजी दिन लग सकते हैं।",
      documentCta: "क्रेडिट नोट देखें",
      cta: "अपना अकाउंट खोलें",
    },
    delayedPaymentFailed: {
      subject: "{{appName}} के लिए आपका भुगतान पूरा नहीं हुआ",
      previewText: "आप किसी दूसरे तरीके से भुगतान कर सकते हैं।",
      headline: "आपका भुगतान पूरा नहीं हुआ",
      body: "जिस भुगतान की पुष्टि बाकी थी, वह पूरा नहीं हो सका।",
      next: "अपना प्लान या क्रेडिट देखने और भुगतान का दूसरा तरीका चुनने के लिए अपना खाता खोलें।",
      cta: "अपना खाता देखें",
    },
    paymentFailed: {
      subject: "आपके {{appName}} रिन्यूअल का भुगतान नहीं हो पाया",
      previewText: "{{itemName}} चालू रखने के लिए अपना कार्ड अपडेट करें।",
      headline: "रिन्यूअल का भुगतान नहीं हो पाया",
      body: "हम {{itemName}} के लिए आपके कार्ड से भुगतान नहीं ले पाए। आपका प्लान {{date}} तक चालू रहेगा।",
      next: "प्लान और हर महीने के क्रेडिट बनाए रखने के लिए उससे पहले अपने अकाउंट में पेमेंट का तरीका अपडेट करें।",
      cta: "पेमेंट का तरीका अपडेट करें",
    },
    cancelScheduled: {
      subject: "आपका {{appName}} प्लान रिन्यू नहीं होगा",
      previewText: "{{itemName}} {{date}} तक चालू रहेगा।",
      headline: "आपका प्लान कैंसल हो गया है",
      body: "{{itemName}} रिन्यू नहीं होगा और आगे कोई चार्ज नहीं लगेगा। आपका प्लान और क्रेडिट {{date}} तक चालू रहेंगे।",
      next: "आप इसी अकाउंट से कभी भी दोबारा प्लान चुन सकते हैं।",
      cta: "अपना अकाउंट खोलें",
    },
    planEnded: {
      subject: "आपका {{appName}} प्लान ख़त्म हो गया है",
      previewText: "{{itemName}} ख़त्म हो गया है।",
      headline: "आपका प्लान ख़त्म हो गया है",
      body: "{{itemName}} {{date}} को ख़त्म हो गया और अब इसका कोई चार्ज नहीं लगेगा।",
      next: "आप इसी अकाउंट से कभी भी दोबारा प्लान चुन सकते हैं।",
      cta: "प्लान देखें",
    },
  },
};
