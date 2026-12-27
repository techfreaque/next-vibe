import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  patch: {
    title: "फ़ाइल एडिट करें",
    titleShort: "फ़ाइल एडिट करें",
    description:
      "मौजूदा फ़ाइल का एक हिस्सा बदलें। हमेशा path दें। टेक्स्ट बदलने के लिए find और replace साथ दें। कुछ लाइनें बदलने के लिए startLine, endLine और newContent साथ दें। नई फ़ाइल बनाने या पूरी फ़ाइल बदलने के लिए cortex-write इस्तेमाल करें।",
    dynamicTitle: "{{path}} एडिट किया गया",
    plannedTitle: "{{path}} एडिट करें",
    status: {
      loading: "एडिट हो रहा है...",
      done: "एडिट हो गया",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "पाथ",
        description: "कौन-सी फ़ाइल एडिट करनी है",
      },
      find: {
        label: "ढूँढें",
        description:
          "इसी फ़ाइल का हूबहू टेक्स्ट, जैसा cortex-read दिखाता है। आपके निर्देशों में फ़ाइलों के प्रीव्यू छोटे किए गए हैं और · से जुड़े हैं, इसलिए वे कभी मैच नहीं होते। हर मैच बदल दिया जाता है (replace_all फ़्लैग की ज़रूरत नहीं)",
      },
      replace: {
        label: "बदलें",
        description: "इससे बदलें",
      },
      startLine: {
        label: "इस लाइन से",
        description:
          "बदलने वाली पहली लाइन। इसके साथ हमेशा endLine भेजें; वही नंबर देने पर सिर्फ एक लाइन बदलती है।",
      },
      endLine: {
        label: "इस लाइन तक",
        description:
          "बदलने वाली आखिरी लाइन, इसे मिलाकर। startLine के साथ ज़रूरी; एक लाइन के लिए startLine वाला ही नंबर दें।",
      },
      newContent: {
        label: "नया कंटेंट",
        description:
          "चुनी हुई लाइनों की जगह डालने वाला टेक्स्ट। newContent के साथ startLine और endLine दें। पूरी फ़ाइल बदलने के लिए cortex-write इस्तेमाल करें।",
      },
    },
    submitButton: {
      label: "लागू करें",
      loadingText: "लागू हो रहा है...",
    },
    response: {
      path: { content: "पाथ" },
      size: { text: "साइज़" },
      replacements: { text: "बदलाव" },
      updatedAt: { content: "अपडेट हुआ" },
      revisionId: { content: "रिविज़न" },
      diff: { content: "क्या बदला" },
      pinned: { text: "पिन किया गया" },
      pinFits: { text: "प्रॉम्प्ट में पूरा आता है" },
      note: { content: "पिन के बारे में नोट" },
    },
    errors: {
      validation: {
        title: "गलत इनपुट",
        description: "पाथ और ढूँढने/बदलने वाला टेक्स्ट जाँचें",
      },
      network: { title: "ऑफ़लाइन", description: "सर्वर तक नहीं पहुँच पा रहे" },
      unauthorized: { title: "लॉग इन नहीं हैं", description: "पहले लॉग इन करें" },
      forbidden: {
        title: "एक्सेस नहीं है",
        description: "इसे एडिट नहीं किया जा सकता",
      },
      notFound: {
        title: "नहीं मिला",
        description: "फ़ाइल मौजूद नहीं है",
        noSuchName:
          "{{roots}} में {{name}} नाम की कोई फ़ाइल नहीं है। इसे बनाने के लिए {{writeTool}} को पाथ {{path}} के साथ कॉल करें। मौजूदा फ़ाइल ढूँढने के लिए {{listTool}} कॉल करें।",
        existingFiles:
          "इस फ़ोल्डर में नीचे दी गई फ़ाइलें पहले से मौजूद हैं। इनमें से किसी फ़ाइल को बदलने के लिए उसका पूरा पथ कॉपी करें।\n{{files}}",
        findPath:
          "फ़ाइल नहीं मिली। इसे {{listTool}} से ढूँढें और पूरे पाथ के साथ फिर से कोशिश करें।",
        candidates:
          "{{path}} पर कोई फ़ाइल नहीं है। {{name}} नाम की फ़ाइलें: {{candidates}}। जिस फ़ाइल को बदलना है, उसका पूरा पाथ देकर दोबारा एडिट करें।",
      },
      findNotFoundClosest:
        'टेक्स्ट नहीं मिला: "{{snippet}}", {{path}} में। फ़ाइल की सबसे मिलती-जुलती पंक्तियाँ:\n{{closest}}\nइन पंक्तियों के सटीक टेक्स्ट के साथ दोबारा कोशिश करें, या startLine {{startLine}} और endLine {{endLine}} से इन्हें बदलें।',
      findNotFound:
        '{{path}} में टेक्स्ट नहीं मिला: "{{snippet}}"। cortex-read से फ़ाइल पढ़ें, फिर सही टेक्स्ट के साथ दोबारा कोशिश करें।',
      lineRangeOutOfBounds:
        "लाइन रेंज {{startLine}}-{{endLine}} फ़ाइल से बाहर है। फ़ाइल में {{lineCount}} लाइनें हैं।",
      missingEditStrategy:
        "या तो find + replace दें, या startLine + endLine + newContent दें। मिला: {{provided}}। पूरी फ़ाइल बदलने के लिए {{writeTool}} का इस्तेमाल करें।",
      noParamsProvided: "कुछ नहीं",
      server: { title: "सर्वर एरर", description: "कुछ टूट गया" },
      unknown: { title: "एरर", description: "कुछ गड़बड़ हो गई" },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "पहले सेव करें या छोड़ दें",
      },
      conflict: {
        title: "टकराव",
        description: "एडिट के दौरान फ़ाइल बदल गई",
      },
    },
    success: {
      title: "एडिट हो गया",
      description: "बदलाव सेव हो गए",
    },
  },
};
