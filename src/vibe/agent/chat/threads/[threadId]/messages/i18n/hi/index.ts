import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  messageRestore: {
    title: "सार्वजनिक संदेश बहाल करें",
    description:
      "सत्यापित रिकॉर्ड से हटाया गया उपयोगकर्ता संदेश बहाल करें और उसका जवाब फिर से जोड़ें।",
    authorId: "लेखक की मूल आईडी",
    authorName: "लेखक का मूल सार्वजनिक नाम",
    createdAt: "मूल तारीख और समय (ISO 8601)",
    parentId: "मूल पैरेंट संदेश की आईडी (पहले संदेश के लिए खाली छोड़ें)",
    childId: "दोबारा जोड़ा जाने वाला जवाब",
    attachmentId: "सहेजी गई इमेज की आईडी (वैकल्पिक)",
    auditReference: "ऑडिट संदर्भ",
    conflict: "थ्रेड, जवाब या सहेजी गई इमेज अब बहाली के विवरण से मेल नहीं खाती।",
    failed: "संदेश बहाल नहीं हो सका।",
    success: "संदेश बहाल हो गया",
  },
  attachmentModeration: {
    messageId: "मैसेज आईडी",
    removeImage: "इमेज हटाएँ",
    imageRemoved: "मॉडरेटर ने इमेज हटाई",
    attachmentRemoved: "मॉडरेटर ने अटैचमेंट हटाया",
    illegal: "गैरकानूनी सामग्री",
    sexualMinors: "नाबालिगों से जुड़ी यौन सामग्री",
    copyright: "कॉपीराइट",
    privacy: "निजता",
    other: "अन्य वजह",
    title: "अटैचमेंट हटाएँ",
    description:
      "सार्वजनिक मैसेज में अटैच की गई फ़ाइलें हमेशा के लिए हटाएँ। मैसेज और बातचीत बनी रहेगी।",
    attachment: "अटैचमेंट",
    all: "सभी अटैचमेंट",
    reason: "वजह",
    note: "नोट (वैकल्पिक, मैसेज के रिकॉर्ड में दिखेगा)",
    submit: "हटाएँ",
    submitting: "हटाया जा रहा है…",
    success: "अटैचमेंट हटा दिए गए",
    successDescription: "चुने गए अटैचमेंट हटा दिए गए।",
    notFound: "यह मैसेज या अटैचमेंट नहीं मिला।",
    forbidden: "आपको इस मैसेज को मॉडरेट करने की अनुमति नहीं है।",
    failed: "अटैचमेंट हटाए नहीं जा सके।",
    canModerate: "सार्वजनिक मैसेज मॉडरेट करें",
  },
  category: "चैट",
  config: {
    folders: {
      private: "प्राइवेट चैट",
      shared: "शेयर्ड चैट",
      public: "पब्लिक चैट",
      incognito: "इनकॉग्निटो चैट",
      background: "बैकग्राउंड थ्रेड",
      remote: "रिमोट चैट",
    },
  },
  tags: {
    messages: "मैसेज",
  },
  generationProgress: {
    thinking: "सोच रहा है…",
    waitsForChoice: "रुका हुआ है। नीचे आपके चुनाव का इंतज़ार है।",
    notArrived:
      "आपका मैसेज अभी तक नहीं पहुँचा है। कनेक्शन से जवाब नहीं मिल रहा, हम कोशिश जारी रखे हुए हैं।",
    receiving: "जवाब आ रहा है…",
    spentSoFar: "अब तक खर्च: {{cost}} क्रेडिट",
  },
  loadingOlderMessages: "पुराने मैसेज लोड हो रहे हैं...",
  loadingNewerMessages: "नए मैसेज लोड हो रहे हैं...",
  scrollUpForOlderMessages: "पुराने मैसेज के लिए ऊपर स्क्रोल करें",
  showOlderMessages: "पुराने मैसेज दिखाएँ",
  showNewerMessages: "नए मैसेज दिखाएँ",
  transcribing: "ऑडियो ट्रांसक्राइब हो रहा है...",
  uploadingAttachments: "फ़ाइलें अपलोड हो रही हैं...",
  attachmentNotStored: "अब इस डिवाइस पर सेव नहीं है (ब्राउज़र स्टोरेज भरा है)",
  gapFill: {
    transcribingAudio: "ऑडियो ट्रांसक्राइब हो रहा है…",
    analyzingImage: "इमेज का विश्लेषण हो रहा है…",
    describingVideo: "वीडियो का विवरण बन रहा है…",
    processingMedia: "मीडिया प्रोसेस हो रहा है…",
    variantUsing: "{{model}} के ज़रिए",
    variantCost: "{{cost}} क्रेडिट",
    transcription: "ट्रांसक्रिप्शन",
    imageDescription: "इमेज का विवरण",
    videoDescription: "वीडियो का विवरण",
    showTranscription: "ट्रांसक्रिप्शन दिखाएँ",
    hideTranscription: "ट्रांसक्रिप्शन छिपाएँ",
    showImageDescription: "इमेज का विवरण दिखाएँ",
    hideImageDescription: "इमेज का विवरण छिपाएँ",
    showVideoDescription: "वीडियो का विवरण दिखाएँ",
    hideVideoDescription: "वीडियो का विवरण छिपाएँ",
  },
  errorCode: "एरर कोड",
  errorActions: {
    busyAfterOutput:
      "जवाब देते समय मॉडल पर ज़्यादा लोड आ गया। अब तक की प्रगति सहेज ली गई है। जहाँ जवाब रुका था, वहीं से आगे बढ़ने के लिए जारी रखें चुनें।",
    retry: "दोबारा कोशिश करें",
    tryAnotherModel: "दूसरा मॉडल आज़माएँ",
    continue: "जारी रखें",
    /** Sent as the user message when Continue is pressed */
    continuePrompt: "जारी रखें",
    /** Sent instead when the turn ended right after tools: no replay */
    continueAfterToolsPrompt:
      "आपने पिछला टर्न टूल चलाने के तुरंत बाद खत्म कर दिया। उनके नतीजे ऊपर सेव हैं। उन्हें दोबारा न चलाएं। उन्हीं नतीजों से जवाब दें, फिर अगले कदम पर बढ़ें।",
  },
  answerNotStarted: {
    label: "जवाब शुरू नहीं हुआ",
    hint: "आपका मैसेज सेव है। जवाब शुरू करने के लिए दोबारा कोशिश करें।",
  },
  streamInterrupted: {
    label: "जनरेशन रुक गया",
    hint: "अधूरा जवाब सेव हो गया। आगे बढ़ने के लिए नया मैसेज भेजें।",
  },
  contentFiltered: {
    label: "प्रोवाइडर कंटेंट फ़िल्टर",
  },
  errorFeedback: {
    autoReported: "एरर की रिपोर्ट अपने आप भेज दी गई",
    helpFix: "इसे ठीक करने में हमारी मदद करें",
    autoContext: "[ऑटो-जनरेटेड एरर रिपोर्ट]",
    errorLabel: "एरर",
    causeLabel: "वजह",
    userContextLabel: "यहाँ और जानकारी जोड़ें (वैकल्पिक)",
    separator: "·",
  },
  compacting: {
    title: "हिस्ट्री छोटी की गई",
    loading: "हिस्ट्री छोटी हो रही है...",
    summarizing: "बातचीत का सार बन रहा है...",
  },
  get: {
    title: "थ्रेड के मैसेज की सूची",
    titleShort: "मैसेज",
    description:
      "चैट के संदेशों का एक पेज पढ़ें, सबसे नए से शुरू करके। content में जवाब का टेक्स्ट होता है, reasoning में उससे पहले मॉडल की सोच।",
    pagination: {
      before: "इस संदेश आईडी से पहले",
      after: "इस संदेश आईडी के बाद",
      limit: "हर पन्ने पर संदेश",
    },
    container: {
      title: "मैसेज",
      description: "थ्रेड के मैसेज की सूची",
    },
    threadId: {
      label: "थ्रेड ID",
      description: "जिस थ्रेड के मैसेज चाहिए उसकी ID",
    },
    rootFolderId: {
      label: "रूट फ़ोल्डर",
      description:
        "थ्रेड का रूट फ़ोल्डर। Incognito चैट सर्वर पर कभी स्टोर नहीं होतीं, इसलिए उनके मैसेज की सूची नहीं मिलती।",
    },
    leafMessageId: {
      label: "लीफ़ मैसेज ID",
      description: "मौजूदा ब्रांच का लीफ़ मैसेज ID",
    },
    response: {
      title: "मैसेज रिस्पॉन्स",
      description: "थ्रेड के मैसेज की सूची",
      messages: {
        message: {
          title: "मैसेज",
          id: {
            content: "मैसेज ID",
          },
          threadId: {
            content: "थ्रेड ID",
          },
          role: {
            content: "रोल",
          },
          content: {
            content: "कंटेंट",
          },
          parentId: {
            content: "पैरेंट मैसेज ID",
          },
          authorId: {
            content: "ऑथर ID",
          },
          isAI: {
            content: "AI है",
          },
          model: {
            content: "मॉडल",
          },
          skill: {
            content: "स्किल",
          },
          tokens: {
            content: "टोकन",
          },
          sequenceId: {
            content: "सीक्वेंस ID",
          },

          toolCalls: {
            content: "टूल कॉल",
          },
          createdAt: {
            content: "बनाने का समय",
          },
          updatedAt: {
            content: "अपडेट का समय",
          },
        },
      },
    },
    errors: {
      storedUnreadable: {
        title:
          "आपका ब्राउज़र अभी इस चैट के सेव किए गए मैसेज नहीं पढ़ पा रहा है। ब्राउज़र को बंद करके फिर से खोलें। आप यहाँ आगे लिख सकते हैं: पुराने मैसेज मिटेंगे नहीं।",
      },
      validation: {
        title: "वैलिडेशन एरर",
        description: "रिक्वेस्ट के पैरामीटर सही नहीं हैं",
      },
      network: {
        title: "नेटवर्क एरर",
        description: "सर्वर से कनेक्ट नहीं हो पा रहा",
      },
      unauthorized: {
        title: "अनुमति नहीं है",
        description: "मैसेज देखने के लिए लॉग इन करें",
      },
      forbidden: {
        title: "एक्सेस नहीं है",
        description: "आपको ये मैसेज देखने की अनुमति नहीं है",
        incognitoNotAllowed:
          "इनकॉग्निटो इतिहास डिवाइस पर ही रहता है। चैट उसी डिवाइस और ऐप या ब्राउज़र में खोलें जहाँ आपने उसे शुरू किया था।",
      },
      notFound: {
        title: "नहीं मिला",
        description: "थ्रेड नहीं मिला",
      },
      server: {
        title: "सर्वर एरर",
        description: "सर्वर में अंदरूनी गड़बड़ी हुई",
        detail: "सर्वर एरर: {{error}}",
      },
      unknown: {
        title: "अनजान एरर",
        description: "कुछ अनपेक्षित गड़बड़ी हुई",
      },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "आपके बदलाव सेव नहीं हुए हैं",
      },
      conflict: {
        title: "टकराव",
        description: "बदलावों में टकराव हुआ",
      },
    },
    success: {
      title: "सफल",
      description: "मैसेज मिल गए",
    },
  },
  post: {
    title: "मैसेज बनाएँ",
    titleShort: "मैसेज बनाएँ",
    description: "चैट थ्रेड में नया मैसेज बनाएँ",
    form: {
      title: "नया मैसेज",
      description: "थ्रेड में मैसेज बनाएँ",
    },
    sections: {
      message: {
        title: "मैसेज की जानकारी",
        description: "मैसेज का कंटेंट और सेटिंग्स",
      },
    },
    threadId: {
      label: "थ्रेड ID",
      description: "जिस थ्रेड में मैसेज जोड़ना है उसकी ID",
    },
    rootFolderId: {
      label: "रूट फ़ोल्डर",
      description: "थ्रेड का रूट फ़ोल्डर (क्लाइंट राउटिंग के लिए)",
    },
    id: {
      label: "मैसेज ID",
      description: "क्लाइंट से बनाया गया मैसेज ID",
    },
    content: {
      label: "कंटेंट",
      description: "मैसेज का कंटेंट",
      placeholder: "मैसेज लिखें...",
    },
    role: {
      label: "रोल",
      description: "मैसेज का रोल (user, assistant, system)",
    },
    parentId: {
      label: "पैरेंट मैसेज",
      description: "ब्रांचिंग के लिए पैरेंट मैसेज ID",
    },
    model: {
      label: "मॉडल",
      description: "जवाब के लिए AI मॉडल",
    },
    skill: {
      label: "स्किल",
      description: "इस मैसेज के लिए AI स्किल या पर्सोना",
    },
    metadata: {
      label: "मेटाडेटा",
      description: "मैसेज का मेटाडेटा (अटैचमेंट, टोकन वगैरह)",
    },
    response: {
      title: "बनाया गया मैसेज",
      description: "नए बने मैसेज की जानकारी",
      message: {
        title: "मैसेज",
        id: {
          content: "मैसेज ID",
        },
        threadId: {
          content: "थ्रेड ID",
        },
        role: {
          content: "रोल",
        },
        content: {
          content: "कंटेंट",
        },
        parentId: {
          content: "पैरेंट मैसेज ID",
        },
        createdAt: {
          content: "बनाने का समय",
        },
        updatedAt: {
          content: "अपडेट का समय",
        },
      },
    },
    errors: {
      validation: {
        title: "वैलिडेशन एरर",
        description: "मैसेज का डेटा सही नहीं है",
        parentNotFound: "पैरेंट मैसेज नहीं मिला",
      },
      network: {
        title: "नेटवर्क एरर",
        description: "सर्वर से कनेक्ट नहीं हो पा रहा",
      },
      unauthorized: {
        title: "अनुमति नहीं है",
        description: "मैसेज बनाने के लिए लॉग इन करें",
      },
      forbidden: {
        title: "एक्सेस नहीं है",
        description: "आपको मैसेज बनाने की अनुमति नहीं है",
        incognitoNotAllowed: "इनकॉग्निटो थ्रेड सर्वर पर नहीं खुल सकते",
      },
      notFound: {
        title: "नहीं मिला",
        description: "थ्रेड नहीं मिला",
      },
      server: {
        title: "सर्वर एरर",
        description: "सर्वर में अंदरूनी गड़बड़ी हुई",
        detail: "सर्वर एरर: {{error}}",
      },
      unknown: {
        title: "अनजान एरर",
        description: "कुछ अनपेक्षित गड़बड़ी हुई",
      },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "आपके बदलाव सेव नहीं हुए हैं",
      },
      conflict: {
        title: "टकराव",
        description: "बदलावों में टकराव हुआ",
      },
      createFailed: {
        title: "मैसेज नहीं बन सका",
        description: "मैसेज बनाते समय गड़बड़ी हुई",
      },
    },
    success: {
      title: "सफल",
      description: "मैसेज बन गया",
    },
  },
  enums: {
    role: {
      user: "यूज़र",
      assistant: "असिस्टेंट",
    },
  },
  debugView: {
    systemPromptTitle: "सिस्टम प्रॉम्प्ट",
    copied: "कॉपी हो गया!",
    systemMessageHint: "सिस्टम मैसेज (यूज़र को नहीं दिखता)",
    systemPromptLabel: "सिस्टम प्रॉम्प्ट · सबसे पहले · कैश्ड",
    upcomingContextLabel: "आने वाला असिस्टेंट कॉन्टेक्स्ट · आखिरी मैसेज",
  },
  widget: {
    common: {
      send: "भेजें",
      sending: "भेजा जा रहा है...",
      cancel: "रद्द करें",
      close: "बंद करें",
      copyButton: {
        copied: "कॉपी हो गया!",
        copyFailed: "कॉपी रुक गई",
        copyToClipboard: "क्लिपबोर्ड पर कॉपी करें",
        copyAsMarkdown: "Markdown में कॉपी करें",
        copyAsText: "सादे टेक्स्ट में कॉपी करें",
      },
      viewModeToggle: {
        linearView: "लीनियर व्यू",
        threadedView: "थ्रेडेड व्यू",
        flatView: "फ़्लैट व्यू",
        debugView: "डीबग व्यू",
      },
      userMessageActions: {
        branch: "ब्रांच",
        retry: "दोबारा कोशिश करें",
        deleteMessage: "मैसेज हटाएँ",
        cancelLoading: "लोडिंग रद्द करें",
        stopAudio: "ऑडियो रोकें",
        playAudio: "ऑडियो चलाएँ ({{cost}} क्रेडिट)",
      },
      assistantMessageActions: {
        answerAsAI: "AI के तौर पर जवाब दें",
        cancelLoading: "लोडिंग रद्द करें",
        stopAudio: "ऑडियो रोकें",
        playAudio: "ऑडियो चलाएँ ({{cost}} क्रेडिट)",
        actualCostUsed: "असल में लगा खर्च",
        credits: "क्रेडिट",
        creditsAcrossTurns: "क्रेडिट, कई संदेशों का कुल",
        tokens: "टोकन",
        tokensUsed: "इस्तेमाल हुए टोकन",
        inputTokens: "इनपुट",
        outputTokens: "आउटपुट",
        cachedTokens: "कैश्ड",
        cachedPercent: "{{percent}}% कैश्ड",
        cachedPercentTitle:
          "इनपुट टोकन का {{percent}}% कैश से आया, इसलिए खर्च कम हुआ",
        cached: "कैश्ड",
        pipeline: "पाइपलाइन",
        timeToFirstToken: "पहले टोकन तक {{seconds}} सेकंड",
        timeToFirstTokenTitle: "पहले टोकन तक का समय",
        streamingTime: "{{seconds}} सेकंड स्ट्रीमिंग",
        streamingTimeTitle: "स्ट्रीमिंग का कुल समय",
        cacheWriteTokens: "कैश राइट",
        cacheWrite: "{{tokens}} कैश में लिखे गए",
        cacheWriteTitle:
          "इस रिक्वेस्ट में {{tokens}} टोकन कैश में लिखे गए (कैश राइट रेट पर बिल)",
        deleteMessage: "मैसेज हटाएँ",
        upvote: "अपवोट",
        downvote: "डाउनवोट",
      },
      generatedMediaActions: {
        copy: "कॉपी करें",
        copied: "कॉपी हो गया",
        download: "डाउनलोड करें",
        showPrompt: "प्रॉम्प्ट दिखाएँ",
        hidePrompt: "प्रॉम्प्ट छिपाएँ",
      },
    },
    messages: {
      assistant: "असिस्टेंट",
      anonymous: "अनजान",
      you: "आप",
      edited: "एडिट किया गया",
      branch: {
        previous: "पिछली ब्रांच",
        next: "अगली ब्रांच",
      },
      authorWithId: "{{name}} ({{id}})",
    },
    linearView: {
      answerModal: {
        title: "AI के तौर पर जवाब दें",
        description: "इस मैसेज पर AI से जवाब बनवाएँ",
        inputPlaceholder: "AI के लिए कॉन्टेक्स्ट जोड़ें...",
        confirmLabel: "जनरेट करें",
      },
      retryModal: {
        title: "दूसरे मॉडल से दोबारा करें",
        description: "इस जवाब को किसी दूसरे मॉडल से दोबारा बनवाएँ",
        confirmLabel: "दोबारा कोशिश करें",
      },
    },
    threadedView: {
      replyModal: {
        title: "जवाब दें",
        description: "इस पोस्ट के जवाब में मैसेज भेजें",
        inputPlaceholder: "अपना जवाब लिखें...",
        confirmLabel: "जवाब दें",
      },
      actions: {
        reply: "जवाब दें",
        replyToMessage: "इस मैसेज का जवाब दें",
        branch: "ब्रांच",
        branchMessage: "एडिट करें और ब्रांच बनाएँ",
        retry: "दोबारा कोशिश करें",
        retryWithDifferent: "दूसरे मॉडल से दोबारा करें",
        answerAsAI: "AI के तौर पर जवाब दें",
        generateAIResponse: "AI जवाब बनवाएँ",
        cancelLoading: "लोडिंग रद्द करें",
        stop: "रोकें",
        stopAudio: "ऑडियो रोकें",
        playAudio: "ऑडियो चलाएँ ({{cost}} क्रेडिट)",
        delete: "हटाएँ",
        deleteMessage: "मैसेज हटाएँ",
        share: "शेयर करें",
        copyPermalink: "परमालिंक कॉपी करें",
        upvote: "अपवोट",
        downvote: "डाउनवोट",
        play: "चलाएँ",
        cancel: "रद्द करें",
        parent: "पैरेंट पर जाएँ",
      },
      answerModal: {
        title: "AI के तौर पर जवाब दें",
        description: "इस मैसेज पर AI से जवाब बनवाएँ",
        inputPlaceholder: "AI के लिए कॉन्टेक्स्ट जोड़ें...",
        confirmLabel: "जनरेट करें",
      },
      retryModal: {
        title: "दूसरे मॉडल से दोबारा करें",
        description: "इस जवाब को किसी दूसरे मॉडल से दोबारा बनवाएँ",
        confirmLabel: "दोबारा कोशिश करें",
      },
      anonymous: "अनजान",
      assistantFallback: "असिस्टेंट",
      userFallback: "यूज़र",
      youLabel: "आप",
      authorWithId: "{{name}} ({{id}})",
      reply: "जवाब",
      replies: "जवाब",
      expandReplies: "जवाब खोलें",
      collapseReplies: "जवाब समेटें",
      continueThread: "थ्रेड जारी रखें ({{count}} {{replyText}})",
    },
    flatView: {
      replyModal: {
        title: "जवाब दें",
        description: "इस पोस्ट के जवाब में मैसेज भेजें",
        inputPlaceholder: "अपना जवाब लिखें...",
        confirmLabel: "जवाब दें",
      },
      actions: {
        reply: "जवाब दें",
        replyToMessage: "इस मैसेज का जवाब दें",
        branch: "ब्रांच",
        branchMessage: "एडिट करें और ब्रांच बनाएँ",
        retry: "दोबारा कोशिश करें",
        retryWithDifferent: "दूसरे मॉडल से दोबारा करें",
        answerAsAI: "AI के तौर पर जवाब दें",
        generateAIResponse: "AI जवाब बनवाएँ",
        delete: "हटाएँ",
        deleteMessage: "मैसेज हटाएँ",
        copyReference: "रेफ़रेंस कॉपी करें",
        upvote: "अपवोट",
        downvote: "डाउनवोट",
      },
      answerModal: {
        title: "AI के तौर पर जवाब दें",
        description: "इस मैसेज पर AI से जवाब बनवाएँ",
        inputPlaceholder: "AI के लिए कॉन्टेक्स्ट जोड़ें...",
        confirmLabel: "जनरेट करें",
      },
      retryModal: {
        title: "दूसरे मॉडल से दोबारा करें",
        description: "इस जवाब को किसी दूसरे मॉडल से दोबारा बनवाएँ",
        confirmLabel: "दोबारा कोशिश करें",
      },
      anonymous: "अनजान",
      assistantFallback: "असिस्टेंट",
      youLabel: "आप",
      replyingTo: "इसके जवाब में",
      replies: "जवाब:",
      clickToCopyRef: "रेफ़रेंस कॉपी करने के लिए क्लिक करें",
      postsById: "इस ID की {{count}} पोस्ट",
      idLabel: "ID: {{id}}",
    },
    debugView: {
      systemMessageHint: "सिस्टम मैसेज (यूज़र को नहीं दिखता)",
    },
    userProfile: {
      recentPosts: "हाल की पोस्ट",
      noPostsYet: "अभी कोई पोस्ट नहीं",
      postCount: "{{count}} पोस्ट",
    },
    screenshot: {
      capture: "स्क्रीनशॉट लें",
      capturing: "कैप्चर हो रहा है...",
    },
    shareDialog: {
      title: "थ्रेड शेयर करें",
    },
    messageEditor: {
      filesMissingRetry:
        "इस मैसेज की एक फ़ाइल लोड नहीं हुई। अभी दोबारा कोशिश करने पर वह फ़ाइल शामिल नहीं होगी।",
      filesMissing:
        "इस मैसेज की एक फ़ाइल लोड नहीं हुई। उसे फिर से जोड़ें, या उसके बिना आगे बढ़ने के लिए एक बार और भेजें।",
      titles: {
        branch: "एडिट करें और ब्रांच बनाएँ",
        reply: "जवाब दें",
        cancel: "रद्द करें",
      },
      hint: {
        branch: "एडिट करने पर नई ब्रांच बनती है",
        reply: "अपना जवाब लिखें",
      },
    },
    input: {
      keyboardShortcuts: {
        press: "दबाएँ",
        enter: "Enter",
        shiftEnter: "Shift+Enter",
        forNewLine: "नई लाइन के लिए",
      },
    },
    voiceMode: {
      callMode: "कॉल मोड",
      callModeDescription: "AI आवाज़ में जवाब देगा",
      tapToRecord: "रिकॉर्ड करने के लिए टैप करें",
    },
    steps: {
      thinking: "सोच रहा है",
      working: "काम जारी है",
      runningTool: "{{tool}} चला रहा है",
      thoughtProcess: "सोचने की प्रक्रिया",
      thoughtFor: "{{duration}} तक सोचा",
      usedTools_one: "{{count}} टूल इस्तेमाल किया",
      usedTools_other: "{{count}} टूल इस्तेमाल किए",
      usedToolsIn_one: "{{duration}} में {{count}} टूल इस्तेमाल किया",
      usedToolsIn_other: "{{duration}} में {{count}} टूल इस्तेमाल किए",
      failed_one: "{{count}} विफल",
      failed_other: "{{count}} विफल",
      declined_one: "{{count}} अस्वीकृत",
      declined_other: "{{count}} अस्वीकृत",
      stopped_one: "{{count}} रोका गया",
      stopped_other: "{{count}} रोके गए",
      // What a run of tool calls did, by kind and plural form.
      results: {
        filesChecked: {
          one: "{{count}} फ़ाइल जाँची",
          few: "{{count}} फ़ाइलें जाँचीं",
          other: "{{count}} फ़ाइलें जाँचीं",
        },
        findings: {
          one: "{{count}} बात मिली",
          few: "{{count}} बातें मिलीं",
          other: "{{count}} बातें मिलीं",
        },
        filesChanged: {
          one: "{{count}} फ़ाइल बदली",
          few: "{{count}} फ़ाइलें बदलीं",
          other: "{{count}} फ़ाइलें बदलीं",
        },
        deleted: {
          one: "{{count}} चीज़ हटाई",
          few: "{{count}} चीज़ें हटाईं",
          other: "{{count}} चीज़ें हटाईं",
        },
        moved: {
          one: "{{count}} चीज़ दूसरी जगह रखी",
          few: "{{count}} चीज़ें दूसरी जगह रखीं",
          other: "{{count}} चीज़ें दूसरी जगह रखीं",
        },
        images: {
          one: "{{count}} इमेज",
          few: "{{count}} इमेज",
          other: "{{count}} इमेज",
        },
        videos: {
          one: "{{count}} वीडियो",
          few: "{{count}} वीडियो",
          other: "{{count}} वीडियो",
        },
        tracks: {
          one: "{{count}} म्यूज़िक ट्रैक",
          few: "{{count}} म्यूज़िक ट्रैक",
          other: "{{count}} म्यूज़िक ट्रैक",
        },
        filesRead: {
          one: "{{count}} फ़ाइल पढ़ी",
          few: "{{count}} फ़ाइलें पढ़ीं",
          other: "{{count}} फ़ाइलें पढ़ीं",
        },
        pagesRead: {
          one: "{{count}} पेज पढ़ा",
          few: "{{count}} पेज पढ़े",
          other: "{{count}} पेज पढ़े",
        },
        searches: {
          one: "{{count}} बार खोजा",
          few: "{{count}} बार खोजा",
          other: "{{count}} बार खोजा",
        },
        codeRuns: {
          one: "{{count}} बार कोड चलाया",
          few: "{{count}} बार कोड चलाया",
          other: "{{count}} बार कोड चलाया",
        },
      },
      done: "हो गया",
      show: "स्टेप दिखाएं",
      hide: "स्टेप छिपाएं",
      durationSeconds: "{{seconds}} सेकंड",
      durationMinutes: "{{minutes}} मिनट {{seconds}} सेकंड",
    },
    batchToolConfirmation: {
      title: "बैच टूल कॉल कन्फ़र्म करें",
    },
    queue: {
      badge: "कतार में",
      cancelTooltip: "कतार से हटाकर इनपुट में वापस लाएँ",
      nextStep: "मॉडल इसे अपने अगले चरण में पढ़ेगा",
      afterReply: "इस जवाब के बाद चलेगा",
      addedToReply: "जवाब में शामिल किया गया",
    },
  },
  flatView: {
    timestamp: {
      sun: "रवि",
      mon: "सोम",
      tue: "मंगल",
      wed: "बुध",
      thu: "गुरु",
      fri: "शुक्र",
      sat: "शनि",
      format:
        "{{month}}/{{day}}/{{year}}({{dayName}}){{hours}}:{{mins}}:{{secs}}",
    },
  },
};
