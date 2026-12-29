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
      edit: "एडिट किया",
      write: "एडिट किया",
      revert: "वापस लिया",
      restore: "रीस्टोर किया",
      create: "नई फ़ाइल",
      delete: "डिलीट किया",
      move: "मूव किया",
      protect: "सुरक्षा बदली",
      pin: "नियम बनाया",
      unpin: "अब नियम नहीं",
    },
  },
  fields: {
    onlyChange: {
      label: "सिर्फ़ एक बदलाव",
      description: "जिस changeId को देखना है। हाल के बदलावों के लिए खाली छोड़ें",
    },
    changeId: {
      label: "बदलाव",
      description:
        "इस चैट का आख़िरी बदलाव वापस लेना हो तो खाली छोड़ें। किसी और बदलाव के लिए cortex-changes से मिला changeId",
    },
    limit: {
      label: "कितने",
      description: "कितनी एंट्री दिखानी हैं, सबसे नई पहले",
    },
    everything: {
      label: "सब कुछ",
      description: "ट्रैश की हर फ़ाइल हमेशा के लिए हटाएँ",
    },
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
    title: { content: "नाम" },
    changeId: { content: "बदलाव" },
    chatTitle: { content: "चैट" },
    taskName: { content: "कार्य" },
    fileCount: { content: "फ़ाइलें" },
    previousPath: { content: "पहले" },
    reason: { content: "वजह" },
    undoId: { content: "यह वापसी रद्द करें" },
    deletedAt: { content: "हटाई गई" },
    deletedTotal: { text: "ट्रैश में" },
    erased: { text: "हमेशा के लिए हटाई गईं" },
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
    firstChange: { content: "पहले बदले गए शब्द" },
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
    changeNotFound:
      "यह बदलाव अब सेव नहीं है। क्या-क्या वापस लिया जा सकता है, यह cortex-changes दिखाता है।",
    notInTrash: "यह फ़ाइल ट्रैश में नहीं है।",
    chooseTrash:
      "हटाई गई किसी एक फ़ाइल का revisionId दें, या ट्रैश खाली करने के लिए everything true दें।",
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
      "किसी Cortex फ़ाइल के सेव किए गए वर्ज़न दिखाता है, सबसे नया पहले। हर एंट्री एक बदलाव है: कब हुआ, किसने किया (AI या यूज़र), किस टूल से (edit, write, revert, restore), कितनी लाइनें जुड़ीं और हटीं, और क्या यह मौजूदा फ़ाइल से मेल खाता है। cortex-revision एक वर्ज़न और मौजूदा फ़ाइल से उसका diff दिखाता है, cortex-restore उसे वापस लाता है। हर फ़ाइल के आखिरी 100 बदलाव रखे जाते हैं।",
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
  changes: {
    title: "हाल के बदलाव",
    titleShort: "बदलाव",
    description:
      "यूज़र की फ़ाइलों में हाल में क्या बदला, सबसे नया पहले, हर अनुरोध की एक एंट्री: एक मैसेज के लिए असिस्टेंट ने जो कुछ किया, किस चैट में किया और हर फ़ाइल का क्या हुआ (बनी, बदली, कहीं और गई, हटी)। पूरा अनुरोध वापस लेने के लिए उसका changeId cortex-undo को दें। एक फ़ाइल के वर्ज़न cortex-history दिखाता है।",
    status: { loading: "बदलाव लोड हो रहे हैं...", done: "बदलाव" },
    submitButton: { label: "बदलाव दिखाएँ", loadingText: "लोड हो रहा है..." },
    success: { title: "बदलाव लोड हो गए", description: "हाल में क्या बदला" },
  },
  undo: {
    title: "पूरा अनुरोध वापस लें",
    titleShort: "वापस लें",
    description:
      "एक अनुरोध ने यूज़र की फ़ाइलों में जो भी बदला, उसे वापस लेता है: बदली फ़ाइलों का पुराना टेक्स्ट लौटता है, हटाई फ़ाइलें वापस आती हैं, हटाकर रखी फ़ाइलें अपनी जगह लौटती हैं और नई फ़ाइलें ट्रैश में जाती हैं। जो फ़ाइल उसके बाद फिर बदली है, वह वैसी ही रहती है और वजह के साथ बताई जाती है। सुरक्षा नहीं बदलती। लौटे हुए undoId से यह वापसी भी रद्द हो सकती है। changeId न दें तो इस चैट का आख़िरी बदलाव वापस होता है; किसी और बदलाव का changeId cortex-changes से मिलता है।",
    status: { loading: "वापस लिया जा रहा है...", done: "वापस लिया गया" },
    submitButton: { label: "वापस लें", loadingText: "वापस लिया जा रहा है..." },
    success: { title: "वापस लिया गया", description: "फ़ाइलें पहले जैसी हो गईं" },
    changedSince:
      "यह फ़ाइल उसके बाद फिर बदली है, इसलिए वैसी ही रहेगी। किसी एक वर्ज़न को cortex-history से वापस लाएँ।",
  },
  trash: {
    title: "ट्रैश",
    titleShort: "ट्रैश",
    description:
      "यूज़र की हटाई हुई फ़ाइलें, सबसे नई पहले। फ़ाइल का टेक्स्ट यहाँ तब तक रहता है, जब तक यूज़र उसे हमेशा के लिए न हटाए। फ़ाइल वापस लाने के लिए उसका revisionId और beforeChange true देकर cortex-restore चलाएँ।",
    status: { loading: "ट्रैश लोड हो रहा है...", done: "ट्रैश" },
    submitButton: { label: "ट्रैश दिखाएँ", loadingText: "लोड हो रहा है..." },
    success: { title: "ट्रैश लोड हो गया", description: "हटाई गई फ़ाइलें" },
  },
  trashDelete: {
    title: "हमेशा के लिए हटाएँ",
    titleShort: "हमेशा के लिए हटाएँ",
    description:
      "ट्रैश की एक फ़ाइल या पूरा ट्रैश, सेव किए सभी वर्ज़न के साथ, हमेशा के लिए हटाता है। इसे वापस नहीं लिया जा सकता।",
    status: { loading: "हटाया जा रहा है...", done: "हमेशा के लिए हटाई गई" },
    submitButton: {
      label: "हमेशा के लिए हटाएँ",
      loadingText: "हटाया जा रहा है...",
    },
    success: {
      title: "हमेशा के लिए हटाई गई",
      description: "फ़ाइलें और उनके सभी वर्ज़न हट गए",
    },
  },
  widget: {
    askedUndo: "ये फ़ाइलें फिर वैसी हो जाएँगी जैसी पहले थीं।",
    noChangesTitle: "अभी कोई बदलाव नहीं",
    noChangesMessage: "जब आप या असिस्टेंट कोई फ़ाइल बदलेंगे, वह यहाँ दिखेगी।",
    oneChange: "चैट के बाहर बदला गया",
    moreFiles: "और {{count}} फ़ाइलें",
    undoChange: "वापस लें",
    undoFiles: "सभी {{count}} फ़ाइलों में वापस लें",
    undoUndo: "बदलाव फिर से लागू करें",
    undoneFiles: "फिर पहले जैसी",
    nothingToUndo: "वापस लेने को कुछ नहीं है। फ़ाइलें पहले जैसी ही हैं।",
    leftFiles: "जैसी थीं, वैसी रहीं",
    confirmUndoTitle: "इस अनुरोध के सारे बदलाव वापस लें?",
    confirmUndoDescription:
      "इसने जो फ़ाइलें बदलीं, वे पहले जैसी हो जाएँगी। जो उसके बाद फिर बदली हैं, वे वैसी ही रहेंगी। यह वापसी भी रद्द की जा सकती है।",
    cancel: "रद्द करें",
    deleteForGood: "हमेशा के लिए हटाएँ",
    emptyTrash: "ट्रैश खाली करें",
    confirmEraseTitle: "यह फ़ाइल हमेशा के लिए हटाएँ?",
    confirmEraseDescription:
      "{{path}} और उसके सारे वर्ज़न मिट जाएँगे। इसे वापस नहीं लाया जा सकता।",
    confirmEmptyTitle: "ट्रैश खाली करें?",
    confirmEmptyDescription:
      "हटाई गई सारी फ़ाइलें और उनके वर्ज़न मिट जाएँगे। इन्हें वापस नहीं लाया जा सकता।",
    trashEmptyTitle: "ट्रैश खाली है",
    trashEmptyMessage:
      "हटाई गई फ़ाइलें यहाँ रहती हैं, जब तक आप उन्हें हमेशा के लिए न हटाएँ।",
    versionTitle: "{{date}} का वर्ज़न",
    emptyTitle: "अभी कोई सेव किया गया वर्ज़न नहीं",
    emptyMessage:
      "इस फ़ाइल का हर बदलाव यहाँ दिखता है। हर फ़ाइल के आखिरी {{perFile}} बदलाव रखे जाते हैं।",
    fileGone:
      "यह फ़ाइल अब मौजूद नहीं है। कोई वर्ज़न रीस्टोर करने पर यह फिर से बन जाएगी।",
    current: "मौजूदा",
    renamed: "नाम बदला",
    byAi: "AI ने बदला",
    byUser: "आपने बदला",
    byBackground: "आपके AI ने खुद से बदला",
    earlierChanges: "इस फ़ाइल के पुराने बदलाव: {{count}}",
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
    failedTitle: "{{name}}: लोड नहीं हुआ",
    failedText: "आपकी फ़ाइलों पर इसका कोई असर नहीं है।",
    retry: "फिर कोशिश करें",
  },
};
