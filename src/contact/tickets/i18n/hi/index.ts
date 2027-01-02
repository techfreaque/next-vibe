import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  attachments: {
    label: "अटैचमेंट",
    description:
      "कुल 5 MB तक के अधिकतम 5 दस्तावेज़ या चित्र चुनें या यहाँ खींचकर छोड़ें। टूल में फ़ाइल पाथ या सेव की गई फ़ाइलों के रेफ़रेंस दें। (@path).",
  },
  replyProtection: {
    allowSecondReply: "दूसरे जवाब की अनुमति दें",
    secondReplyReason: "दूसरा जवाब भेजने की वजह",
  },
  tags: {
    supportTickets: "सपोर्ट टिकट",
    bugReports: "बग रिपोर्ट",
    featureRequests: "फ़ीचर रिक्वेस्ट",
    supportQueue: "सपोर्ट क्यू",
  },

  enums: {
    assignee: {
      me: "मुझे सौंपे गए",
      unassigned: "किसी को नहीं सौंपे गए",
    },
    category: {
      bug: "बग",
      featureRequest: "फ़ीचर रिक्वेस्ट",
      question: "सवाल",
      billing: "बिलिंग",
      other: "अन्य",
    },
    author: {
      user: "ग्राहक",
      support: "सपोर्ट",
      note: "इंटरनल नोट",
    },
    replyKind: {
      reply: "ग्राहक को जवाब",
      note: "इंटरनल नोट",
      userEmail: "ग्राहक का ईमेल",
    },
  },

  /** Contact status values, labelled in this scope too. */
  status: {
    new: "खुला",
    inProgress: "काम चल रहा है",
    waitingForUser: "ग्राहक के जवाब का इंतज़ार",
    resolved: "हल हो गया",
    closed: "बंद",
  },
  /** Contact priority values, labelled in this scope too. */
  priority: {
    low: "कम",
    medium: "मध्यम",
    high: "ज़्यादा",
    urgent: "बहुत ज़रूरी",
  },
  /** Contact form subjects, labelled in this scope too. */
  subject: {
    helpSupport: "मदद और सपोर्ट",
    generalInquiry: "सामान्य सवाल",
    technicalSupport: "टेक्निकल सपोर्ट",
    accountQuestion: "अकाउंट से जुड़ा सवाल",
    billingQuestion: "बिलिंग से जुड़ा सवाल",
    salesInquiry: "सेल्स पूछताछ",
    featureRequest: "फ़ीचर रिक्वेस्ट",
    bugReport: "बग रिपोर्ट",
    feedback: "फ़ीडबैक",
    complaint: "शिकायत",
    partnership: "पार्टनरशिप",
    investment: "निवेश",
    other: "अन्य",
  },

  fields: {
    assignee: "ज़िम्मेदार",
    supportAgents: "सपोर्ट टीम",
    accessToken: {
      label: "एक्सेस टोकन",
      description:
        "सपोर्ट मेल में आए टिकट लिंक से। साइन इन किए बिना सिर्फ़ यही टिकट खोलता है।",
    },
    id: "ID",
    ticketId: {
      label: "टिकट",
      description: "टिकट नंबर, जैसे T-42, या टिकट ID।",
      placeholder: "T-42",
    },
    ticketRef: "टिकट",
    ticketUrl: "टिकट लिंक",
    title: "टाइटल",
    category: "कैटेगरी",
    status: "स्टेटस",
    priority: "प्रायोरिटी",
    subject: "कॉन्टैक्ट फ़ॉर्म का विषय",
    messageCount: "मैसेज",
    lastMessagePreview: "आख़िरी मैसेज",
    lastMessageAuthor: "आख़िरी मैसेज किसका",
    lastActivityAt: "आख़िरी एक्टिविटी",
    createdAt: "खुला",
    authorType: "किसकी ओर से",
    authorName: "नाम",
    body: "मैसेज",
    emailDelivered: "ईमेल पहुँच गया",
    emailWaiting: "ईमेल भेजे जाने के इंतज़ार में",
    sourceMailbox: "मेलबॉक्स",
    requesterName: "ग्राहक",
    requesterEmail: "ईमेल",
    isGuest: "गेस्ट",
    waitingOnSupport: "जवाब बाकी है",
    userId: "यूज़र ID",
    leadId: "लीड ID",
    locale: "भाषा",
    page: "किस पेज से भेजा",
  },

  list: {
    title: "मेरे सपोर्ट टिकट",
    titleShort: "सपोर्ट टिकट",
    description:
      "आपकी बग रिपोर्ट, फ़ीचर रिक्वेस्ट और सवाल, स्टेटस और सपोर्ट के आख़िरी जवाब के साथ। जवाब के लिए इनबॉक्स नहीं, यहाँ देखें।",
    openCount: "खुले टिकट",
    status: {
      label: "स्टेटस",
      description: "सिर्फ़ इन स्टेटस वाले टिकट दिखाएँ।",
      placeholder: "सभी स्टेटस",
    },
    success: {
      title: "टिकट लोड हो गए",
      description: "आपके सपोर्ट टिकट अपडेट हैं।",
    },
  },

  detail: {
    title: "सपोर्ट टिकट",
    titleShort: "टिकट",
    description:
      "आपका एक सपोर्ट टिकट पूरी बातचीत के साथ: आपके मैसेज और सपोर्ट का हर जवाब।",
    success: {
      title: "टिकट लोड हो गया",
      description: "पूरी बातचीत दिख रही है।",
    },
  },

  reply: {
    title: "सपोर्ट टिकट पर जवाब दें",
    titleShort: "जवाब दें",
    description:
      "अपने किसी सपोर्ट टिकट में मैसेज जोड़ें। हल हो चुका या बंद टिकट फिर से खुल जाता है और सपोर्ट को आपका मैसेज मिल जाता है। AI इसे तभी भेजता है जब व्यक्ति कहे या हामी भरे, कभी उसके या उसकी सामग्री के बारे में नहीं, और कुछ मनगढ़ंत नहीं। पहले व्यक्ति पूरा टेक्स्ट पढ़कर पुष्टि करता है।",
    message: {
      label: "मैसेज",
      description: "आप सपोर्ट को क्या बताना चाहते हैं।",
      placeholder: "अपना जवाब लिखें…",
    },
    response: {
      success: "आपका मैसेज टिकट {{ticketRef}} में जुड़ गया है। सपोर्ट को मिल गया है।",
    },
    success: {
      title: "मैसेज भेज दिया",
      description: "सपोर्ट को आपका मैसेज मिल गया है।",
    },
  },

  resolve: {
    title: "सपोर्ट टिकट को हल हुआ मार्क करें",
    titleShort: "हल हुआ मार्क करें",
    description:
      "बताएं कि आपका सपोर्ट टिकट हल हो गया है। टिकट हल हुआ मान लिया जाएगा; दोबारा लिखने पर यह फिर से खुल जाएगा। AI ऐसा तभी करता है जब व्यक्ति कहे कि समस्या हल हो गई है या ऐसा करने को कहे।",
    response: {
      success:
        "टिकट {{ticketRef}} हल हो गया। कभी भी इस पर लिखें, यह फिर से खुल जाएगा।",
    },
    success: {
      title: "टिकट हल हुआ",
      description:
        "अच्छा लगा कि अब सब ठीक है। टिकट हल हुआ मानकर बंद कर दिया गया है।",
    },
  },

  autoResolve: {
    title: "बिना जवाब वाले सपोर्ट टिकट अपने आप हल करें",
    titleShort: "टिकट अपने आप हल करें",
    description: "जुड़े हुए सभी काम पूरे होने के बाद बिना जवाब वाले टिकट हल माने जाते हैं।",
    dryRun: {
      label: "ड्राई रन",
      description: "सिर्फ़ ऐसे टिकट गिनें, कुछ न बदलें।",
    },
    resolved: "हल किए गए",
    due: "बाकी",
    success: {
      title: "जांच पूरी",
      description: "शर्तें पूरी करने वाले सहायता टिकट संसाधित किए गए।",
    },
    taskName: "सपोर्ट टिकट: अपने आप हल करना",
    taskDescription:
      "जुड़े हुए सभी काम पूरे होने के बाद बिना जवाब वाले टिकट हल माने जाते हैं।",
  },

  feedback: {
    impactLabel: "फ़ीडबैक का असर",
    tasksLabel: "जुड़े हुए प्रोजेक्ट टास्क",
    stateLabel: "फ़ीडबैक का इनाम",
    grantedLabel: "दिए गए क्रेडिट",
    summaryLabel: "जारी किया गया बदलाव",
    summaryHelp:
      "रिपोर्ट भेजने वाले की भाषा में लिखें कि क्या जारी हुआ। यह संदेश उन्हें दिखेगा। यह लिखने के बाद ही इनाम मिलेगा।",
    tasksHelp:
      "जुड़े हुए टास्क की जगह ये प्रोजेक्ट टास्क ID लगाएँ। सभी लिंक हटाने के लिए खाली सूची भेजें।",
    topUpLabel: "अतिरिक्त क्रेडिट का वादा",
    topUpHelp: "पुराने इनाम और नई राशि का अंतर देकर पहले का वादा पूरा करें।",
    legacyGrantLabel: "सुझाव के लिए पहले मिला इनाम",
    legacyGrantHelp: "उस पुराने, सत्यापित इनाम को जोड़ें जिसमें टिकट नंबर दर्ज नहीं था।",
    invalidTasks: "एक या अधिक प्रोजेक्ट टास्क नहीं मिले।",
    invalidLegacyGrant:
      "इस ट्रांज़ैक्शन में रिपोर्ट भेजने वाले को फ़ीडबैक का मान्य इनाम नहीं दिया गया था।",
    impact: {
      criticalBug: "गंभीर बग (1,500)",
      bug: "बग ठीक किया गया (800)",
      feature: "फ़ीचर जारी किया गया (400)",
      smallFix: "इंटरफ़ेस या टेक्स्ट में छोटा सुधार (200)",
      none: "सवाल, डुप्लिकेट या पहले से ज्ञात समस्या (0)",
    },
    state: {
      unclassified: "असर तय नहीं है",
      noReward: "कोई इनाम नहीं",
      needsAccount: "रिपोर्ट भेजने वाले का खाता चाहिए",
      needsTasks: "कोई टास्क नहीं जुड़ा",
      needsSummary: "जारी किया गया बदलाव नहीं लिखा",
      waiting: "रिलीज़ का इंतज़ार है",
      legacyPaid: "पुराने नियम के तहत दिया गया",
      granted: "क्रेडिट दिए गए",
    },
    shipped: "आपकी रिपोर्ट “{{title}}” से जुड़ा बदलाव अब उपलब्ध है।",
    credited: "आपके फ़ीडबैक के लिए +{{amount}} क्रेडिट। धन्यवाद!",
    save: "फ़ीडबैक की जानकारी सेव करें",
    linkTask: "काम लिंक करें",
    unlinkTask: "“{{title}}” का लिंक हटाएँ",
    unavailableTask: "काम उपलब्ध नहीं है",
    empty: "कोई नहीं",
  },

  notes: {
    feedbackNoAccount:
      "इस टिकट से कोई खाता जुड़ा नहीं था, इसलिए फ़ीडबैक क्रेडिट नहीं दिए गए।",
  },
  mailSync: {
    customer: "ग्राहक का ईमेल",
    reviewedMatches: "जाँचे गए मिलान (हर पंक्ति में एक टिकट और Message-ID)",
    title: "मेलबॉक्स के जवाब टिकट में जोड़ें",
    titleShort: "टिकट मेल सिंक",
    description:
      "सहायता पते पर आए ईमेल से टिकट बनाता है और सहायता मेलबॉक्स की प्रतिक्रियाएँ जोड़ता है। पहले ईमेल की बातचीत खोजता है, फिर उसी प्रेषक का खुला टिकट। ईमेल की पढ़ी गई स्थिति नहीं बदलती।",
    dryRun: {
      label: "ड्राई रन",
      description: "सिर्फ़ बताएं कि क्या जुड़ेगा, कुछ न बदलें।",
    },
    days: {
      label: "कितने दिन पीछे",
      description:
        "दोनों फ़ोल्डर कितने दिन पीछे तक पढ़े जाएं। सामान्य रन में 2, पुराने टिकट भरने के लिए ज़्यादा।",
    },
    mailboxes: "मेलबॉक्स",
    listed: "मिले मेल",
    repliesFiled: "जोड़े गए जवाब",
    answersFiled: "जोड़े गए ग्राहक जवाब",
    alreadyOnTicket: "टिकट में पहले से",
    unsubscribed: "जवाब से अनसब्सक्राइब",
    ticketRefs: "टिकट",
    failedMailboxes: "न पहुंचे मेलबॉक्स",
    success: {
      title: "मेलबॉक्स सिंक हो गए",
      description: "ग्राहक को दिया हर जवाब टिकट में है।",
    },
    taskName: "सपोर्ट टिकट: मेलबॉक्स जवाब सिंक",
    taskDescription:
      "हर 5 मिनट: सपोर्ट मेलबॉक्स से भेजे गए जवाब और उन पर ग्राहकों के जवाब उनके टिकट में जोड़ना।",
    errors: {
      notConfigured: "इस इंस्टेंस पर कोई सपोर्ट मेलबॉक्स सेट नहीं है।",
      mailbox: "सपोर्ट मेलबॉक्स पढ़े नहीं जा सके। एरर लॉग देखें।",
    },
  },
  mailIntake: {
    title: "ग्राहकों के मेल जवाब टिकट में जोड़ें",
    titleShort: "टिकट मेल",
    description:
      "सपोर्ट मेलबॉक्स के वे बिना पढ़े मेल पढ़ता है जिनमें [#T-42] जैसा टिकट नंबर हो। भेजने वाला उसी टिकट का ग्राहक हो, तो नया टेक्स्ट उसके मैसेज के रूप में टिकट में जुड़ता है, टिकट फिर से खुलता है और मेल पढ़ा हुआ मार्क होता है। बाकी मेल बिना पढ़े रहते हैं। हर 5 मिनट में चलता है।",
    dryRun: {
      label: "ड्राई रन",
      description: "सिर्फ़ बताएं कि क्या जुड़ेगा, कुछ न बदलें।",
    },
    limit: {
      label: "हर रन में मेल",
      description: "एक रन में सबसे नए कितने बिना पढ़े टिकट मेल पढ़े जाएं।",
    },
    scanned: "पढ़े गए मेल",
    filed: "टिकट में जोड़े गए",
    skipped: "बिना पढ़े छोड़े गए",
    ticketRefs: "टिकट",
    success: {
      title: "मेलबॉक्स जांचा गया",
      description: "ग्राहकों के जवाब उनके टिकट में हैं।",
    },
    taskName: "सपोर्ट टिकट: मेल जवाब जोड़ना",
    taskDescription:
      "हर 5 मिनट: सपोर्ट मेलबॉक्स से ग्राहकों के जवाब उनके टिकट में जोड़ना।",
    errors: {
      notConfigured: "इस इंस्टेंस पर कोई सपोर्ट मेलबॉक्स सेट नहीं है।",
      mailbox: "सपोर्ट मेलबॉक्स पढ़ा नहीं जा सका। एरर लॉग देखें।",
    },
  },
  admin: {
    workflow: {
      byPerson: "हर व्यक्ति का इंतज़ार",
      byTicket: "अलग-अलग अनुरोध देखें",
      waitingPeople: "जवाब का इंतज़ार कर रहे लोग: {{count}}",
      replyHistory: "पहले दिए गए जवाबों का समय",
      allFigures: "सभी आँकड़े दिखाएँ",
      more: "और विकल्प",
      moreViews: "और दृश्य",
      waitingNow: "जवाब का इंतज़ार कर रहे अनुरोध: {{count}}",
      longestCurrentWait: "सबसे लंबा इंतज़ार: {{duration}}",
      answerOldest: "सबसे पुराने अनुरोध का जवाब दें",
      sendAndSolve: "जवाब भेजकर अनुरोध हल हुआ चिह्नित करें",
      longestReplyTimes: "पहले जवाब के लिए सबसे लंबा इंतज़ार",
      replyTimes: "पहले जवाब का समय",
      averageReplyTime: "पहला जवाब देने में लगा औसत समय",
      replyTimeScope:
        "इस अवधि में खोले गए सभी सहायता अनुरोध। गिने गए पहले जवाब: {{count}}।",
      otherMessages: "आंतरिक नोट या प्राप्त ईमेल",
      previousMessages: "पिछले संदेश",
      requestDetails: "अनुरोध की जानकारी",
      sendAndWait: "जवाब भेजकर प्रतीक्षा करें",
      nowWaiting: "अब आपको ग्राहक के जवाब का इंतज़ार है।",
      currentStatus: "मौजूदा स्थिति: {{status}}",
      shortMessage: "कम से कम दो अक्षर लिखें।",
      reasonRequired: "बताएँ कि दोबारा जवाब देना क्यों ज़रूरी है।",
      openRequest: "अनुरोध खोलें",
      updateSaved: "बदलाव सहेज दिया गया।",
    },
    list: {
      waitingSince: "इंतज़ार का समय",
      title: "सपोर्ट क्यू",
      titleShort: "सपोर्ट क्यू",
      description:
        "कॉन्टैक्ट फ़ॉर्म और AI के कॉन्टैक्ट टूल से आए सभी सपोर्ट टिकट। स्टेटस, कैटेगरी और प्रायोरिटी से फ़िल्टर करें, जवाब देने के लिए टिकट खोलें।",
      openTickets: "खुले अनुरोध",
      completedTickets: "हल किए गए या बंद",
      countsByStatus: "हर स्टेटस में टिकट",
      summary: "{{open}} खुले · {{waiting}} ग्राहक के इंतज़ार में · {{done}} पूरे",
      empty: "इन फ़िल्टर से कोई टिकट नहीं मिला।",
      search: {
        label: "खोजें",
        description: "नाम, ईमेल, मैसेज का टेक्स्ट या टिकट नंबर।",
        placeholder: "T-42, नाम या टेक्स्ट…",
      },
      category: {
        label: "कैटेगरी",
        description: "सिर्फ़ ये कैटेगरी दिखाएँ।",
        placeholder: "सभी कैटेगरी",
      },
      priority: {
        label: "प्रायोरिटी",
        description: "सिर्फ़ ये प्रायोरिटी दिखाएँ।",
        placeholder: "सभी प्रायोरिटी",
      },
      assignee: {
        label: "ज़िम्मेदार",
        description: "आपको या किसी को नहीं सौंपे गए टिकट दिखाएं।",
        placeholder: "कोई भी",
      },
      presets: {
        mine: "मेरे टिकट",
        unassigned: "बिना ज़िम्मेदार",
        needsReply: "जवाब बाकी है",
        waiting: "ग्राहक के इंतज़ार में",
        bugs: "बग",
        features: "फ़ीचर रिक्वेस्ट",
      },
      success: {
        title: "क्यू लोड हो गई",
        description: "सपोर्ट क्यू अपडेट है।",
      },
    },
    detail: {
      title: "सपोर्ट टिकट (सपोर्ट व्यू)",
      titleShort: "टिकट",
      description:
        "टिकट वैसा, जैसा सपोर्ट देखता है: ग्राहक की जानकारी, पूरी बातचीत और इंटरनल नोट।",
      success: {
        title: "टिकट लोड हो गया",
        description: "बातचीत और नोट दिख रहे हैं।",
      },
    },
    update: {
      assignee: {
        description:
          "टिकट का ज़िम्मेदार सपोर्ट एडमिन। खाली छोड़ने पर ज़िम्मेदारी हट जाती है। बिना ज़िम्मेदार टिकट का पहला जवाब देने वाले को वह टिकट मिल जाता है।",
      },
      title: "सपोर्ट टिकट अपडेट करें",
      titleShort: "टिकट अपडेट करें",
      description: "टिकट का स्टेटस, प्रायोरिटी या कैटेगरी बदलें।",
      status: {
        description: "नया स्टेटस। ग्राहक इसे अपने टिकट पर देखेगा।",
      },
      priority: {
        description: "सपोर्ट के लिए यह कितना ज़रूरी है।",
      },
      category: {
        description: "बग, फ़ीचर रिक्वेस्ट, सवाल, बिलिंग या अन्य।",
      },
      success: {
        title: "टिकट अपडेट हो गया",
        description: "बदलाव सेव हो गया।",
      },
    },
    reply: {
      title: "सपोर्ट टिकट पर जवाब दें (सपोर्ट)",
      titleShort: "जवाब दें",
      description:
        "ग्राहक के टिकट का जवाब दें: जवाब टिकट पर सेव होता है और टिकट लिंक के साथ उन्हें ईमेल किया जाता है। इंटरनल नोट के लिए 'नोट' चुनें, ग्राहक का भेजा ईमेल दर्ज करने के लिए 'ग्राहक का ईमेल'। मेल सपोर्ट मेलबॉक्स से जाता है, इसलिए ग्राहक का जवाब सपोर्ट के पास ही लौटता है। सपोर्ट इसी टूल से टिकट का जवाब देता है।",
      body: {
        label: "मैसेज",
        description: "जवाब, नोट या ग्राहक के ईमेल का टेक्स्ट।",
        placeholder: "जवाब लिखें…",
      },
      kind: {
        label: "प्रकार",
        description:
          "जवाब ग्राहक को ईमेल होता है। इंटरनल नोट सिर्फ़ सपोर्ट के पास रहता है। ग्राहक का ईमेल उनका भेजा मेल टिकट पर दर्ज करता है।",
      },
      status: {
        label: "बाद में स्टेटस",
        description:
          "खाली छोड़ें: जवाब देने पर 'ग्राहक के जवाब का इंतज़ार' लगता है, ग्राहक का ईमेल दर्ज करने पर टिकट फिर खुलता है, नोट से स्टेटस नहीं बदलता।",
      },
      response: {
        mailed: "जवाब {{ticketRef}} पर सेव हुआ और ग्राहक को ईमेल हो गया।",
        noAddress:
          "{{ticketRef}} पर आपका जवाब सहेज दिया गया। कोई ईमेल नहीं भेजा गया।",
        mailWaiting:
          "जवाब {{ticketRef}} पर सेव हुआ, पर ईमेल अभी नहीं गया। मेलबॉक्स की घंटे की सीमा पूरी हो गई है। जगह बनते ही ईमेल अपने आप चला जाएगा।",
        mailFailed:
          "जवाब {{ticketRef}} पर सेव हुआ, लेकिन ग्राहक को ईमेल नहीं जा सका। एरर लॉग देखें और फिर से भेजें।",
        note: "इंटरनल नोट {{ticketRef}} पर सेव हुआ।",
        userEmail: "ग्राहक का ईमेल {{ticketRef}} पर दर्ज हुआ।",
      },
      success: {
        title: "टिकट पर सेव हो गया",
        description: "मैसेज टिकट में जुड़ गया है।",
      },
    },
  },

  staffNotifications: {
    title: "सहायता टीम के लिए सूचनाएँ",
    queued: "कतार में",
    claimed: "भेजी जा रही है",
    accepted: "मेल सर्वर ने स्वीकार किया",
    deferred: "दोबारा भेजने का प्रयास तय है",
    unknown: "SMTP की स्वीकृति अज्ञात है · समीक्षा बाकी है",
    failed: "SMTP ने अस्वीकार किया",
    skipped: "सूचना छोड़ी गई",
    legacy: "पुरानी सूचना का कोई रिकॉर्ड नहीं है",
    downstreamFailure: "आगे की डिलीवरी विफल रही",
    downstreamDelay: "आगे की डिलीवरी में देरी हुई",
  },
  widget: {
    customerAccount: "ग्राहक का खाता",
    noPlan: "कोई सक्रिय प्लान नहीं",
    noEarlierTickets: "पहले के टिकट नहीं हैं",
    exportConversation: "ग्राहक से हुई बातचीत डाउनलोड करें",
    attachedChat: "संलग्न चैट (यूज़र ने साझा की)",
    attachedChatFiles: "संलग्न फ़ाइलें",
    customerSupportActivity: "सहायता अनुरोध",
    unassigned: "कोई नहीं",
    assigneeMe: "{{name}} (मैं)",
    loading: "टिकट लोड हो रहा है…",
    you: "आप",
    supportBy: "सपोर्ट · {{name}}",
    noteBy: "इंटरनल नोट · {{name}}",
    waitingForYou: "आपके जवाब का इंतज़ार है",
    waitingHint:
      "सपोर्ट ने जवाब दे दिया है। अगर दिक्कत अभी भी है, तो नीचे जवाब दें, टिकट फिर से खुल जाएगा।",
    markSolved: "हल हो गया",
    autoResolveHint:
      "अगर जुड़े हुए सभी काम पूरे हो गए हैं, तो {{days}} दिनों तक जवाब न मिलने पर टिकट हल माना जा सकता है।",
    backToList: "सभी टिकट",
    openedOn: "{{date}} को खुला",
    send: "भेजें",
    sending: "भेज रहे हैं…",
    save: "सेव करें",
    saving: "सेव हो रहा है…",
    replyHint: "सपोर्ट को आपका जवाब तुरंत दिखेगा।",
    reopenHint: "यह टिकट बंद है। जवाब देने पर यह फिर से खुल जाएगा।",
    filters: {
      all: "सभी",
      open: "खुले",
      waiting: "आपके जवाब का इंतज़ार",
      done: "पूरे",
    },
    newTicket: "नया टिकट",
    emptyTitle: "अभी कोई सपोर्ट टिकट नहीं",
    emptyHint:
      "सपोर्ट को भेजी गई आपकी बग रिपोर्ट, फ़ीचर रिक्वेस्ट और सवाल यहाँ दिखेंगे, हर जवाब के साथ।",
    openTicket: "टिकट {{ticketRef}} खोलें",
    guest: "गेस्ट",
    noEmail: "ईमेल नहीं दिया",
    noPriority: "कोई प्रायोरिटी नहीं",
    account: "अकाउंट",
    requester: "ग्राहक",
    triage: "ट्राइएज",
    mailDelivered: "ग्राहक को ईमेल हो गया",
    mailWaiting: "ईमेल अभी नहीं गया, अपने आप चला जाएगा",
    mailFailed: "ग्राहक को ईमेल नहीं जा सका",
    sentByMail: "{{mailbox}} से मेल द्वारा भेजा गया",
    receivedByMail: "{{mailbox}} पर मेल से मिला",
    composer: {
      reply: {
        placeholder: "ग्राहक को जवाब लिखें…",
        send: "जवाब भेजें",
        hint: "{{email}} पर जाएगा और टिकट पर भी दिखेगा।",
        noEmail: "ईमेल पता उपलब्ध नहीं है। आपका जवाब यहीं सहेजा जाएगा।",
      },
      note: {
        placeholder: "सपोर्ट टीम के लिए नोट…",
        send: "नोट सेव करें",
      },
      userEmail: {
        placeholder: "ग्राहक का ईमेल यहाँ पेस्ट करें…",
        send: "ग्राहक का ईमेल दर्ज करें",
      },
    },
  },

  email: {
    reply: {
      subject: "{{tag}} Re: {{title}}",
      title: "आपके सपोर्ट अनुरोध का जवाब ({{ticketRef}})",
      notice: "सहायता टीम ने आपके अनुरोध का जवाब दिया है।",
      previewText: "नया जवाब: {{title}}",
      cta: "सपोर्ट का जवाब देखें",
      credited:
        "{{ticketRef}} पर आपके फ़ीडबैक का इनाम: +{{amount}} क्रेडिट, {{date}} को आपके खाते में जमा।",
      answerHint:
        "कोई और सवाल है? इसी ईमेल का जवाब दें या टिकट पेज पर लिखें। टिकट नंबर {{ticketRef}} सब्जेक्ट में रहता है, इसलिए आपका जवाब सही टिकट में पहुँचता है।",
    },
    userMessage: {
      subject: "{{tag}} {{name}} का नया मैसेज: {{title}}",
      title: "टिकट {{ticketRef}} पर नया मैसेज",
      previewText: "{{name}} ने अपने टिकट पर लिखा",
      intro: "{{name}} ने टिकट {{ticketRef}} ({{title}}) में मैसेज जोड़ा:",
      cta: "टिकट खोलें",
    },
  },

  emailTemplates: {
    category: "सपोर्ट टिकट",
    reply: {
      name: "सपोर्ट टिकट का जवाब",
      description:
        "ग्राहक को सपोर्ट का जवाब, टिकट लिंक और सब्जेक्ट में टिकट नंबर के साथ।",
    },
    userMessage: {
      name: "सपोर्ट टिकट: ग्राहक का नया मैसेज",
      description: "सपोर्ट को बताता है कि ग्राहक ने अपने टिकट में मैसेज जोड़ा है।",
    },
  },

  errors: {
    assigneeNotSupport: "टिकट की ज़िम्मेदारी सिर्फ़ सपोर्ट एडमिन ले सकते हैं।",
    ticketNotFound: "इस अकाउंट में टिकट {{ticketId}} नहीं मिला।",
    noSuchTicket: "टिकट {{ticketId}} मौजूद नहीं है। सबसे नया टिकट {{newest}} है।",
    attachmentNotForTools:
      "टूल टिकट से जुड़ी फ़ाइलें नहीं खोल सकते। उन्हें डाउनलोड करने के लिए टिकट {{ticketId}} ब्राउज़र में खोलें।",
    attachmentNotFound: "टिकट {{ticketId}} में ऐसी कोई फ़ाइल नहीं है।",
    ticketNotFoundStaff:
      "टिकट {{ticketId}} इस अकाउंट का नहीं है। स्टाफ किसी भी टिकट को support-ticket-admin से खोलता है।",
    database: "टिकट पढ़ा या सेव नहीं हो सका: {{error}}",
    messageNotSaved: "मैसेज सेव नहीं हुआ। फिर से कोशिश करें।",
    nothingToUpdate: "बदलने के लिए स्टेटस, प्रायोरिटी या कैटेगरी चुनें।",
    validation: {
      title: "अपनी जानकारी जाँचें",
      description: "कुछ फ़ील्ड खाली हैं या सही नहीं हैं।",
    },
    network: {
      title: "कनेक्शन में दिक्कत",
      description: "रिक्वेस्ट सर्वर तक नहीं पहुँची। फिर से कोशिश करें।",
    },
    unauthorized: {
      title: "साइन इन ज़रूरी है",
      description: "अपने सपोर्ट टिकट देखने के लिए साइन इन करें।",
    },
    forbidden: {
      title: "अनुमति नहीं है",
      description: "आपका अकाउंट इसे नहीं खोल सकता।",
    },
    notFound: {
      title: "टिकट नहीं मिला",
      description: "यह टिकट मौजूद नहीं है या किसी और का है।",
    },
    serverError: {
      title: "सर्वर एरर",
      description: "हमारी तरफ़ कुछ गड़बड़ हुई। एक मिनट बाद फिर से कोशिश करें।",
    },
    unknown: {
      title: "अनचाहा एरर",
      description: "कुछ गड़बड़ हो गई। फिर से कोशिश करें।",
    },
    unsavedChanges: {
      title: "बदलाव सेव नहीं हुए",
      description: "पहले अपना मैसेज भेजें या हटा दें।",
    },
    conflict: {
      title: "टिकट बदल गया",
      description: "किसी ने यह टिकट अपडेट किया है। पेज रीलोड करके फिर से कोशिश करें।",
    },
  },
};
