import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "फ़ाइल का बदलाव वापस लें",
    titleShort: "बदलाव वापस लें",
    description:
      "किसी एक cortex-edit या cortex-write को वापस लेता है: फ़ाइल उस बदलाव से ठीक पहले वाले वर्ज़न पर लौट आती है। उस एडिट के नतीजे से revisionId दें। अगर उसके बाद फ़ाइल फिर बदली है, तो कॉल कॉन्फ़्लिक्ट पर रुक जाती है; बाद के बदलाव छोड़कर पुराना वर्ज़न फिर भी लाना हो तो force को true करें।",
    dynamicTitle: "{{path}} वापस लाया गया",
    status: {
      loading: "वापस ले रहे हैं...",
      done: "वापस लिया",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      revisionId: {
        label: "रिविज़न",
        description: "cortex-edit या cortex-write के नतीजे वाला revisionId",
      },
      force: {
        label: "बाद के बदलाव हटा दें",
        description: "एडिट के बाद फ़ाइल बदली हो, तब भी पुराना वर्ज़न वापस लाएं",
      },
    },
    submitButton: {
      label: "वापस लें",
      loadingText: "वापस ले रहे हैं...",
    },
    response: {
      path: { content: "पाथ" },
      changed: { text: "वापस आया" },
      forced: { text: "बाद के बदलाव हटाए गए" },
      size: { text: "साइज़" },
      updatedAt: { content: "अपडेट हुआ" },
      newRevisionId: { content: "पलटने वाला रिविज़न" },
      diff: { content: "क्या बदला" },
    },
    errors: {
      validation: {
        title: "गलत इनपुट",
        description: "किसी एडिट के नतीजे से revisionId दें",
      },
      network: { title: "ऑफ़लाइन", description: "सर्वर तक नहीं पहुंच पा रहे" },
      unauthorized: { title: "लॉग इन नहीं", description: "पहले लॉग इन करें" },
      forbidden: {
        title: "एक्सेस नहीं",
        description: "आप इस फ़ाइल को नहीं बदल सकते",
      },
      notFound: {
        title: "रिविज़न नहीं मिला",
        description: "इस बदलाव का इतिहास अब सेव नहीं है",
      },
      revisionNotFound:
        "इस बदलाव का इतिहास अब सेव नहीं है। हर फ़ाइल के सिर्फ़ आख़िरी {{perFile}} बदलाव रखे जाते हैं।",
      server: { title: "सर्वर एरर", description: "वापस नहीं ले पाए" },
      unknown: { title: "एरर", description: "कुछ गड़बड़ हुई" },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "पहले सेव करें या हटा दें",
      },
      conflict: {
        title: "फ़ाइल इस बीच बदल गई",
        description: "इस एडिट के बाद फ़ाइल बदली है",
      },
      changedSince:
        "इस एडिट के बाद {{path}} बदली है। अभी वापस लेने पर बाद के बदलाव भी चले जाएंगे। पुराना वर्ज़न फिर भी लाना हो तो force: true के साथ दोबारा कॉल करें।",
      fileGone:
        "इस एडिट के बाद {{path}} डिलीट या मूव हो गई। पुराने कंटेंट के साथ फिर से बनाने के लिए force: true के साथ दोबारा कॉल करें।",
    },
    success: {
      title: "वापस लिया",
      description: "फ़ाइल बदलाव से पहले वाले वर्ज़न पर लौट आई",
    },
    widget: {
      showAll: "पूरा diff देखें ({{count}})",
      showLess: "कम दिखाएं",
      truncated: "Diff छोटा किया गया है। बाकी फ़ाइल में देखें।",
      noLineChanges: "कोई लाइन नहीं बदली",
      revert: "यह बदलाव वापस लें",
      reverting: "वापस ले रहे हैं...",
      reverted: "हो गया। फ़ाइल इस बदलाव से पहले वाले वर्ज़न पर लौट आई।",
      revertedForced: "हो गया। पुराने वर्ज़न ने बाद के बदलावों की जगह ले ली।",
      alreadyReverted:
        "वापस लेने को कुछ नहीं। फ़ाइल पहले से इस बदलाव से पहले वाली हालत में है।",
      conflictTitle: "इस एडिट के बाद फ़ाइल बदली है",
      conflictDescription:
        "पुराना वर्ज़न लाने पर उसके बाद किए गए सारे बदलाव भी चले जाएंगे।",
      restoreAnyway: "फिर भी पुराना वर्ज़न लाएं",
      confirmTitle: "बाद के बदलाव हटा दें?",
      confirmDescription:
        "{{path}} इस एडिट से पहले जैसी हो जाएगी। बाद के बदलाव खो जाएंगे, जब तक आप इस वापसी को फिर से न पलटें।",
      confirmCancel: "मौजूदा फ़ाइल रखें",
      confirmProceed: "फिर भी लाएं",
      undoRevert: "वापसी पलटें",
      cliHint: "पलटने के लिए: vibe cortex-revert --revisionId={{revisionId}}",
    },
  },
};
