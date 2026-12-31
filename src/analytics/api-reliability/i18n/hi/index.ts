import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/hi";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  providerOpsMail: {
    outage: "{{provider}} पर {{model}} के अनुरोध विफल हो रहे हैं",
    outageEvidence:
      "{{hours}} घंटों में {{count}} अनुरोध विफल दर्ज हुए। इस रूट पर किसी अनुरोध के पूरा होने की पुष्टि नहीं हुई।",
    outageConcurrency:
      "अपस्ट्रीम HTTP 429। एक साथ चलने वाले अनुरोधों की सीमा पूरी हो गई।",
    outageContext: "HTTP 400। अनुरोध प्रदाता की संदर्भ सीमा से बड़ा था।",
    outageWorker: "HTTP 546। प्रदाता की वर्कर सीमा पूरी हो गई।",
    outageStream: "प्रदाता का जवाब स्ट्रीमिंग त्रुटि के साथ समाप्त हुआ।",
    outageHttp: "प्रदाता ने HTTP {{status}} लौटाया।",
    action: "अब क्या करें",
    dailySpend: "आज का खर्च",
    dailyCap: "दैनिक सीमा",
    remaining: "बाकी राशि",
    impact: "असर",
    zone: "समय क्षेत्र",
    creditAmount: "{{amount}} क्रेडिट",
    capHit: "{{provider}} की कुंजी दैनिक सीमा पर पहुँच गई",
    lowBalance: "{{provider}} का शेष एक अनुरोध के लिए काफ़ी नहीं था",
    reached:
      "{{provider}} की कुंजी ने {{cap}} की दैनिक सीमा का {{percent}} इस्तेमाल किया",
    statusCap:
      "{{date}} पर एक अनुरोध प्रदाता की खर्च सीमा पर पहुँचा (429, api_key_usd_limit)।",
    statusPayment:
      "{{date}} पर प्रदाता ने एक अनुरोध के लिए क्रेडिट आरक्षित करने से मना किया (402, insufficient_balance)।",
    spent: "आज {{provider}} पर दर्ज खर्च: {{amount}}।",
    recorded: "आज दर्ज Gab कोटा उपयोग: {{credits}}।",
    gab: "सूचना के समय Gab /v1/credits: कुल {{total}} ({{plan}} मासिक + {{purchased}} खरीदे हुए)।",
    gabUnknown: "सूचना के समय Gab /v1/credits उपलब्ध नहीं था।",
    reported: "{{provider}} के अनुसार {{available}} शेष हैं{{required}}।",
    required: " (अनुरोध के लिए अधिकतम {{amount}} चाहिए थे)",
    unavailable: "उपलब्ध नहीं",
    consequence:
      "सीमा पर प्रदाता 00:00 UTC तक 429 लौटाता है। /v1 अनुरोधों को 503 model_overloaded मिलता है और प्रभावित मॉडल पर चैट अनुरोध विफल होते हैं।",
    unexpected:
      "PROVIDER_DAILY_CAPS में इस कुंजी के लिए कोई दैनिक सीमा नहीं है। प्रदाता के डैशबोर्ड से सीमा हटाएँ।",
    raiseCap:
      "प्रदाता के डैशबोर्ड में सीमा बढ़ाएँ, फिर {{file}} में PROVIDER_DAILY_CAPS को अपडेट करें (अभी {{cap}} प्रतिदिन)।",
    compare:
      "अनुरोध की क्रेडिट आरक्षण राशि को खाते के शेष से मिलाएँ। देखें कि किन क्रेडिट का उपयोग हो सकता है और कोई आरक्षण जारी है या नहीं।",
    retry:
      "नए अनुरोध कुछ समय के लिए {{provider}} को छोड़ेंगे और फिर से कोशिश करेंगे। जिन मॉडलों का दूसरा रास्ता है वे उसका इस्तेमाल करेंगे। बाकी प्रभावित अनुरोध बिना शुल्क के विफल होंगे।",
    topup:
      "स्वचालित टॉप-अप की सीमा और राशि सबसे बड़े आरक्षण से ऊपर करें या अभी खाते में राशि जोड़ें।",
    checked: "{{date}} पर जाँच की गई।",
    usage: "आज {{provider}} पर दर्ज खर्च: {{cap}} में से {{spent}} ({{percent}})।",
    ledger:
      "रिकॉर्ड में प्रदाता की लागत होती है। उसके उपलब्ध न होने पर सूची की कीमत बिना अतिरिक्त शुल्क के ली जाती है। प्रदाता का काउंटर आगे हो सकता है।",
  },
  category: "API",
  tags: {
    api: "API",
    reliability: "विश्वसनीयता",
  },

  get: {
    title: "API विश्वसनीयता",
    titleShort: "API विश्वसनीयता",
    description:
      "/v1 रिक्वेस्ट का सक्सेस रेट, लेटेंसी और फेलियर क्लास, हर मॉडल और हर API की के हिसाब से।",
    hours: "अवधि (घंटे)",
    since: "से",
    empty: "इस अवधि में कोई /v1 रिक्वेस्ट नहीं।",
    successRateHint:
      "सक्सेस रेट में क्लाइंट एरर (गलत रिक्वेस्ट, की नहीं मिली, क्रेडिट खत्म) नहीं गिने जाते।",
    totals: {
      requests: "रिक्वेस्ट",
      ok: "सफल",
      successRate: "सक्सेस रेट",
      p50Ms: "p50 कुल",
      p95Ms: "p95 कुल",
      ttftP50Ms: "p50 पहला टोकन",
      ttftP95Ms: "p95 पहला टोकन",
      latency: "p50 / p95 कुल",
      firstToken: "p50 / p95 पहला टोकन",
      credits: "बिल किए गए क्रेडिट",
    },
    sections: {
      models: "मॉडल के हिसाब से",
      keys: "API की के हिसाब से",
      errors: "क्लास के हिसाब से फेलियर",
    },
    columns: {
      model: "मॉडल",
      provider: "प्रोवाइडर",
      key: "API की",
      user: "अकाउंट",
      requests: "रिक्वेस्ट",
      successRate: "सफलता",
      p50Ms: "p50",
      p95Ms: "p95",
      ttftP50Ms: "p50 पहला टोकन",
      ttftP95Ms: "p95 पहला टोकन",
      retries: "रीट्राई",
      topErrorClass: "सबसे आम फेलियर",
      status: "स्टेटस",
      errorClass: "क्लास",
      errorCode: "कोड",
      count: "संख्या",
      credits: "क्रेडिट",
    },
    success: {
      title: "रिपोर्ट लोड हो गई",
      description: "चुनी गई अवधि के /v1 नतीजे।",
    },
  },

  cleanup: {
    title: "पुरानी /v1 नतीजा पंक्तियाँ हटाएँ",
    titleShort: "नतीजों की सफाई",
    description: "रिटेंशन अवधि से पुरानी /v1 रिक्वेस्ट नतीजा पंक्तियाँ हटाता है।",
    taskName: "/v1 नतीजों की सफाई",
    taskDescription: "रोज़ाना: रिटेंशन अवधि पार कर चुकी /v1 नतीजा पंक्तियाँ हटाता है।",
    deleted: "हटाई गई पंक्तियाँ",
    retentionDays: "रिटेंशन (दिन)",
    success: {
      title: "सफाई पूरी",
      description: "पुरानी नतीजा पंक्तियाँ हटा दी गईं।",
    },
  },

  capAlert: {
    title: "प्रोवाइडर डेली कैप अलर्ट",
    titleShort: "कैप अलर्ट",
    description:
      "जब कोई प्रोवाइडर-की अपनी डेली खर्च सीमा का 80% या 100% छू लेती है, तो ops टीम को मेल भेजता है। हर प्रोवाइडर, थ्रेशोल्ड और UTC दिन पर एक मेल।",
    taskName: "प्रोवाइडर डेली कैप अलर्ट",
    taskDescription:
      "हर 15 मिनट: हर प्रोवाइडर के आज के लेजर खर्च की तुलना उसकी प्रोवाइडर-की पर तय डेली सीमा से करता है।",
    alertsSent: "भेजे गए अलर्ट",
    providersChecked: "जाँचे गए प्रोवाइडर",
    success: {
      title: "कैप जाँच लिए गए",
      description: "प्रोवाइडर खर्च की तुलना डेली कैप से कर दी गई।",
    },
  },

  errors: {
    validation: {
      title: "गलत इनपुट",
      description: "मान जाँचें और फिर से कोशिश करें।",
    },
    network: {
      title: "नेटवर्क एरर",
      description: "रिक्वेस्ट सर्वर तक नहीं पहुँची।",
    },
    unauthorized: {
      title: "साइन इन ज़रूरी",
      description: "आगे बढ़ने के लिए एडमिन के रूप में साइन इन करें।",
    },
    forbidden: {
      title: "एक्सेस नहीं",
      description: "सिर्फ एडमिन के लिए।",
    },
    notFound: {
      title: "नहीं मिला",
      description: "कुछ नहीं मिला।",
    },
    server: {
      title: "सर्वर एरर",
      description: "नतीजों का डेटा लोड या बदला नहीं जा सका।",
    },
    unknown: {
      title: "अज्ञात एरर",
      description: "कुछ अनपेक्षित हुआ।",
    },
    unsavedChanges: {
      title: "बिना सेव किए बदलाव",
      description: "पहले अपने बदलाव सेव करें या छोड़ दें।",
    },
    conflict: {
      title: "टकराव",
      description: "इस बीच डेटा बदल गया।",
    },
  },
  figures: {
    title: "API विश्वसनीयता",
    description: "कितनी API रिक्वेस्ट आईं, कितनी सफल रहीं और उनमें कितना समय लगा।",
    requests: "API रिक्वेस्ट",
    successRate: "सफल API रिक्वेस्ट",
    slowRequests: "95% API रिक्वेस्ट इतने समय में पूरी",
    firstToken: "95% API जवाब इतने समय में शुरू",
    overTime: "समय के साथ API रिक्वेस्ट",
    byModel: "मॉडल के अनुसार API रिक्वेस्ट",
    succeeded: "सफल",
    failed: "विफल",
    callerError: "कॉल करने वाले की गलती",
  },
};
