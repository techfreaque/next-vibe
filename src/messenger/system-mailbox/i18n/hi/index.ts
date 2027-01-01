import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  attachments: {
    label: "अटैचमेंट",
    hint: "कुल {{size}} तक के अधिकतम {{count}} दस्तावेज़ या चित्र चुनें या यहाँ खींचकर छोड़ें। टूल में फ़ाइल पाथ या सेव की गई फ़ाइलों के रेफ़रेंस दें।.",
    description:
      "कुल 5 MB तक के अधिकतम 5 दस्तावेज़ या चित्र चुनें या यहाँ खींचकर छोड़ें। टूल में फ़ाइल पाथ या सेव की गई फ़ाइलों के रेफ़रेंस दें। (@path).",
    invalid: "किसी समर्थित फ़ॉर्मैट का दस्तावेज़ या चित्र चुनें।",
    tooLarge: "सभी अटैचमेंट का कुल आकार {{size}} तक हो सकता है।",
    unreadable: "अटैचमेंट पढ़ा नहीं जा सका।",
    tooMany: "अधिकतम {{count}} फ़ाइलें चुनें।",
    remove: "अटैचमेंट हटाएँ",
  },
  dailyMail: {
    previous: "पिछली अवधि से तुलना",
    action: "आँकड़ों पर कार्रवाई से पहले नई त्रुटियाँ और वित्तीय अलर्ट देखें।",
    subject: "दैनिक स्थिति",
    window: "पिछले {{hours}} घंटों की प्लेटफ़ॉर्म स्थिति",
    generated: "बनने का समय",
    skipped: "छोड़े गए अनुभाग",
    failed: "विफल",
    missing: "{{table}} तालिका उपलब्ध नहीं है",
    finance: "वित्त",
    signups: "पंजीकरण",
    subscriptions: "सदस्यताएँ",
    credits: "क्रेडिट",
    funnel: "रूपांतरण के चरण",
    incidents: "कार्य संबंधी घटनाएँ",
    tasks: "क्रॉन के संचालन",
    errors: "प्रोडक्शन की त्रुटियाँ",
    newUsers: "नए उपयोगकर्ता",
    totalUsers: "कुल उपयोगकर्ता",
    automated: "स्वचालित पंजीकरण: {{count}} (नए उपयोगकर्ताओं में गिने गए)",
    wave: "एक साथ पंजीकृत खातों में अब मुफ़्त क्रेडिट साझा हैं: {{count}} खाते, {{wave}}। पिछली स्थिति बहाल करें: {{command}}",
    activeSubs: "सक्रिय सदस्यताएँ",
    newSubs: "नई",
    canceled: "रद्द",
    spent: "खर्च किए गए क्रेडिट: {{credits}} (उपयोग की {{events}} घटनाएँ)",
    purchased: "खरीदे गए क्रेडिट",
    visits: "विज़िट",
    chats: "चैट",
    signup: "पंजीकरण",
    paid: "भुगतान",
    retained: "बने रहे",
    opened: "इस अवधि में खुले",
    open: "अभी खुले",
    runs: "संचालन",
    failedRuns: "विफल रहे या समय समाप्त हुआ",
    distinct: "अलग-अलग त्रुटियाँ: {{count}} (कुल {{total}} बार)",
    occurrences: "{{count}} बार",
  },
  category: "प्लेटफ़ॉर्म मेलबॉक्स",
  tag: "प्लेटफ़ॉर्म मेलबॉक्स",

  task: {
    description: "रोज़ की आंतरिक स्टेटस रिपोर्ट बनाएँ और प्लेटफ़ॉर्म मेलबॉक्स से मेल करें",
  },

  send: {
    title: "प्लेटफ़ॉर्म मेल भेजें",
    titleShort: "मेल भेजें",
    description: "प्लेटफ़ॉर्म मेलबॉक्स से एक ट्रांज़ैक्शनल ईमेल भेजें और उसे Sent में रखें",
    container: {
      title: "प्लेटफ़ॉर्म मेल भेजें",
      description:
        "एक प्राप्तकर्ता, एक मैसेज। डिलीवरी के बाद Sent फ़ोल्डर में सेव होता है।",
    },
    fields: {
      to: {
        label: "प्राप्तकर्ता",
        description: "एक ही ईमेल पता",
        placeholder: "name@example.com",
      },
      subject: {
        label: "विषय",
        description: "विषय लाइन",
        placeholder: "ये किस बारे में है?",
      },
      body: {
        label: "मैसेज",
        description: "सादा-टेक्स्ट बॉडी",
        placeholder: "मैसेज लिखें...",
      },
      html: {
        label: "HTML बॉडी",
        description: "वैकल्पिक सादा HTML वर्ज़न",
        placeholder: "<p>वैकल्पिक HTML</p>",
      },
    },
    response: {
      messageId: "मैसेज ID",
      from: "से",
      to: "तक",
      storedInSent: "Sent में सेव",
      sentFolder: "Sent फ़ोल्डर",
      sentLastHour: "पिछले घंटे में भेजे",
      rateLimitPerHour: "घंटे की सीमा",
      waiting: "भेजे जाने के इंतज़ार में",
    },
    widget: {
      submit: "मेल भेजें",
      submitting: "भेजा जा रहा है...",
      sent: "मेल भेज दिया गया",
      filed: "Sent में रखा गया",
      waiting: "अभी नहीं भेजा गया: घंटे की सीमा पूरी हो गई है। ईमेल अपने आप चला जाएगा।",
      notFiled: "डिलीवर हुआ, पर Sent में नहीं रखा गया",
      yes: "हाँ",
      no: "नहीं",
    },
    success: {
      title: "मेल भेज दिया गया",
      description: "मैसेज मेल सर्वर तक पहुँचा दिया गया",
    },
  },

  inbox: {
    folders: {
      inbox: "इनबॉक्स",
      sent: "भेजे गए",
    },
    title: "प्लेटफ़ॉर्म इनबॉक्स",
    titleShort: "प्लेटफ़ॉर्म इनबॉक्स",
    description: "प्लेटफ़ॉर्म मेलबॉक्स के हाल के INBOX मैसेज की लिस्ट",
    container: {
      title: "प्लेटफ़ॉर्म इनबॉक्स",
      description: "नए पहले। पढ़ने से मैसेज कभी पढ़ा हुआ चिह्नित नहीं होता।",
    },
    fields: {
      limit: {
        label: "सीमा",
        description: "कितने मैसेज लौटाने हैं (1-200)",
        placeholder: "20",
      },
      beforeUid: {
        label: "इस UID से पहले",
        description: "इस UID से पुराने संदेश दिखाएँ। नए संदेश देखने के लिए इसे खाली छोड़ दें।",
      },
      unreadOnly: {
        label: "सिर्फ़ बिना पढ़े",
        description: "सिर्फ़ बिना पढ़े मैसेज लौटाएँ",
      },
      folder: {
        label: "फ़ोल्डर",
        description: "सूची के लिए मेल फ़ोल्डर (इनबॉक्स या भेजे गए)",
      },
    },
    response: {
      nextBeforeUid: "अगले पेज की UID सीमा",
      address: "मेलबॉक्स",
      messages: {
        forwardedFrom: "{{sender}} से अग्रेषित",
        forwardedFromLabel: "मूल प्रेषक",
        title: "मैसेज",
        uid: "UID",
        from: "से",
        subject: "विषय",
        date: "तारीख",
        snippet: "स्निपेट",
        unread: "बिना पढ़ा",
      },
    },
    widget: {
      clearFilters: "फ़िल्टर हटाएँ",
      search: "ईमेल खोजें",
      previousPage: "नए संदेश",
      nextPage: "पुराने संदेश",
      submit: "इनबॉक्स रीफ़्रेश करें",
      submitting: "लोड हो रहा है...",
      empty: "कोई मैसेज नहीं",
      emptyDescription: "इन फ़िल्टर से कुछ मेल नहीं खाता।",
      unread: "बिना पढ़ा",
      noSubject: "(कोई विषय नहीं)",
      open: "खुला",
    },
    success: {
      title: "इनबॉक्स लोड हो गया",
      description: "प्लेटफ़ॉर्म मेलबॉक्स से मैसेज मिल गए",
    },
  },

  message: {
    attachmentExport: {
      title: "ईमेल अटैचमेंट सेव करें",
      description:
        "CLI में mail-read-attachment चलाएँ और mail-read से मिले संदेश का UID, इनबॉक्स की UID वैधता और भाग का ID दें।",
      done: "अटैचमेंट सेव हो गया",
    },
    title: "प्लेटफ़ॉर्म मेल पढ़ें",
    titleShort: "मेल पढ़ें",
    description: "UID से प्लेटफ़ॉर्म मेलबॉक्स का एक INBOX मैसेज पाएँ",
    container: {
      title: "प्लेटफ़ॉर्म मेल पढ़ें",
      description: "एक मैसेज की पूरी बॉडी। उसे पढ़ा हुआ चिह्नित नहीं करता।",
    },
    fields: {
      uid: {
        label: "UID",
        description: "इनबॉक्स लिस्ट से मैसेज UID",
        placeholder: "42",
      },
    },
    response: {
      uid: "UID",
      from: "से",
      to: "तक",
      subject: "विषय",
      date: "तारीख",
      messageId: "मैसेज ID",
      unread: "बिना पढ़ा",
      bodyText: "बॉडी",
      attachments: {
        title: "अटैचमेंट",
        partId: "पार्ट ID",
        filename: "फ़ाइल नाम",
        mimeType: "MIME प्रकार",
        size: "आकार",
      },
    },
    widget: {
      submit: "मैसेज पढ़ें",
      submitting: "लोड हो रहा है...",
      unread: "बिना पढ़ा",
      noSubject: "(कोई विषय नहीं)",
      unnamedAttachment: "(बिना नाम का अटैचमेंट)",
    },
    success: {
      title: "मैसेज लोड हो गया",
      description: "प्लेटफ़ॉर्म मेलबॉक्स से मैसेज मिल गया",
    },
  },

  report: {
    title: "रोज़ की स्टेटस रिपोर्ट",
    titleShort: "रोज़ की रिपोर्ट",
    description: "पिछले 24 घंटे की प्लेटफ़ॉर्म रिपोर्ट बनाएँ और प्लेटफ़ॉर्म मेलबॉक्स से मेल करें",
    container: {
      title: "रोज़ की स्टेटस रिपोर्ट",
      description:
        "साइनअप, सब्सक्रिप्शन, क्रेडिट ख़र्च, फ़नल, टास्क की घटनाएँ और एरर। सादा टेक्स्ट।",
    },
    fields: {
      to: {
        label: "प्राप्तकर्ता",
        description: "कॉन्फ़िगर किए रिपोर्ट पते का इस्तेमाल करने के लिए खाली छोड़ें",
        placeholder: "name@example.com",
      },
      dryRun: {
        label: "सिर्फ़ प्रीव्यू",
        description: "रिपोर्ट बनाएँ पर भेजें नहीं",
      },
    },
    response: {
      subject: "विषय",
      body: "रिपोर्ट",
      recipient: "प्राप्तकर्ता",
      sent: "भेजे गए",
      sections: "शामिल सेक्शन",
      skippedSections: "छोड़े गए सेक्शन",
    },
    widget: {
      submit: "रिपोर्ट भेजें",
      submitting: "बनाई जा रही है...",
      sent: "रिपोर्ट भेज दी गई",
      preview: "प्रीव्यू",
    },
    success: {
      title: "रिपोर्ट तैयार",
      description: "रोज़ की स्टेटस रिपोर्ट बन गई",
    },
  },

  replyProtection: {
    allowSecondReply: "दूसरे जवाब की अनुमति दें",
    secondReplyReason: "दूसरा जवाब भेजने की वजह",
    answered: "जवाब दिया गया",
    inReplyTo: "In-Reply-To की संदेश आईडी",
    references: "References",
    referencesDescription:
      "संदेश आईडी के बीच स्पेस दें और सबसे पुरानी आईडी पहले रखें। In-Reply-To खाली होने पर आखिरी आईडी उस संदेश की मानी जाएगी जिसका आप जवाब दे रहे हैं।",
  },
  ops: {
    readEInvoice: "ई-इनवॉइस के रूप में पढ़ें",
    replyDraft: {
      title: "जवाब का ड्राफ़्ट सहेजें",
      description: "जवाब को समीक्षा के लिए मेल के ड्राफ़्ट फ़ोल्डर में सहेजता है।",
      folder: "ड्राफ़्ट फ़ोल्डर",
      done: "ड्राफ़्ट सहेजा गया",
      submit: "ड्राफ़्ट सहेजें",
      submitting: "ड्राफ़्ट सहेजा जा रहा है…",
    },
    unreadCount: "अपठित",
    matchingCount: "मिले संदेश",
    uidValidity: {
      label: "इनबॉक्स की UID वैधता",
      description: "संदेश सूची से यह मान कॉपी करें।",
    },
    body: {
      label: "Markdown संदेश",
      description:
        "शीर्षक, सूचियाँ और तालिकाएँ इस्तेमाल करें। ईमेल में सादा टेक्स्ट भी होगा।",
    },
    tagLinks: {
      label: "आउटरीच लिंक टैग करें",
      description:
        "unbottled.ai के लिंक में UTM पैरामीटर जोड़ता है। लेखों और बैकलिंक के लिए इसे बंद रखें।",
    },
    utmCampaign: "UTM कैंपेन (वैकल्पिक)",
    utmContent: "UTM कॉन्टेंट (वैकल्पिक)",
    markSeen: {
      title: "मेल को पढ़ा हुआ चिह्नित करें",
      description: "चुने हुए इनबॉक्स संदेशों को उनके IMAP UID से पढ़ा हुआ चिह्नित करें।",
      uids: "संदेशों के UID",
      uidDescription: "संदेश सूची से हर UID कॉपी करें।",
      marked: "पढ़ा हुआ चिह्नित",
      missing: "इनबॉक्स में नहीं मिले UID",
      none: "कोई नहीं",
      submit: "पढ़ा हुआ चिह्नित करें",
      submitting: "अपडेट हो रहा है…",
      done: "पढ़ने की स्थिति अपडेट हुई",
      doneDescription: "देखें कि कौन से UID चिह्नित हुए और कौन से नहीं मिले।",
    },
    suppression: {
      title: "संपर्क-निषेध नियम इम्पोर्ट करें",
      description: "साझा संपर्क-निषेध सूची में पते और डोमेन जोड़ें।",
      digests: "नियमों के फ़िंगरप्रिंट",
      digestDescription:
        "मानक रूप वाले नियमों के SHA-256 फ़िंगरप्रिंट छोटे अक्षरों में डालें।",
      accepted: "स्वीकृत नियम",
      added: "जोड़े गए नए नियम",
      submit: "नियम इम्पोर्ट करें",
      importing: "इम्पोर्ट हो रहा है…",
      done: "संपर्क-निषेध नियम इम्पोर्ट हो गए",
      doneDescription: "स्वीकृत नियम जवाबों और Markdown ईमेल पर लागू हैं।",
    },
    ticketRef: {
      label: "टिकट में सेव",
      description:
        "वह टिकट जिसमें यह मेल सपोर्ट के जवाब के रूप में सेव हुआ। विषय में टिकट न हो तो खाली।",
    },
    reply: {
      title: "मेल का जवाब दें",
      description:
        "चुने हुए संदेश के थ्रेड में Markdown जवाब भेजें। अगर विषय में [#T-42] जैसा टिकट नंबर है और जवाब उसी टिकट के ग्राहक को जाता है, तो यह टिकट में सपोर्ट के जवाब के रूप में भी सेव होता है।",
      submit: "जवाब भेजें",
    },
    send: {
      title: "Markdown मेल भेजें",
      description:
        "Thea के मेलबॉक्स से एक पते पर संदेश भेजें। विषय में [#T-42] जैसा टिकट नंबर लिखें, तो मेल उस टिकट में सपोर्ट के जवाब के रूप में भी सेव होगा।",
      recipient: "जिसे मेल भेजना है, उसका ईमेल पता दर्ज करें।",
    },
    fileInvoice: {
      title: "मेल अटैचमेंट को सप्लायर इनवॉइस के रूप में दर्ज करें",
      titleShort: "इनवॉइस अटैचमेंट दर्ज करें",
      description:
        "इनबॉक्स संदेश से PDF अटैचमेंट लेकर सप्लायर इनवॉइस अपलोड फ़्लो (पार्सिंग, SHA-256 डुप्लीकेट जांच, बैंक मिलान, ड्राफ़्ट बिल) से दर्ज करें।",
      fields: {
        partId: {
          label: "अटैचमेंट पार्ट ID",
          description: "mail-read से मिला PDF अटैचमेंट का पार्ट ID।",
          placeholder: "2",
        },
        companyId: {
          label: "कंपनी",
          description: "वह कंपनी जिसे यह इनवॉइस मिला।",
        },
        vendorId: {
          label: "सप्लायर",
          description: "वह सप्लायर जिसने यह इनवॉइस भेजा।",
        },
        filename: {
          label: "फ़ाइल नाम",
          description:
            "आर्काइव फ़ाइल नाम के लिए वैकल्पिक नाम। खाली रहने पर अटैचमेंट का नाम इस्तेमाल होगा।",
        },
        debitAccountId: {
          label: "खाते में बुक करें",
          description: "इस बिल के लिए खर्च खाता, या टॉप-अप के लिए प्रीपेड बैलेंस खाता।",
        },
        reference: {
          label: "इनवॉइस नंबर",
          description: "यदि पढ़ने में गलती हो तो इसे सुधारें।",
        },
        date: {
          label: "इनवॉइस तारीख",
          description: "इनवॉइस पर छपी तारीख।",
        },
        currency: {
          label: "मुद्रा",
          description: "इनवॉइस की मुद्रा।",
        },
        grossAmount: {
          label: "टैक्स सहित कुल राशि",
          description:
            "सप्लायर द्वारा बिल की गई कुल राशि, दशमलव के लिए बिंदु के साथ, जैसे 119.00।",
        },
        taxAmount: {
          label: "टैक्स",
          description: "इनवॉइस पर दिखाया गया टैक्स। न होने पर 0 लिखें।",
        },
        bankDraftBillId: {
          label: "पहले से बुक भुगतान",
          description: "बैंक भुगतान से बना ड्राफ़्ट बिल जो इस इनवॉइस की प्रतीक्षा में है।",
        },
        dryRun: {
          label: "सिर्फ़ पढ़ें, सेव न करें",
          description: "बिल सेव किए बिना पढ़े गए फ़ील्ड और मिलते बैंक भुगतान दिखाता है।",
        },
      },
      response: {
        documentSha256: "दस्तावेज़ SHA-256",
        outcome: "परिणाम",
        extracted: "PDF से पढ़ा गया",
        issue: "पढ़ने की समस्या",
        missing: "अभी अधूरा",
        billId: "बिल",
        archivedOriginalId: "संग्रहित मूल फ़ाइल",
        bankMatches: "मिलते बैंक भुगतान",
      },
      widget: {
        actionButton: "सप्लायर इनवॉइस के रूप में दर्ज करें",
        attachmentSummary: "अटैचमेंट",
      },
      success: {
        title: "इनवॉइस अटैचमेंट प्रोसेस हो गया",
        description: "PDF अटैचमेंट सप्लायर इनवॉइस अपलोड फ़्लो के ज़रिए प्रोसेस किया गया।",
      },
    },
  },

  errors: {
    replyAlreadySent:
      "{{time}} पर “{{subject}}” विषय वाला जवाब पहले ही भेजा जा चुका है।",
    replyReserved:
      "{{time}} पर “{{subject}}” विषय वाला जवाब भेजने के लिए दर्ज किया गया था। वह अभी भेजा जा रहा है या उसके भेजे जाने की पुष्टि नहीं हुई है।",
    secondReplyReasonRequired: "दूसरा जवाब भेजने की वजह लिखें।",
    invalidReplyHeaders: "In-Reply-To और References में मान्य संदेश आईडी डालें।",
    replyCheckFailed:
      "जवाब की जाँच नहीं हो सकी या उसे भेजने के लिए दर्ज नहीं किया जा सका। कोई ईमेल नहीं भेजा गया।",
    mailDeliveryFailed: "मेल सर्वर ने संदेश स्वीकार नहीं किया।",
    mailConnectionFailed: "मेलबॉक्स से कनेक्ट नहीं हो सका।",
    cannotReply: "इस संदेश में जवाब के लिए ठीक एक पता होना चाहिए।",
    replyInvalidMessageId: "इस संदेश का Message-ID अमान्य है।",
    replySelfAddress: "जवाब का पता इसी मेलबॉक्स का है।",
    replyOriginalUnresolved: "फ़ॉरवर्ड किए गए संदेश में मूल ईमेल की पहचान नहीं हो सकी।",
    staleInbox: "इनबॉक्स के ID बदल गए हैं। सूची रीफ़्रेश करें और मौजूदा UID इस्तेमाल करें।",
    suppressionUnavailable: "साझा संपर्क-निषेध सूची उपलब्ध नहीं है।",
    suppressedRecipient: "प्राप्तकर्ता संपर्क-निषेध सूची में है।",
    neverContactRecipient: "यह पता कभी-संपर्क-न-करें सूची में है। कुछ भेजा नहीं गया।",
    unauthorized: {
      title: "अनधिकृत",
      description: "लॉगिन ज़रूरी है",
    },
    forbidden: {
      title: "अनुमति नहीं",
      description: "प्लेटफ़ॉर्म मेलबॉक्स सिर्फ़ एडमिन इस्तेमाल कर सकते हैं",
    },
    server: {
      title: "सर्वर एरर",
      description: "प्लेटफ़ॉर्म मेलबॉक्स की रिक्वेस्ट फ़ेल हुई",
    },
    unknown: {
      title: "अज्ञात एरर",
      description: "कोई अज्ञात एरर आया",
    },
    validation: {
      title: "वैलिडेशन एरर",
      description: "रिक्वेस्ट के पैरामीटर गलत हैं",
    },
    notConfigured:
      "प्लेटफ़ॉर्म मेलबॉक्स कॉन्फ़िगर नहीं है। THEA_MAIL_ADDRESS, THEA_MAIL_HOST और THEA_MAIL_PASSWORD सेट करें।",
    invalidRecipient: "प्राप्तकर्ता एक ही सही ईमेल पता होना चाहिए",
    noRecipient: "कोई प्राप्तकर्ता नहीं। एक दें या THEA_MAIL_REPORT_TO सेट करें।",
    smtpFailed: "मेल सर्वर ने मैसेज रिजेक्ट किया: {{error}}",
    imapFailed: "मेलबॉक्स तक नहीं पहुँच सके: {{error}}",
    messageNotFound:
      "इस फ़ोल्डर में उस UID का कोई मैसेज नहीं है। हर फ़ोल्डर अपने मैसेज अलग गिनता है: UID और फ़ोल्डर system-mail-inbox से लें।",
    attachmentNotFound: "इस संदेश में उस पार्ट ID का कोई अटैचमेंट नहीं मिला",
    attachmentNotPdf: "चुना गया अटैचमेंट एक मान्य PDF फ़ाइल नहीं है।",
    attachmentTooLarge: "चुना गया अटैचमेंट 2 MB से बड़ा है।",
    reportFailed: "रिपोर्ट नहीं बन सकी: {{error}}",
  },
};
