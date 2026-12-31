import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  patch: {
    title: "फ़ाइल एडिट करें",
    titleShort: "फ़ाइल एडिट करें",
    description:
      "मौजूदा फ़ाइल का एक हिस्सा बदलता है: find में वह टेक्स्ट दें जो अभी वहाँ है, replace में वह जो उसकी जगह आएगा। नई फ़ाइल बनाने या पूरी फ़ाइल बदलने के लिए cortex-write इस्तेमाल करें।",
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
          "इसी फ़ाइल का हूबहू टेक्स्ट, जैसा cortex-read दिखाता है, और इतना लंबा कि सिर्फ़ एक जगह मिले। आपके निर्देशों में फ़ाइलों के प्रीव्यू छोटे किए गए हैं और · से जुड़े हैं, इसलिए वे कभी मैच नहीं होते",
      },
      replace: {
        label: "बदलें",
        description:
          "जो टेक्स्ट उसकी जगह आएगा। खाली छोड़ने पर टेक्स्ट हट जाता है। कुछ जोड़ने के लिए find का टेक्स्ट दोहराएँ और उसमें नया टेक्स्ट जोड़ें",
      },
      replaceAll: {
        label: "हर जगह बदलें",
        description:
          "सिर्फ़ तब, जब यह टेक्स्ट हर जगह बदलना हो, जैसे कोई नाम। वरना जो टेक्स्ट कई बार आता है, वह नहीं बदला जाता और उसकी जगहें दिखाई जाती हैं",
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
          "आस-पास मौजूद फ़ाइलें। किसी मौजूदा फ़ाइल को संपादित करने के लिए उसका सही पथ कॉपी करें।\n{{files}}",
        findPath:
          "फ़ाइल नहीं मिली। इसे {{listTool}} से ढूँढें और पूरे पाथ के साथ फिर से कोशिश करें।",
        candidates:
          "{{path}} पर कोई फ़ाइल नहीं है। {{name}} नाम की फ़ाइलें: {{candidates}}। जिस फ़ाइल को बदलना है, उसका पूरा पाथ देकर दोबारा एडिट करें।",
      },
      findNotFoundFile:
        'टेक्स्ट नहीं मिला: "{{snippet}}", {{path}} में। कुछ भी नहीं बदला गया। फ़ाइल में अभी यह लिखा है:\n{{text}}\nजो टेक्स्ट बदलना है, उसे यहीं से find में कॉपी करें।',
      findNotFoundClosest:
        'टेक्स्ट नहीं मिला: "{{snippet}}", {{path}} में। कुछ भी नहीं बदला गया। फ़ाइल की सबसे मिलती-जुलती जगह:\n{{closest}}\nजो टेक्स्ट बदलना है, उसे यहीं से find में कॉपी करें।',
      findMany:
        "यह टेक्स्ट {{path}} में {{count}} बार है। कुछ भी नहीं बदला गया। सही जगह के आसपास का और टेक्स्ट find में डालें ताकि वह सिर्फ़ वहीं मिले, या हर जगह बदलने के लिए replaceAll true भेजें। जगहें:\n{{places}}",
      tooLarge:
        "{{path}} यहाँ एडिट करने के लिए बहुत बड़ी है। कुछ नहीं बदला गया। इसे किसी कमांड से बदलें, जैसे sed।",
      notText:
        "{{path}} UTF-8 टेक्स्ट नहीं है, एडिट करने से फ़ाइल ख़राब हो जाएगी। कुछ नहीं बदला गया। इसे किसी कमांड से बदलें।",
      findNotFound:
        '{{path}} में टेक्स्ट नहीं मिला: "{{snippet}}"। cortex-read से फ़ाइल पढ़ें, फिर सही टेक्स्ट के साथ दोबारा कोशिश करें।',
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
