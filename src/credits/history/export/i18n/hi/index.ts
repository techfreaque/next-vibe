import { translations as creditsTranslations } from "@/credits/i18n/hi";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  history: {
    get: {
      direction: creditsTranslations.history.get.direction,
      usageKind: creditsTranslations.history.get.usageKind,
      source: creditsTranslations.history.get.source,
      packId: creditsTranslations.history.get.packId,
    },
  },
  enums: {
    historyDirection: creditsTranslations.enums.historyDirection,
    historyUsageKind: creditsTranslations.enums.historyUsageKind,
    historySource: creditsTranslations.enums.historySource,
  },
  category: "क्रेडिट",
  tags: {
    credits: "क्रेडिट",
    export: "एक्सपोर्ट",
  },
  get: {
    title: "क्रेडिट हिस्ट्री एक्सपोर्ट करें (CSV)",
    titleShort: "CSV एक्सपोर्ट",
    description:
      "अपनी क्रेडिट हिस्ट्री CSV फ़ाइल में डाउनलोड करें: हर खर्च, खरीद, ग्रांट और रिफ़ंड, तारीख, प्रकार, मॉडल या फ़ीचर, राशि और उसके बाद के बैलेंस के साथ। Excel, Google Sheets या किसी भी अकाउंटिंग टूल में खुलती है। दिनों की रेंज और प्रकार फ़िल्टर वैकल्पिक हैं। एक फ़ाइल में 10,000 पंक्तियों तक।",
    from: {
      label: "से",
      description: "शामिल होने वाला पहला दिन, YYYY-MM-DD. सब कुछ के लिए खाली छोड़ें।",
    },
    to: {
      label: "तक",
      description:
        "शामिल होने वाला आख़िरी दिन, YYYY-MM-DD. आज तक के लिए खाली छोड़ें।",
    },
    timeZone: {
      label: "टाइम ज़ोन",
      description:
        "फ़ाइल की तारीख़ों और समय का IANA टाइम ज़ोन, जैसे Asia/Kolkata. खाली हो तो UTC.",
    },
    typeFilter: {
      label: "प्रकार",
      description: "सिर्फ़ इस प्रकार की एंट्री।",
    },
    targetUserId: {
      label: "अकाउंट ID (एडमिन)",
    },
    targetLeadId: {
      label: "लीड ID (एडमिन)",
    },
    response: {
      fileName: { content: "फ़ाइल का नाम" },
      csv: { content: "CSV" },
      rowCount: { content: "पंक्तियाँ" },
      truncated: { content: "पंक्ति सीमा पर कटा" },
    },
    csv: {
      date: "तारीख ({{zone}})",
      type: "प्रकार",
      detail: "मॉडल या फ़ीचर",
      amount: "राशि (क्रेडिट)",
      balanceAfter: "बाद का बैलेंस",
      messageId: "मैसेज ID",
    },
    widget: {
      intro:
        "हर क्रेडिट मूवमेंट एक फ़ाइल में। Excel, Google Sheets या आपके हिसाब-किताब के लिए तैयार।",
      button: "CSV एक्सपोर्ट करें",
      exporting: "एक्सपोर्ट हो रहा है…",
      download: "CSV डाउनलोड करें",
      rows: "{{count}} पंक्तियाँ",
      truncated: "{{max}} पंक्तियों पर कटा। बाकी के लिए छोटी रेंज चुनें।",
      empty: "इस रेंज में कोई क्रेडिट मूवमेंट नहीं।",
      failed: "एक्सपोर्ट नहीं हो पाया। फिर से कोशिश करें।",
      saved: "{{fileName}} आपके Downloads फ़ोल्डर में सेव हो गई।",
    },
    errors: {
      validation: {
        title: "गलत रेंज",
        description: "दिन YYYY-MM-DD में लिखें, और 'से' को 'तक' से पहले रखें।",
      },
      network: {
        title: "नेटवर्क एरर",
        description: "सर्वर तक नहीं पहुँच पाए।",
      },
      unauthorized: {
        title: "साइन इन ज़रूरी है",
        description: "अपनी क्रेडिट हिस्ट्री एक्सपोर्ट करने के लिए साइन इन करें।",
      },
      forbidden: {
        title: "अनुमति नहीं",
        description: "आप यह हिस्ट्री एक्सपोर्ट नहीं कर सकते।",
      },
      notFound: {
        title: "नहीं मिला",
        description: "इस अकाउंट की कोई क्रेडिट हिस्ट्री नहीं है।",
      },
      server: {
        title: "एक्सपोर्ट विफल",
        description: "क्रेडिट हिस्ट्री एक्सपोर्ट नहीं हो सकी।",
      },
      unknown: {
        title: "अनपेक्षित एरर",
        description: "एक्सपोर्ट के दौरान कुछ गड़बड़ हो गई।",
      },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "पहले अपने बदलाव सेव करें या हटाएँ।",
      },
      conflict: {
        title: "टकराव",
        description: "एक्सपोर्ट किसी दूसरी रिक्वेस्ट से टकरा गया।",
      },
      rangeInverted: "'से' ({{from}}) 'तक' ({{to}}) के बाद है।",
    },
    success: {
      title: "एक्सपोर्ट तैयार",
      description: "आपकी क्रेडिट हिस्ट्री की CSV तैयार है।",
    },
  },
};
