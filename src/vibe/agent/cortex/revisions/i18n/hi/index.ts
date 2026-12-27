import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    cortex: "Cortex",
  },
  enums: {
    source: {
      ai: "AI",
      user: "यूज़र",
      background: "बैकग्राउंड रन",
      sync: "सिंक",
    },
    operation: {
      edit: "एडिट",
      write: "राइट",
      revert: "वापसी",
      restore: "रीस्टोर",
      create: "नई फ़ाइल",
      delete: "डिलीट",
      move: "मूव",
      protect: "सुरक्षा",
      pin: "पिन",
      unpin: "अनपिन",
    },
  },
  fields: {
    path: {
      label: "फ़ाइल",
      description: "Cortex फ़ाइल का पाथ, जैसे /memories/identity/name.md",
      placeholder: "/memories/identity/name.md",
    },
    revisionId: {
      label: "वर्ज़न",
      description: "cortex-history की किसी एंट्री का revisionId",
    },
    beforeChange: {
      label: "इस बदलाव से पहले का वर्ज़न",
      description:
        "इस बदलाव के ठीक बाद वाले कंटेंट की जगह ठीक पहले वाला कंटेंट वापस लाएं",
    },
  },
  response: {
    path: { content: "फ़ाइल" },
    fileExists: { text: "फ़ाइल मौजूद है" },
    total: { text: "वर्ज़न" },
    revisions: { content: "वर्ज़न" },
    revisionId: { content: "वर्ज़न" },
    createdAt: { content: "बदला गया" },
    source: { content: "किसने बदला" },
    operation: { content: "टूल" },
    added: { content: "जोड़ी गई लाइनें" },
    removed: { content: "हटाई गई लाइनें" },
    size: { content: "साइज़" },
    isCurrent: { text: "मौजूदा वर्ज़न" },
    content: { content: "इस वर्ज़न का कंटेंट" },
    changeDiff: { content: "इस बदलाव ने क्या किया" },
    currentDiff: { content: "रीस्टोर करने पर क्या बदलेगा" },
    changed: { text: "रीस्टोर हुआ" },
    newRevisionId: { content: "पलटने वाला वर्ज़न" },
    updatedAt: { content: "अपडेट हुआ" },
  },
  errors: {
    validation: {
      title: "गलत इनपुट",
      description: "Cortex फ़ाइल का पाथ या cortex-history से revisionId दें",
    },
    network: { title: "ऑफ़लाइन", description: "सर्वर तक नहीं पहुंच पाए" },
    unauthorized: { title: "लॉग इन नहीं", description: "पहले लॉग इन करें" },
    forbidden: {
      title: "एक्सेस नहीं",
      description: "आप यह फ़ाइल नहीं बदल सकते",
    },
    notFound: {
      title: "वर्ज़न नहीं मिला",
      description: "यह वर्ज़न अब सेव नहीं है",
    },
    revisionNotFound:
      "यह वर्ज़न अब सेव नहीं है। हर फ़ाइल के सिर्फ़ आखिरी {{perFile}} बदलाव रखे जाते हैं। क्या बचा है, यह cortex-history में देखें।",
    server: {
      title: "सर्वर एरर",
      description: "हिस्ट्री लोड नहीं हो पाई",
    },
    unknown: { title: "एरर", description: "कुछ गड़बड़ हो गई" },
    unsavedChanges: {
      title: "बिना सेव किए बदलाव",
      description: "पहले सेव करें या हटाएं",
    },
    conflict: {
      title: "टकराव",
      description: "रीस्टोर के दौरान फ़ाइल बदल गई। फिर से कोशिश करें।",
    },
  },
  list: {
    title: "फ़ाइल हिस्ट्री",
    titleShort: "हिस्ट्री",
    description:
      "किसी Cortex फ़ाइल के सेव किए गए वर्ज़न दिखाता है, सबसे नया पहले। हर एंट्री एक बदलाव है: कब हुआ, किसने किया (AI या यूज़र), किस टूल से (edit, write, revert, restore), कितनी लाइनें जुड़ीं और हटीं, और क्या यह मौजूदा फ़ाइल से मेल खाता है। cortex-revision एक वर्ज़न और मौजूदा फ़ाइल से उसका diff दिखाता है, cortex-restore उसे वापस लाता है। हर फ़ाइल के आखिरी 20 बदलाव रखे जाते हैं।",
    dynamicTitle: "{{path}} की हिस्ट्री",
    status: {
      loading: "हिस्ट्री लोड हो रही है...",
      done: "हिस्ट्री",
    },
    submitButton: {
      label: "हिस्ट्री दिखाएं",
      loadingText: "लोड हो रहा है...",
    },
    success: {
      title: "हिस्ट्री लोड हुई",
      description: "फ़ाइल के सेव किए गए वर्ज़न",
    },
  },
  view: {
    title: "फ़ाइल वर्ज़न",
    titleShort: "वर्ज़न",
    description:
      "किसी Cortex फ़ाइल का एक सेव किया गया वर्ज़न दिखाता है: पूरा कंटेंट, उस बदलाव ने क्या किया (पहले से बाद तक का diff) और मौजूदा फ़ाइल से यह कैसे अलग है (currentDiff ठीक वही है जो cortex-restore लागू करेगा)। revisionId cortex-history से लें।",
    dynamicTitle: "{{path}} का वर्ज़न",
    status: {
      loading: "वर्ज़न लोड हो रहा है...",
      done: "वर्ज़न",
    },
    submitButton: {
      label: "वर्ज़न दिखाएं",
      loadingText: "लोड हो रहा है...",
    },
    success: {
      title: "वर्ज़न लोड हुआ",
      description: "सेव किया गया वर्ज़न और उसके diff",
    },
  },
  restore: {
    title: "फ़ाइल वर्ज़न रीस्टोर करें",
    titleShort: "वर्ज़न रीस्टोर",
    description:
      "किसी Cortex फ़ाइल का सेव किया गया वर्ज़न वापस लाता है: उस बदलाव के ठीक बाद का कंटेंट मौजूदा कंटेंट बन जाता है। beforeChange को true रखने पर उस बदलाव से ठीक पहले का कंटेंट लौटता है, यानी वह बदलाव और उसके बाद का सब कुछ पलट जाता है। हटाई गई फ़ाइल फिर से बन जाती है। रीस्टोर खुद एक नए वर्ज़न के रूप में सेव होता है, इसलिए इसे पलटा जा सकता है: लौटे हुए newRevisionId और beforeChange true के साथ फिर से कॉल करें। revisionId cortex-history से लें।",
    dynamicTitle: "{{path}} रीस्टोर हुई",
    status: {
      loading: "रीस्टोर हो रहा है...",
      done: "रीस्टोर हुआ",
    },
    submitButton: {
      label: "रीस्टोर करें",
      loadingText: "रीस्टोर हो रहा है...",
    },
    success: {
      title: "वर्ज़न रीस्टोर हुआ",
      description: "फ़ाइल में अब रीस्टोर किया गया कंटेंट है",
    },
  },
  widget: {
    versionTitle: "{{date}} का वर्ज़न",
    emptyTitle: "अभी कोई सेव किया गया वर्ज़न नहीं",
    emptyMessage:
      "इस फ़ाइल का हर बदलाव यहाँ दिखता है। हर फ़ाइल के आखिरी {{perFile}} बदलाव रखे जाते हैं।",
    fileGone:
      "यह फ़ाइल अब मौजूद नहीं है। कोई वर्ज़न रीस्टोर करने पर यह फिर से बन जाएगी।",
    current: "मौजूदा",
    byAi: "AI ने बदला",
    byUser: "आपने बदला",
    byBackground: "बैकग्राउंड रन ने बदला",
    bySync: "दूसरे डिवाइस से सिंक हुआ",
    view: "देखें",
    restore: "रीस्टोर करें",
    restoreBefore: "इस बदलाव से पहले का वर्ज़न रीस्टोर करें",
    restoring: "रीस्टोर हो रहा है...",
    restored: "रीस्टोर हो गया। पिछला कंटेंट नए वर्ज़न के रूप में सेव है।",
    alreadyCurrent: "रीस्टोर करने को कुछ नहीं। फ़ाइल में पहले से यही कंटेंट है।",
    undo: "रीस्टोर पलटें",
    undone: "रीस्टोर पलट दिया गया।",
    sameAsCurrent: "यह वर्ज़न मौजूदा फ़ाइल जैसा ही है।",
    showContent: "कंटेंट दिखाएं",
    hideContent: "कंटेंट छिपाएं",
    emptyContent: "खाली फ़ाइल",
    confirmTitle: "यह वर्ज़न रीस्टोर करें?",
    confirmDescription:
      "{{path}} में {{date}} का कंटेंट आ जाएगा। मौजूदा कंटेंट एक वर्ज़न के रूप में सेव रहेगा, इसलिए आप इसे पलट सकते हैं।",
    confirmBeforeTitle: "इस बदलाव से पहले का वर्ज़न रीस्टोर करें?",
    confirmBeforeDescription:
      "{{path}} {{date}} वाले बदलाव से ठीक पहले जैसी हो जाएगी। मौजूदा कंटेंट एक वर्ज़न के रूप में सेव रहेगा, इसलिए आप इसे पलट सकते हैं।",
    confirmCancel: "मौजूदा फ़ाइल रखें",
    confirmProceed: "रीस्टोर करें",
  },
};
