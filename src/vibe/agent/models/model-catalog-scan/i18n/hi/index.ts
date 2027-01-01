import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "एजेंट",
  tags: {
    models: "मॉडल",
  },

  get: {
    title: "मॉडल कैटलॉग स्कैन",
    titleShort: "कैटलॉग स्कैन",
    description:
      "हर प्रोवाइडर की मॉडल लिस्ट का ताज़ा स्कैन: अपस्ट्रीम के नए मॉडल जो हम अभी नहीं चलाते, कीमत में बदलाव, हटाए गए id और घोषित शटडाउन। सिर्फ़ पढ़ने के लिए।",
    success: {
      title: "स्कैन लोड हो गया",
      description: "ताज़ा मॉडल कैटलॉग स्कैन लोड हो गया।",
    },
  },

  post: {
    title: "मॉडल कैटलॉग स्कैन चलाएँ",
    titleShort: "स्कैन चलाएँ",
    description:
      "अभी हर प्रोवाइडर की मॉडल लिस्ट और लाइव कीमतें लाएँ, उन्हें हमारी परिभाषाओं से मिलाएँ, रिपोर्ट सेव करें और ops इनबॉक्स में मेल करें। कोड कभी एडिट नहीं करता।",
    fields: {
      force: {
        label: "हाल का हो तब भी चलाएँ",
        description:
          "आज की रिपोर्ट होने पर भी नया स्कैन चलाता है। इसके बिना आज की रिपोर्ट ही वापस मिलती है।",
      },
      sendEmail: {
        label: "रिपोर्ट ईमेल करें",
        description: "रिपोर्ट hi@ और thea@unbottled.ai को मेल करें।",
      },
    },
    success: {
      title: "स्कैन पूरा हुआ",
      description: "मॉडल कैटलॉग स्कैन सेव हो गया।",
    },
  },

  response: {
    scan: "स्कैन",
    report: "रिपोर्ट",
    history: "पिछले स्कैन",
    skipped: "छोड़ा गया (हाल का स्कैन मौजूद)",
    reportText: "रिपोर्ट",
  },

  widget: {
    model: "मॉडल",
    providerModel: "प्रदाता और मॉडल आईडी",
    details: "विवरण",
    kind: "प्रकार",
    publishedAt: "प्रकाशन की तारीख",
    expiresAt: "बंद होने की तारीख",
    back: "वापस",
    runNow: "अभी स्कैन चलाएँ",
    running: "स्कैन हो रहा है...",
    empty: {
      title: "अभी कोई स्कैन नहीं",
      message:
        "पहला स्कैन अपने रोज़ के शेड्यूल पर चलेगा। अपस्ट्रीम में क्या बदला, देखने के लिए अभी चलाएँ।",
    },
    skipped:
      'आज की रिपोर्ट पहले से मौजूद है, इसलिए कुछ नया नहीं लाया गया। नया स्कैन चलाने के लिए "हाल का हो तब भी चलाएँ" चुनें।',
    scannedAt: "स्कैन हुआ",
    newSince: "इसके बाद नया",
    emailedTo: "ईमेल भेजा गया",
    notEmailed: "ईमेल नहीं भेजा",
    emailError: "ईमेल फ़ेल हुआ",
    metrics: {
      newModels: "नए मॉडल",
      uncensored: "अनसेंसर्ड दिखते हैं",
      priceChanges: "कीमत में बदलाव",
      missing: "अपस्ट्रीम से गायब",
      deprecations: "घोषित शटडाउन",
      sourceErrors: "फ़ेल हुए सोर्स",
    },
    sections: {
      newModels: "अपस्ट्रीम के नए मॉडल",
      priceChanges: "कीमत और कॉन्टेक्स्ट में बदलाव",
      missing: "अपस्ट्रीम से गायब",
      deprecations: "घोषित शटडाउन",
      sources: "सोर्स",
      history: "पिछले स्कैन",
    },
    legacy: "पुराना",
    suspect: "संदिग्ध, fetcher जाँचें",
    uncensored: "अनसेंसर्ड",
    ok: "ठीक",
    failed: "फ़ेल",
    models: "मॉडल",
    perMillion: "प्रति 1M",
    context: "कॉन्टेक्स्ट",
  },

  reportEmail: {
    subject:
      "{{date}} की मॉडल सूची की जाँच: {{new}} नए मॉडल, {{changes}} कीमतों में बदलाव{{underPriced}}, {{gone}} हटाए गए",
    since:
      "{{date}} से प्रदाताओं के नए मॉडल। जाँच के दौरान कोई बदलाव अपने आप नहीं किया गया।",
    underPriced: "{{count}} की कीमत कम दर्ज है",
    belowLive: "सूची में दर्ज कीमत मौजूदा कीमत से कम है",
    rises: "अगली रिलीज़ तक बढ़ी हुई कीमतें",
    riseRates: "पुरानी → नई कीमत",
    riseUnits: {
      tokens: "इनपुट / आउटपुट / कैश, USD प्रति 10 लाख टोकन",
      imageTokens: "प्रति 10 लाख इमेज टोकन",
      image: "प्रति तस्वीर",
      clip: "प्रति गाना",
      second: "प्रति सेकंड",
      character: "प्रति 1,000 अक्षर",
      request: "प्रति अनुरोध",
    },
    riseCost: "अभी के इस्तेमाल पर हमें रोज़ करीब {{cost}} का खर्च",
    riseCostUnknown: "रोज़ का खर्च पता नहीं",
    observed: "सूची में दर्ज कीमत वास्तविक खर्च से कम है",
    observedRow:
      "प्रति उत्तर लागत का माध्यक सूची मूल्य का {{ratio}} गुना है ({{samples}} उत्तर, सूची के अनुसार कुल {{listed}}, अनुमानित लागत {{observed}})",
    additional: "सहेजी गई रिपोर्ट में {{count}} और प्रविष्टियाँ हैं",
    fullReport: "पूरी रिपोर्ट: {{command}}",
    input: "इनपुट",
    output: "आउटपुट",
  },

  task: {
    name: "मॉडल कैटलॉग स्कैन",
    description:
      "हर दिन: प्रोवाइडर की मॉडल लिस्ट और कीमतों को हमारे कैटलॉग से मिलाएँ, रिपोर्ट सेव करें और कुछ नया हो तो मेल करें।",
  },

  errors: {
    scanFailed: "मॉडल कैटलॉग स्कैन फ़ेल हो गया: {{error}}",
    loadFailed: "मॉडल कैटलॉग स्कैन लोड नहीं हो पाया: {{error}}",
    server: {
      title: "सर्वर एरर",
      description: "स्कैन पूरा नहीं हो पाया। सर्वर लॉग जाँचें।",
    },
    network: {
      title: "नेटवर्क एरर",
      description: "सर्वर तक नहीं पहुँच पाए।",
    },
    unknown: {
      title: "अज्ञात एरर",
      description: "कुछ अनपेक्षित गड़बड़ हो गई।",
    },
    validation: {
      title: "गलत इनपुट",
      description: "स्कैन के विकल्प जाँचें।",
    },
    unauthorized: {
      title: "साइन इन नहीं हैं",
      description: "कैटलॉग स्कैन देखने के लिए एडमिन के तौर पर साइन इन करें।",
    },
    forbidden: {
      title: "सिर्फ़ एडमिन",
      description: "कैटलॉग स्कैन सिर्फ़ एडमिन देख या चला सकते हैं।",
    },
    notFound: {
      title: "नहीं मिला",
      description: "कोई कैटलॉग स्कैन नहीं मिला।",
    },
    conflict: {
      title: "टकराव",
      description: "दूसरा स्कैन चल रहा है। थोड़ी देर में फिर कोशिश करें।",
    },
    unsavedChanges: {
      title: "बिना सेव किए बदलाव",
      description: "पहले अपने बदलाव सेव करें या छोड़ दें।",
    },
  },
};
