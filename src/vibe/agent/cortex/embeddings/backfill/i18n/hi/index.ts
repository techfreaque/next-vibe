import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    action: { status: "देखें", count: "गिनें", fill: "जोड़ें", stop: "रोकें" },
  },
  post: {
    title: "सर्च में छूटी चीज़ें जोड़ें",
    titleShort: "सर्च पूरी करें",
    description:
      "वे चैट, फ़ाइलें, सर्च और स्किल ढूँढता है जो Cortex सर्च में अभी नहीं हैं, जोड़ने का खर्च बताता है और उन्हें जोड़ता है।",
    status: { loading: "चल रहा है...", done: "हो गया" },
    tags: { cortex: "Cortex" },
    widget: {
      hint: "पहले गिनें। बैकग्राउंड में हर मिनट करीब 100 एंट्री जुड़ती हैं; प्रगति यहीं दिखेगी। रुका हुआ काम वहीं से आगे बढ़ता है।",
    },
    fields: {
      action: {
        label: "क्या करना है",
        description: "पिछला रन देखें, छूटी चीज़ें गिनें, जोड़ें या रन रोकें।",
      },
      maxCostUsd: {
        label: "खर्च की सीमा (USD)",
        description:
          "इससे ज़्यादा खर्च होने से पहले रन रुक जाता है। यही रन जो पहले खर्च कर चुका है, वह भी गिना जाता है।",
      },
      force: {
        label: "सब कुछ नए सिरे से",
        description:
          "पहले सभी सर्च वेक्टर हटाता है, फिर दोबारा बनाता है। सिर्फ़ एम्बेडिंग मॉडल बदलने के बाद।",
      },
    },
    submitButton: { label: "शुरू करें", loadingText: "चल रहा है..." },
    state: {
      none: "अभी कोई रन नहीं",
      running: "चल रहा है",
      done: "पूरा हुआ",
      stopped: "रुका हुआ है। आगे बढ़ाने के लिए फिर शुरू करें।",
      costLimit: "खर्च की सीमा पर रुका। आगे बढ़ाने के लिए सीमा बढ़ाएँ।",
    },
    response: {
      state: "हो गया",
      filled: "सर्च में जोड़ा गया",
      counted: "गिना गया, कुछ नहीं बदला",
      accounts: "पढ़े गए खाते",
      accountsTotal: "पढ़े गए खाते",
      chats: "चैट",
      uploads: "अपलोड की गई फ़ाइलें",
      searches: "वेब सर्च",
      gens: "जनरेट किया गया मीडिया",
      skills: "स्किल",
      tasks: "टास्क",
      vectors: "बिना वेक्टर वाली एंट्री",
      copiedText: "कॉपी किए टेक्स्ट वाली एंट्री",
      failed: "नाकाम",
      costUsd: "खर्च हुआ",
      estimatedUsd: "अनुमानित खर्च",
      limitUsd: "सीमा",
    },
    errors: {
      validation: {
        title: "गलत इनपुट",
        description: "अमान्य रिक्वेस्ट",
      },
      network: {
        title: "ऑफ़लाइन",
        description: "सर्वर तक नहीं पहुँच पा रहे",
      },
      unauthorized: {
        title: "लॉग इन नहीं हैं",
        description: "पहले लॉग इन करें",
      },
      forbidden: {
        title: "सिर्फ़ एडमिन",
        description: "एडमिन एक्सेस चाहिए",
      },
      notFound: {
        title: "नहीं मिला",
        description: "रिसोर्स नहीं मिला",
      },
      server: {
        title: "सर्वर एरर",
        description: "एम्बेडिंग सर्विस फ़ेल हो गई",
      },
      unknown: {
        title: "एरर",
        description: "कुछ गड़बड़ हो गई",
      },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "पहले सेव करें या छोड़ दें",
      },
      conflict: {
        title: "पहले से चल रहा है",
        description: "बैकफ़िल पहले से चल रहा है",
      },
    },
    success: { title: "हो गया", description: "पूरा हुआ" },
  },
};
