import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    revenue: "प्रोजेक्ट पर इनवॉइस हुआ",
    margin: "प्रोजेक्ट पर मार्जिन",
    cost: "प्रोजेक्ट पर कर्मचारी लागत",
    amountToInvoice: "इनवॉइस के लिए बाकी प्रोजेक्ट काम",
  },
  category: "प्रोजेक्ट",
  tags: {
    projects: "प्रोजेक्ट",
    project: "प्रोजेक्ट",
    task: "टास्क",
    timesheet: "टाइमशीट",
    invoicing: "इनवॉइसिंग",
  },
  enums: {
    planClash: {
      off: "अनुपस्थित",
      holiday: "सार्वजनिक अवकाश",
      notScheduled: "ड्यूटी नहीं",
      trip: "काम के दौरे पर",
      doubleBooked: "दो जगह तय",
    },
    projectStatus: {
      active: "चालू",
      onHold: "रुका हुआ",
      done: "पूरा",
      cancelled: "रद्द",
    },
    billingMode: {
      nonBillable: "बिल नहीं होगा",
      timeAndMaterials: "घंटे के हिसाब से",
      fixedPrice: "तय कीमत",
    },
    taskStatus: {
      backlog: "बाद में",
      todo: "करना है",
      inProgress: "चल रहा है",
      review: "जांच में",
      waitingDeploy: "सौंपना बाकी",
      waitingDecision: "फ़ैसले का इंतज़ार",
      done: "पूरा",
      cancelled: "रद्द",
    },
    activityKind: {
      created: "बनाया गया",
      comment: "कमेंट",
      status: "स्टेज बदला",
      updated: "बदलाव",
    },
    inbox: {
      overdue: "समय सीमा पार",
      all: "सभी टास्क",
      newFromPeople: "टीम से नया",
      open: "खुले टास्क",
    },
    taskPriority: {
      normal: "सामान्य",
      high: "ज़्यादा",
      urgent: "अर्जेंट",
    },
    scope: {
      all: "सभी के",
      mine: "मेरे",
    },
    period: {
      all: "अब तक के सभी",
      thisWeek: "इस हफ़्ते",
      lastWeek: "पिछले हफ़्ते",
      thisMonth: "इस महीने",
    },
    billingState: {
      toInvoice: "इनवॉइस बनना बाकी",
      invoiced: "इनवॉइस हो चुका",
      nonBillable: "बिल नहीं होगा",
    },
    invoiceGrouping: {
      perTask: "हर टास्क की एक लाइन",
      perEmployee: "हर कर्मचारी की एक लाइन",
    },
    invoiceMode: {
      hours: "दर्ज किए गए घंटे",
      milestone: "तय कीमत का माइलस्टोन",
    },
  },
  plan: {
    week: {
      title: "साप्ताहिक योजना",
      description: "कौन कहाँ काम करता है, दिन-ब-दिन।",
      success: {
        title: "लोड हो गया",
        description: "योजना ताज़ा है।",
      },
    },
    add: {
      title: "काम तय करें",
      description: "एक या कई लोगों को एक या कई दिनों के लिए किसी प्रोजेक्ट पर लगाएं।",
      submit: "तय करें",
      success: {
        title: "काम तय हो गया",
        description: "यह साप्ताहिक योजना में है।",
      },
    },
    update: {
      title: "काम बदलें",
      description: "इसे दूसरे दिन, समय या व्यक्ति पर ले जाएं।",
      success: {
        title: "काम बदल गया",
        description: "साप्ताहिक योजना नई जानकारी दिखाती है।",
      },
    },
    delete: {
      title: "काम हटाएं",
      description: "इस दिन इस व्यक्ति को काम से हटाता है। दर्ज घंटे बने रहते हैं।",
      success: {
        title: "काम हट गया",
        description: "यह अब साप्ताहिक योजना में नहीं है।",
      },
    },
    copy: {
      title: "सप्ताह कॉपी करें",
      description: "एक सप्ताह के काम दूसरे सप्ताह में दिन के हिसाब से ले जाएं।",
      submit: "सप्ताह कॉपी करें",
      submitMove: "सप्ताह खिसकाएं",
      success: {
        title: "सप्ताह तैयार",
        description: "काम अब दूसरे सप्ताह में हैं।",
      },
    },
    fields: {
      startTime:
        "काम कब शुरू होता है। खाली: इस प्रोजेक्ट का पिछला समय, नहीं तो व्यक्ति का सामान्य समय।",
      endTime: "काम कब ख़त्म होता है। खाली: शुरुआत की तरह।",
      project: "काम किस प्रोजेक्ट का है।",
      task: "ज़रूरत हो तो उस प्रोजेक्ट का एक टास्क।",
      person: "काम कौन करेगा।",
      assignmentId: "तय काम",
      week: {
        label: "सप्ताह",
        description: "सप्ताह का कोई भी दिन। खाली हो तो: यह सप्ताह।",
      },
      date: {
        label: "दिन",
        description: "काम का दिन।",
      },
      fromDate: {
        label: "कब से",
        description: "काम का पहला दिन।",
      },
      toDate: {
        label: "कब तक",
        description:
          "आख़िरी दिन। खाली: सिर्फ़ एक दिन। बीच के ग़ैर-कामकाजी दिन और अवकाश छोड़ दिए जाते हैं।",
      },
      note: {
        label: "नोट",
        description: "व्यक्ति को क्या पता होना चाहिए, जैसे चाबी या सामान के बारे में।",
      },
      people: {
        label: "कौन",
        description: "कम से कम एक व्यक्ति चुनें।",
      },
      fromWeek: {
        label: "इस सप्ताह से",
        description: "जिस सप्ताह से काम लेने हैं उसका कोई दिन।",
      },
      toWeek: {
        label: "इस सप्ताह में",
        description: "जिस सप्ताह में डालने हैं उसका कोई दिन।",
      },
      move: {
        label: "कॉपी की जगह खिसकाएं",
        description: "काम पुराने सप्ताह से हट जाते हैं।",
      },
    },
    response: {
      skipped: "छोड़े गए दिन",
      clashCount: "टकराव वाले काम",
      people: "लोग",
      assignments: "काम",
      alreadyPlanned: "पहले से तय",
      copied: "कॉपी हुए काम",
    },
    widget: {
      timesHint:
        "समय खाली छोड़ें तो इस प्रोजेक्ट का पिछला समय लगेगा, नहीं तो व्यक्ति का सामान्य समय।",
      nothingPlanned: "कुछ भी तय नहीं हुआ",
      planFor: "{{day}} को {{name}} के लिए काम तय करें",
      jobs: "काम: {{count}}",
      clashes: "टकराव वाले: {{count}}",
      myWeek: "मेरा सप्ताह",
      team: "सभी",
      noEmployeeRecord:
        "आपका लॉगिन किसी कर्मचारी से जुड़ा नहीं है, इसलिए आपका अपना सप्ताह नहीं है।",
      noEmployees: "अभी कोई कर्मचारी नहीं।",
      loading: "सप्ताह लोड हो रहा है",
      projectFirst: "पहले प्रोजेक्ट चुनें।",
      alreadyPlanned: "पहले से तय थे: {{count}}",
      moved: "खिसकाए गए: {{count}}",
      copied: "कॉपी हुए: {{count}}",
      showWeek: "वह सप्ताह देखें",
    },
    errors: {
      range: "आख़िरी दिन पहले दिन से पहले है।",
      rangeTooLong: "एक बार में ज़्यादा से ज़्यादा {{days}} दिन।",
      projectCancelled: "यह प्रोजेक्ट रद्द है।",
      taskOfProject: "वह टास्क दूसरे प्रोजेक्ट का है।",
      employee: "वह व्यक्ति इस कंपनी का सक्रिय कर्मचारी नहीं है।",
      alreadyPlanned: "उस व्यक्ति के पास उस समय यह काम पहले से है।",
      sameWeek: "दो अलग सप्ताह चुनें।",
    },
  },
  fields: {
    startTime: {
      label: "शुरू",
      description: "काम कब शुरू हुआ। शुरू और खत्म भरें तो घंटे अपने आप निकलते हैं।",
    },
    endTime: {
      label: "खत्म",
      description: "काम कब खत्म हुआ। शुरू से पहले का समय अगले दिन का माना जाता है।",
    },
    breakMinutes: {
      label: "ब्रेक (मिनट)",
      description: "शुरू और खत्म के बीच बिना वेतन वाला ब्रेक।",
    },
    companyId: {
      label: "कंपनी",
      description: "यह किस कंपनी का है।",
    },
    search: {
      label: "खोजें",
      description: "नाम, कोड, ग्राहक या विवरण से खोजें।",
      placeholder: "खोजें",
    },
    scope: {
      label: "किसके",
      description: "सभी के रिकॉर्ड, या सिर्फ़ आपके।",
    },
    page: { label: "पेज", description: "पेज नंबर।" },
    pageSize: { label: "हर पेज पर", description: "एक पेज पर कितनी लाइनें।" },
    projectId: {
      label: "प्रोजेक्ट",
      description: "प्रोजेक्ट।",
    },
    projectFilter: {
      description: "सिर्फ़ यह प्रोजेक्ट दिखाएं।",
    },
    employeeId: {
      label: "कर्मचारी",
    },
    employeeFilter: {
      description: "सिर्फ़ यह कर्मचारी दिखाएं।",
    },
    partnerFilter: {
      description: "सिर्फ़ इस ग्राहक के प्रोजेक्ट दिखाएं।",
    },
    managerFilter: {
      description: "सिर्फ़ वे प्रोजेक्ट दिखाएं जिन्हें यह व्यक्ति संभालता है।",
    },
    name: {
      label: "नाम",
      description: "प्रोजेक्ट का नाम।",
      placeholder: "वेबसाइट रीलॉन्च",
    },
    code: {
      label: "कोड",
      description: "छोटा रेफ़रेंस, कंपनी में यूनिक।",
      placeholder: "WEB-26",
    },
    partnerId: {
      label: "ग्राहक",
      description: "घंटों का बिल किसे जाएगा।",
    },
    managerEmployeeId: {
      label: "प्रोजेक्ट मैनेजर",
      description: "प्रोजेक्ट की ज़िम्मेदारी जिस कर्मचारी पर है।",
    },
    billingMode: {
      label: "बिलिंग",
      description:
        "घंटे के हिसाब से: दर्ज समय रेट पर बिल होता है। तय कीमत: माइलस्टोन बिल होते हैं। बिल नहीं होगा: समय सिर्फ़ अंदरूनी रिकॉर्ड में रहता है।",
    },
    hourlyRate: {
      label: "प्रति घंटा रेट",
      description: "एक घंटे की बिक्री कीमत, टैक्स से पहले।",
      placeholder: "90",
    },
    currency: {
      label: "करेंसी",
      description: "रेट और इनवॉइस की करेंसी।",
      placeholder: "कंपनी की मुद्रा",
    },
    fixedPrice: {
      label: "तय कीमत",
      description: "पूरे प्रोजेक्ट की तय की गई कीमत, टैक्स से पहले।",
      placeholder: "12000",
    },
    budgetHours: {
      label: "बजट (घंटे)",
      description: "प्रोजेक्ट के लिए प्लान किए गए घंटे।",
      placeholder: "120",
    },
    startDate: {
      label: "शुरुआत",
      description: "प्रोजेक्ट का पहला दिन।",
    },
    endDate: {
      label: "खत्म",
      description: "प्लान किया गया आखिरी दिन।",
    },
    description: {
      label: "विवरण",
      description: "टीम के लिए काम का दायरा और नोट्स।",
      placeholder: "क्या काम में शामिल है, क्या नहीं",
    },
    createDimension: {
      label: "इस प्रोजेक्ट की कमाई और खर्च अलग से दिखाएं",
      description:
        "अकाउंटिंग में इसी नाम का प्रोजेक्ट डाइमेंशन खोलता है, ताकि हर प्रोजेक्ट की कमाई और खर्च अलग से देखे जा सकें।",
    },
    status: {
      label: "स्टेटस",
      description: "प्रोजेक्ट अभी किस हालत में है।",
    },
    statusFilter: {
      description: "सिर्फ़ इस स्टेटस वाले प्रोजेक्ट दिखाएं।",
    },
    closeStatus: {
      description: "काम डिलीवर हो गया तो पूरा, बीच में रुक गया तो रद्द।",
    },
    title: {
      label: "टास्क",
      description: "क्या करना है।",
      placeholder: "होम पेज डिज़ाइन करें",
    },
    taskId: {
      label: "टास्क",
      description: "टास्क।",
    },
    taskDescription: {
      label: "डिटेल",
      description: "काम करने वाले को जो कुछ भी जानना ज़रूरी है।",
      placeholder: "स्वीकृति की शर्तें, लिंक, नोट्स",
    },
    parentId: {
      label: "मुख्य टास्क",
      description: "इसे प्रोजेक्ट के किसी दूसरे टास्क का सब-टास्क बनाएं।",
    },
    assigneeEmployeeId: {
      label: "किसे सौंपा",
      description: "काम कौन करेगा।",
    },
    priority: {
      label: "प्राथमिकता",
      description: "टास्क कितना ज़रूरी है।",
    },
    deadline: {
      label: "डेडलाइन",
      description: "किस दिन तक टास्क पूरा होना है।",
    },
    plannedHours: {
      label: "प्लान किए गए घंटे",
      description: "इस टास्क में कितने घंटे लगने चाहिए।",
      placeholder: "8",
    },
    taskStatus: {
      label: "स्टेज",
      description: "टास्क किस कानबन कॉलम में है।",
    },
    assigneeLabel: {
      label: "किसे सौंपा (नाम)",
      description: "कर्मचारी रिकॉर्ड के बिना कोई व्यक्ति, या कोई एजेंट जैसे AI असिस्टेंट।",
      placeholder: "जैसे Release bot",
    },
    tags: {
      label: "टैग",
      description: "अलग-अलग प्रोजेक्ट के टास्क एक साथ रखें: ERP, SEO, सपोर्ट।",
      placeholder: "टैग जोड़ें",
    },
    links: {
      label: "लिंक",
      description:
        'हर लाइन में एक: URL, कमिट या टिकट नंबर। नाम देने के लिए "नाम | लिंक" लिखें।',
      placeholder: "https://",
    },
    agent: {
      label: "एजेंट",
      description:
        "बदलाव करने वाले AI एजेंट या स्क्रिप्ट का नाम। कोई व्यक्ति बदलाव करे तो खाली छोड़ें: सिर्फ़ लोगों के बदलाव 'लोगों से नया' में दिखते हैं।",
      placeholder: "जैसे Release bot",
    },
    comment: {
      label: "कमेंट",
      description: "Markdown चलता है। टास्क से जुड़े सभी लोग इसे हिस्ट्री में देखते हैं।",
      placeholder: "कमेंट लिखें",
    },
    inbox: {
      label: "दिखाएँ",
      description:
        "खुले टास्क, या वे टास्क जिन्हें एजेंट के आख़िरी जवाब के बाद किसी व्यक्ति ने बनाया, बदला या जिन पर कमेंट किया।",
    },
    tagFilter: {
      label: "टैग",
      description: "सिर्फ़ इस टैग वाले टास्क।",
      placeholder: "ERP",
    },
    activitySince: {
      label: "कब से बदले",
      description: "सिर्फ़ वे टास्क जो इस समय के बाद बने, बदले या जिन पर कमेंट हुआ।",
    },
    taskStatusFilter: {
      description: "सिर्फ़ इस स्टेज के टास्क दिखाएं।",
    },
    moveStatus: {
      description:
        "टास्क किस कॉलम में जाएगा। पूरा करने पर खत्म होने का समय दर्ज हो जाता है।",
    },
    sortOrder: {
      label: "जगह",
      description: "कॉलम में जगह, 0 सबसे ऊपर है। खाली छोड़ने पर सबसे नीचे।",
    },
    entryId: {
      label: "टाइम एंट्री",
      description: "दर्ज किए गए घंटे।",
    },
    entryProject: {
      description: "घंटे किस प्रोजेक्ट पर लगे।",
    },
    entryTask: {
      description: "घंटे किस टास्क पर लगे, अगर कोई है।",
    },
    entryEmployee: {
      empty: "मैं खुद",
      description:
        "काम किसने किया। खाली छोड़ने पर आप। ओनर और एडमिन किसी के भी घंटे दर्ज कर सकते हैं।",
    },
    entryDate: {
      label: "तारीख",
      updateDescription: "दर्ज तारीख़ रखने के लिए यह फ़ील्ड खाली छोड़ें।",
      description: "काम किस दिन हुआ। खाली छोड़ने पर आज।",
    },
    hours: {
      label: "घंटे",
      description: "लगा समय, जैसे 90 मिनट के लिए 1.5। एक दिन में ज़्यादा से ज़्यादा 24।",
      placeholder: "1.5",
    },
    entryDescription: {
      label: "किया गया काम",
      description:
        "काम के हिसाब से समूह बनाने पर, बिना तय काम वाली एंट्री की गतिविधि इनवॉइस में दिखती है।",
      placeholder: "होम पेज के वायरफ़्रेम",
    },
    billable: {
      label: "बिल होगा",
      description: "इन घंटों का बिल ग्राहक को भेजें।",
    },
    entryRate: {
      label: "अलग रेट",
      description:
        "सिर्फ़ इन घंटों का प्रति घंटा रेट। खाली छोड़ने पर प्रोजेक्ट का रेट लगेगा।",
      placeholder: "110",
    },
    period: {
      label: "अवधि",
      description: "इस अवधि के घंटे दिखाएं।",
    },
    billingState: {
      label: "बिलिंग",
      description: "इनवॉइस बनना बाकी, इनवॉइस हो चुका, या बिल नहीं होगा।",
    },
    invoiceMode: {
      label: "किसका बिल बनाएं",
      description:
        "घंटे के हिसाब वाले प्रोजेक्ट के लिए दर्ज घंटे, तय कीमत वाले प्रोजेक्ट के लिए माइलस्टोन।",
    },
    fromDate: { label: "इस तारीख से घंटे" },
    upToDate: {
      label: "इस तारीख तक के घंटे",
      description: "इस तारीख तक की एंट्री शामिल हैं।",
    },
    entryIds: {
      label: "चुने गए घंटे",
      description: "सिर्फ़ इन टाइम एंट्री का बिल बनाएं।",
    },
    grouping: {
      label: "इनवॉइस लाइनें",
      description: "हर टास्क की एक लाइन या हर कर्मचारी की एक लाइन।",
    },
    taxRate: {
      label: "टैक्स रेट",
      description:
        "कर की दर प्रतिशत में लिखें, जैसे 19% के लिए 19। खाली छोड़ने पर कंपनी की सामान्य दर लगेगी।",
      placeholder: "जैसे 19",
    },
    milestoneAmount: {
      label: "रकम",
      description: "इस माइलस्टोन की रकम, टैक्स से पहले।",
    },
    milestoneDescription: {
      label: "माइलस्टोन",
      description: "इस इनवॉइस से ग्राहक किस चीज़ का भुगतान करता है।",
      placeholder: "डिज़ाइन मंज़ूर",
    },
  },
  figures: {
    title: "प्रोजेक्ट के आंकड़े",
    description: "टास्क, घंटे, इनवॉइस बाकी रकम और हर प्रोजेक्ट की कमाई।",
    range: "अवधि",
    overdueTasks: "देर से चल रहे टास्क",
    invoicedHoursAmount: "घंटों से इनवॉइस हुआ",
    invoicedHoursHint: "दर्ज घंटों की इनवॉइस लाइनों की नेट रकम, ड्राफ्ट समेत।",
    revenueHint: "खुले और चुकाए गए इनवॉइस में से क्रेडिट नोट घटाकर, कंपनी की मुद्रा में।",
    marginHint: "नेट इनवॉइस रकम में से कर्मचारी खर्च घटाकर, कंपनी की मुद्रा में।",
    byProject: "प्रोजेक्ट आंकड़ों में",
    hoursWithoutCost: "{{hours}} घंटों का खर्च पता नहीं है, वे जोड़ में शामिल नहीं हैं।",
    documentsWithoutRate:
      "{{count}} दस्तावेज़ों की विनिमय दर नहीं है, वे जोड़ में शामिल नहीं हैं।",
  },
  response: {
    workingTimeNotes: "काम का समय जाँचें",
    customFilters: "अपने फ़ील्ड के फ़िल्टर",
    custom: "अपने फ़ील्ड",
    customFields: "अपने फ़ील्ड की परिभाषाएँ",
    id: "ID",
    total: "कुल",
    currentPage: "पेज",
    pageSizeApplied: "हर पेज पर",
    pageCount: "पेज",
    selectedCompanyId: "कंपनी",
    canWrite: "बदल सकते हैं",
    canInvoice: "इनवॉइस बना सकते हैं",
    canChange: "बदल सकते हैं",
    project: "प्रोजेक्ट",
    task: "टास्क",
    entry: "टाइम एंट्री",
    invoice: "इनवॉइस",
    dimensionId: "कॉस्ट डाइमेंशन",
    hoursLogged: "दर्ज घंटे",
    billableHours: "बिल होने वाले घंटे",
    toInvoiceHours: "इनवॉइस बाकी घंटे",
    toInvoiceAmount: "इनवॉइस बाकी",
    invoicedHours: "इनवॉइस हुए घंटे",
    invoicedAmount: "इनवॉइस हुआ",
    tasksOpen: "बाकी टास्क",
    tasksTotal: "टास्क",
    loggedHours: "दर्ज",
    completedAt: "पूरा हुआ",
    profitability: "मुनाफ़ा",
    revenue: "इनवॉइस हुआ (नेट)",
    cost: "कर्मचारी खर्च",
    margin: "मार्जिन",
    costUnknownHours: "बिना खर्च वाले घंटे",
    invoiceId: "इनवॉइस",
    invoiceNumber: "इनवॉइस नं.",
    invoiceStatus: "इनवॉइस स्टेटस",
    invoiceTotal: "कुल",
    createdAt: "बनाया गया",
    entryCount: "टाइम एंट्री",
    lineCount: "इनवॉइस लाइनें",
    netAmount: "नेट",
    taxAmount: "टैक्स",
    totalHours: "कुल घंटे",
    periodStart: "अवधि की शुरुआत",
    periodEnd: "अवधि की समाप्ति",
    billedPeriod: "बिल में शामिल अवधि",
    activityId: "कमेंट",
    statusCounts: "हर स्टेज में टास्क",
    newFromPeople: "टीम से नया",
    lastActivityAt: "आख़िरी बदलाव",
    linkTarget: "लिंक",
    linkLabel: "नाम",
    createdBy: "किसने बनाया",
    updatedAt: "बदला गया",
    activityKind: "प्रकार",
    fromStatus: "से",
    toStatus: "तक",
    changedFields: "बदले गए फ़ील्ड",
    author: "लेखक",
    deletedId: "हटाया गया",
  },
  errors: {
    hoursOrTimes: "घंटे भरें, या शुरू और खत्म का समय।",
    breakWithoutTimes: "ब्रेक के लिए शुरू और खत्म का समय चाहिए।",
    startAndEnd: "शुरू और खत्म दोनों भरें, या कोई नहीं।",
    noTimeWorked: "ब्रेक घटाने के बाद काम का कोई समय नहीं बचता।",
    hoursDiffer:
      "शुरू, खत्म और ब्रेक से {{hours}} घंटे बनते हैं, {{given}} नहीं। समय बदलें या घंटे खाली छोड़ें।",
    timesOverlap: "यह {{date}} को {{start}} से {{end}} तक के काम से टकराता है।",
    validation: {
      title: "जानकारी जांचें",
      description: "कुछ फ़ील्ड खाली हैं या गलत हैं।",
    },
    network: {
      title: "कनेक्शन नहीं है",
      description: "सर्वर तक नहीं पहुंच पाए। फिर से कोशिश करें।",
    },
    unauthorized: {
      title: "पहले लॉग इन करें",
      description: "प्रोजेक्ट पर काम करने के लिए लॉग इन करें।",
    },
    forbidden: {
      title: "इजाज़त नहीं है",
      description: "इस कंपनी में आपकी भूमिका में यह करने की इजाज़त नहीं है।",
    },
    notFound: {
      title: "नहीं मिला",
      description: "यह रिकॉर्ड मौजूद नहीं है या किसी दूसरी कंपनी का है।",
    },
    server: {
      title: "सर्वर में गड़बड़ी",
      description: "हमारी तरफ़ कुछ गड़बड़ हुई। फिर से कोशिश करें।",
    },
    unknown: {
      title: "अनचाही गड़बड़ी",
      description: "कुछ गलत हो गया। फिर से कोशिश करें।",
    },
    unsavedChanges: {
      title: "बदलाव सेव नहीं हुए",
      description: "पहले अपने बदलाव सेव करें या हटाएं।",
    },
    conflict: {
      title: "अभी यह नहीं हो सकता",
      description: "रिकॉर्ड बदल गया है या किसी दूसरे रिकॉर्ड से टकरा रहा है।",
    },
    nameRequired: "अपने प्रोजेक्ट को नाम दें।",
    titleRequired: "टाइटल डालें।",
    invalidDates: "खत्म होने की तारीख शुरुआत से पहले है।",
    unknownPartner: "इस कंपनी का कोई कॉन्टैक्ट चुनें।",
    unknownEmployee: "इस कंपनी का कोई कर्मचारी चुनें।",
    unknownProject: "इस कंपनी का कोई प्रोजेक्ट चुनें।",
    unknownTask: "इस प्रोजेक्ट का कोई टास्क चुनें।",
    unknownParentTask: "मुख्य टास्क इसी प्रोजेक्ट का होना चाहिए।",
    taskCycle: "कोई टास्क खुद के या अपने सब-टास्क के नीचे नहीं आ सकता।",
    duplicateCode: "कोड {{code}} पहले से {{name}} में इस्तेमाल हो रहा है।",
    hoursToInvoice:
      "{{hours}} बिल होने वाले घंटों का इनवॉइस अभी नहीं बना है। पहले उनका इनवॉइस बनाएं या उन्हें बिल नहीं होगा पर सेट करें।",
    noLinkedEmployee:
      "आपका लॉगिन किसी कर्मचारी से जुड़ा नहीं है। एडमिन से कर्मचारी सेक्शन में इसे जोड़ने को कहें, या कर्मचारी चुनें।",
    employeeInactive: "{{name}} आर्काइव हो चुका है।",
    rateManagersOnly:
      "घंटों पर अलग प्रति घंटा दर सिर्फ़ कंपनी के मालिक, एडमिन और प्रोजेक्ट मैनेजर ही डाल सकते हैं। फ़ील्ड खाली छोड़ें, तो प्रोजेक्ट की दर लगेगी।",
    projectClosed: "{{name}} बंद है। घंटे दर्ज करने के लिए इसे फिर से खोलें।",
    dayFull:
      "{{date}} पर पहले से {{logged}} घंटे दर्ज हैं। उस दिन ज़्यादा से ज़्यादा {{left}} घंटे और जुड़ सकते हैं।",
    entryInvoiced:
      "ये घंटे इनवॉइस {{invoice}} में बिल हो चुके हैं। इन्हें बदलने के लिए वह इनवॉइस रद्द करें।",
    noPartner: "पहले प्रोजेक्ट पर ग्राहक सेट करें।",
    notBillable: "इस प्रोजेक्ट का बिल नहीं बनता।",
    fixedPriceUseMilestone:
      "यह तय कीमत वाला प्रोजेक्ट है। घंटों की जगह माइलस्टोन का बिल बनाएं।",
    milestoneNeedsFixedPrice:
      "माइलस्टोन सिर्फ़ तय कीमत वाले प्रोजेक्ट के लिए हैं। इसकी जगह दर्ज घंटों का बिल बनाएं।",
    milestoneRequired: "माइलस्टोन और उसकी रकम डालें।",
    nothingToInvoice: "इनवॉइस के लिए कोई बिल होने वाले घंटे बाकी नहीं हैं।",
    selectionNotBillable:
      "चुने गए कुछ घंटों का इनवॉइस पहले ही बन चुका है, वे बिल नहीं होंगे, या किसी दूसरे प्रोजेक्ट के हैं।",
    noRate: "पहले प्रोजेक्ट पर या घंटों पर प्रति घंटा रेट सेट करें।",
    alreadyInvoiced:
      "किसी और ने इसी समय इनमें से कुछ घंटों का इनवॉइस बना दिया। आपका ड्राफ़्ट रद्द कर दिया गया। पेज रीलोड करके फिर से कोशिश करें।",
  },
  projectCreate: {
    title: "नया प्रोजेक्ट",
    titleShort: "नया प्रोजेक्ट",
    description: "प्रोजेक्ट को नाम दें और काम पूरा करने की तारीख तय है तो उसे दर्ज करें।",
    success: {
      title: "प्रोजेक्ट बन गया",
      description: "अब आप इस प्रोजेक्ट में काम जोड़ सकते हैं।",
    },
  },
  projectList: {
    title: "प्रोजेक्ट",
    titleShort: "प्रोजेक्ट",
    description:
      "सभी प्रोजेक्ट: ग्राहक, मैनेजर, बजट के मुकाबले घंटे और इनवॉइस बाकी रकम के साथ।",
    success: {
      title: "प्रोजेक्ट लोड हो गए",
      description: "प्रोजेक्ट लिस्ट अपडेट है।",
    },
  },
  projectGet: {
    title: "प्रोजेक्ट",
    titleShort: "प्रोजेक्ट",
    description:
      "एक प्रोजेक्ट: बाकी टास्क, बजट के मुकाबले घंटे, इनवॉइस बाकी रकम और ओनर, एडमिन व अकाउंटेंट के लिए मार्जिन।",
    success: {
      title: "प्रोजेक्ट लोड हो गया",
      description: "प्रोजेक्ट अपडेट है।",
    },
  },
  projectUpdate: {
    title: "प्रोजेक्ट बदलें",
    titleShort: "प्रोजेक्ट बदलें",
    description: "ग्राहक, मैनेजर, बिलिंग, बजट या तारीखें बदलें।",
    success: {
      title: "प्रोजेक्ट सेव हो गया",
      description: "बदलाव सेव हो गए।",
    },
  },
  projectArchive: {
    title: "प्रोजेक्ट बंद करें",
    titleShort: "प्रोजेक्ट बंद करें",
    description:
      "प्रोजेक्ट को पूरा या रद्द मार्क करें। जिन घंटों का इनवॉइस बाकी है, उनका बिल पहले बनाना होगा।",
    success: {
      title: "प्रोजेक्ट बंद हो गया",
      description: "अब इस पर कोई घंटे दर्ज नहीं हो सकते।",
    },
    widget: {
      consequence:
        "बंद प्रोजेक्ट पर कोई घंटे दर्ज नहीं कर सकता। स्टेटस बदलकर आप इसे फिर से खोल सकते हैं।",
    },
  },
  projectInvoice: {
    title: "ड्राफ़्ट इनवॉइस बनाएं",
    titleShort: "ड्राफ़्ट इनवॉइस",
    description:
      "प्रोजेक्ट के घंटों या तय कीमत के माइलस्टोन से ग्राहक के लिए एक ड्राफ़्ट बनाएं।",
    success: {
      title: "ड्राफ़्ट इनवॉइस बन गया",
      description:
        "ड्राफ़्ट सेव हो गया है। रकम और मदें जांचने के लिए इसे खोलें। इनवॉइस जारी या रद्द होने तक घंटे इस ड्राफ़्ट में सुरक्षित रहेंगे।",
    },
    widget: {
      openDraft: "ड्राफ़्ट खोलें",
      eligibleHours: "इस ड्राफ़्ट में जुड़ने वाले घंटे",
      sample:
        "पहली {{entries}} प्रविष्टियां दिखाई गई हैं। कुल में सभी पात्र प्रविष्टियां शामिल हैं।",
      previewError: "घंटे लोड नहीं हो सके। फिर से कोशिश करने के लिए फ़ॉर्म दोबारा खोलें।",
      invalidPeriod: "आखिरी तारीख शुरू की तारीख से पहले नहीं हो सकती।",
      hoursHint:
        "सिर्फ़ बिल किए जा सकने वाले बाकी घंटे जुड़ेंगे। कोई तारीख खाली छोड़ने से उस ओर समय की सीमा नहीं लगेगी।",
      milestoneHint:
        "माइलस्टोन की एक लाइन वाला ड्राफ़्ट इनवॉइस बनाता है। दर्ज घंटे जैसे हैं वैसे ही रहते हैं।",
    },
  },
  taskComment: {
    title: "टास्क पर कमेंट करें",
    titleShort: "कमेंट",
    description:
      "टास्क की हिस्ट्री में कमेंट जोड़ें। स्टेज चुनें तो टास्क उसी कदम में आगे बढ़ जाता है।",
    success: {
      title: "कमेंट जुड़ गया",
      description: "कमेंट टास्क की हिस्ट्री में है।",
    },
  },
  taskCreate: {
    title: "नया टास्क",
    titleShort: "नया टास्क",
    description: "प्रोजेक्ट में टास्क जोड़ें।",
    success: {
      title: "टास्क बन गया",
      description: "सहेजा गया काम खोलें या सूची से अगला काम जोड़ें।",
    },
  },
  taskList: {
    title: "टास्क",
    titleShort: "टास्क",
    description:
      "टास्क बोर्ड पर स्टेज के हिसाब से, कैलेंडर पर डेडलाइन के हिसाब से, या सिर्फ़ आपके।",
    success: {
      title: "टास्क लोड हो गए",
      description: "टास्क लिस्ट अपडेट है।",
    },
  },
  taskGet: {
    title: "टास्क",
    titleShort: "टास्क",
    description: "एक टास्क: किसे सौंपा, डेडलाइन, घंटे और सब-टास्क।",
    success: {
      title: "टास्क लोड हो गया",
      description: "टास्क अपडेट है।",
    },
  },
  taskUpdate: {
    expectedUpdatedAt:
      "पुराने संस्करण पर आधारित बदलाव अस्वीकार करने के लिए कार्य के आखिरी अपडेट का समय दें।",
    title: "टास्क बदलें",
    titleShort: "टास्क बदलें",
    description: "टाइटल, किसे सौंपा, डेडलाइन या प्लान किए गए घंटे बदलें।",
    success: {
      title: "टास्क सेव हो गया",
      description: "बदलाव सेव हो गए।",
    },
  },
  taskMove: {
    title: "टास्क खिसकाएं",
    titleShort: "खिसकाएं",
    description:
      "टास्क को बोर्ड पर दूसरे स्टेज में ले जाएं। पूरा करने पर दर्ज होता है कि यह कब खत्म हुआ।",
    success: {
      title: "टास्क खिसक गया",
      description: "बोर्ड अपडेट हो गया।",
    },
  },
  timesheetCreate: {
    title: "समय दर्ज करें",
    titleShort: "समय दर्ज करें",
    description: "प्रोजेक्ट पर किए गए काम के घंटे दर्ज करें।",
    success: {
      title: "घंटे दर्ज हो गए",
      description: "ये प्रोजेक्ट के बजट और बिलिंग में गिने जाते हैं।",
    },
  },
  timesheetList: {
    title: "टाइमशीट",
    titleShort: "टाइमशीट",
    description:
      "प्रोजेक्ट और कर्मचारी के हिसाब से दर्ज घंटे: इस हफ़्ते के, आपके अपने, या जिनका इनवॉइस बाकी है।",
    success: {
      title: "घंटे लोड हो गए",
      description: "टाइमशीट अपडेट है।",
    },
  },
  timesheetUpdate: {
    title: "घंटे ठीक करें",
    titleShort: "घंटे ठीक करें",
    description: "तारीख, घंटे या विवरण ठीक करें। इनवॉइस हो चुके घंटे लॉक रहते हैं।",
    success: {
      title: "घंटे ठीक हो गए",
      description: "बदलाव सेव हो गया।",
    },
  },
  timesheetDelete: {
    title: "घंटे हटाएं",
    titleShort: "घंटे हटाएं",
    description: "गलती से दर्ज हुए घंटे हटाएं। इनवॉइस हो चुके घंटे लॉक रहते हैं।",
    success: {
      title: "घंटे हट गए",
      description: "अब ये प्रोजेक्ट में नहीं गिने जाएंगे।",
    },
    widget: {
      consequence: "घंटे हमेशा के लिए हट जाएंगे।",
    },
  },
  workingTime: {
    breakShort:
      "{{taken}} मिनट ब्रेक। {{over}} घंटे से अधिक काम पर {{required}} मिनट चाहिए।",
    dayLong: "{{worked}} घंटे काम, एक दिन में {{max}} घंटे से अधिक।",
    restShort: "पिछले दिन से {{rested}} घंटे आराम, {{required}} घंटे से कम।",
  },
  widget: {
    timesColumn: "समय",
    times: "{{start}}–{{end}}, {{minutes}} मिनट ब्रेक",
    overdueProjects: "समय सीमा पार कर चुके प्रोजेक्ट",
    projectDeadline: "प्रोजेक्ट की तय तारीख",
    overdueWork: "समय सीमा पार कर चुके काम",
    minutesLabel: "मिनट",
    minutesHelp: "काम में लगे मिनट लिखें, जैसे 45।",
    minutes: "{{minutes}} मिनट",
    useHours: "घंटों में लिखें",
    useMinutes: "मिनटों में लिखें",
    finishTask: "पूरा हुआ चिह्नित करें",
    taskFinished: "“{{title}}” पूरा हो गया।",
    taskAdded: "“{{title}}” जोड़ दिया गया। आप अगला काम लिख सकते हैं।",
    timeSaved:
      "आपका समय दर्ज हो गया है। आप काम पर लौट सकते हैं या दर्ज किए गए घंटे देख सकते हैं।",
    back: "वापस",
    save: "सेव करें",
    edit: "बदलें",
    delete: "हटाएं",
    move: "खिसकाएं",
    retry: "फिर से कोशिश करें",
    loading: "लोड हो रहा है",
    count: "{{total}} में से {{shown}}",
    hours: "{{hours}} घंटे",
    hoursOfBudget: "{{budget}} में से {{logged}}",
    amountForHours: "{{hours}} के लिए {{amount}}",
    openOfTotal: "{{total}} में से {{open}}",
    hoursInEntries: "{{entries}} एंट्री में {{hours}}",
    totalHoursIn: "{{entries}} एंट्री में {{hours}}",
    loggedOn: "{{date}} को {{hours}}",
    billedOn: "इनवॉइस {{invoice}} में बिल हुआ",
    costUnknown: "{{hours}} जिनके कर्मचारी का प्रति घंटा खर्च सेट नहीं है",
    movedTo: "टास्क अब {{status}} में है।",
    moveTo: "{{status}} में ले जाएं",
    newProject: "नया प्रोजेक्ट",
    newTask: "नया टास्क",
    logTime: "समय दर्ज करें",
    createInvoice: "ड्राफ़्ट इनवॉइस बनाएं",
    preparePeriodDraft: "इस अवधि का ड्राफ़्ट",
    inInvoiceDraft: "ड्राफ़्ट इनवॉइस में",
    includedAmount: "ड्राफ़्ट और इनवॉइस में",
    includedHours: "ड्राफ़्ट या इनवॉइस में घंटे",
    closeProject: "प्रोजेक्ट बंद करें",
    cancelTask: "टास्क रद्द करें",
    reopen: "फिर से खोलें",
    openProject: "प्रोजेक्ट खोलें",
    openTask: "टास्क खोलें",
    openTasks: "टास्क खोलें",
    openTimesheets: "टाइमशीट खोलें",
    openInvoice: "इनवॉइस खोलें",
    tasks: "टास्क",
    timesheets: "टाइमशीट",
    subtasks: "सब-टास्क",
    noTask: "सामान्य काम",
    noInvoices: "अभी कोई इनवॉइस नहीं।",
    myProjects: "मेरे प्रोजेक्ट",
    myTasks: "मेरे टास्क",
    myTime: "मेरा समय",
    weekGrid: "हफ़्ते का ग्रिड",
    employeeAndProject: "कर्मचारी और प्रोजेक्ट",
    sectionProject: "प्रोजेक्ट",
    sectionBilling: "बिलिंग",
    notInvoicedYet: "{{amount}} का बिल अभी नहीं बना है, इसलिए यहां शामिल नहीं है।",
    moreTaskActions: "और विकल्प",
    sectionMore: "और जानकारी",
    sectionPlanning: "प्लानिंग",
    sectionInvoices: "इनवॉइस",
    sectionInvoice: "इनवॉइस",
    sectionTask: "टास्क",
    sectionTime: "समय",
    postComment: "कमेंट भेजें",
    quickAdd: "टास्क जोड़ें",
    quickAddPlaceholder: "काम का नाम",
    quickAddHint:
      "# वाले शब्द टैग बन जाते हैं। टास्क फ़िल्टर किए गए प्रोजेक्ट और स्टेज में जाता है, वरना 'करना है' में।",
    addSubtask: "सब-टास्क जोड़ें",
    agentAuthor: "{{name}} (एजेंट)",
    someone: "कोई",
    activityComment: "{{author}} ने कमेंट किया",
    activityStatus: "{{author}} ने इसे {{from}} से {{to}} में भेजा",
    activityUpdated: "{{author}} ने बदला: {{fields}}",
    activityCreated: "{{author}} ने टास्क बनाया",
    activityLog: "हिस्ट्री",
    noActivity: "अभी कुछ नहीं हुआ।",
    commentPlaceholder: "कमेंट लिखें। Markdown चलता है, Ctrl+Enter से भेजें।",
    sectionHistory: "हिस्ट्री",
    noValue: "तय नहीं",
    emptyProjects: "अभी कोई प्रोजेक्ट नहीं",
    emptyProjectsHint:
      "टास्क प्लान करने और घंटे दर्ज करने के लिए किसी ग्राहक का प्रोजेक्ट बनाएं।",
    emptyTasks: "यहां कोई टास्क नहीं",
    emptyTasksHint:
      "पहले काम को नाम दें। बाकी जानकारी में उसकी अलग तारीख तय कर सकते हैं।",
    emptyTimesheets: "कोई घंटे दर्ज नहीं",
    emptyTimesheetsHint: "किसी प्रोजेक्ट पर समय दर्ज करें, या अवधि बदलें।",
  },
};
