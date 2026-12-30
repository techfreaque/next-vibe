import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  statement: {
    staffAmounts: "हर कर्मचारी का तय भुगतान",
    provisionalTotal: "फ़िलहाल चुकाने बाकी {{amount}}",
    findTransfer: "भुगतान खोजें",
    removeTransfer: "हटाएँ",
    otherTransfers: "अन्य भुगतान ({{recipient}})",
    transfersOverAmount:
      "चुने गए भुगतानों का जोड़ इस राशि से ज़्यादा है। एक भुगतान हटाएँ।",
    exampleFileName: "vetan-udaharan.csv",
    nameColumn: "नाम (वैकल्पिक)",
    personColumn: "कर्मचारी संख्या या नाम",
    columnRequired: "इस जानकारी वाला कॉलम चुनें।",
    zeroColumns:
      "ये रकमें नहीं मिलीं: {{columns}}। वेतन विवरण पर लागू न होने पर ही इन्हें शून्य रखें।",
    acceptZeroColumns: "कॉलम इस्तेमाल करें और बाकी रकम शून्य रखें",
    checkPayments: "बकाया रकम की गणना करें",
    checkInstructions:
      "नाम या राशि से खोजें और इसी वेतन विवरण से जुड़े भुगतान चुनें। आप राशि खुद भी दर्ज कर सकते हैं। यह जाँच सहेजी नहीं जाएगी।",
    alreadyPaid: "पहले भेजी गई रकम ({{recipient}})",
    paidRange: "शून्य से {{amount}} तक की रकम दर्ज करें।",
    openAmount: "देना बाकी है {{amount}}",
    openTotal: "कुल बकाया {{amount}}",
    fillUnpaid: "खाली राशियों में शून्य भरें",
    people: "हर व्यक्ति पर खर्च",
    employerCost: "आपकी कंपनी का खर्च",
    staffPayment: "कर्मचारियों को देने की रकम",
    payments: "वेतन विवरण के अनुसार भुगतान",
    paymentExplanation:
      "ये रकमें वेतन विवरण से ली गई हैं। कौन से भुगतान बाकी हैं, यह अपने बैंक में देखें।",
    viewStatement: "वेतन विवरण देखें",
    savedSummary:
      "{{month}} का वेतन विवरण सहेज लिया गया है। इसमें {{employees}} प्रविष्टियाँ हैं। हर कर्मचारी की लागत और बाकी भुगतान देखें।",
    otherInput: "वेतन दर्ज करने के दूसरे तरीके",
    otherDetails: "अन्य जानकारी",
    unreadableFile: "फ़ाइल पढ़ी नहीं जा सकी। उसे फिर से चुनें।",
    viewBank: "सभी बैंक लेन-देन खोलें",
    setupAccounts: "चुनें कि हिसाब में वेतन कहाँ दर्ज होगा",
    postedNext: "वेतन हिसाब में दर्ज है। कौन से भुगतान हो चुके हैं, यह अपने बैंक में देखें।",
    reversedNext:
      "हिसाब की प्रविष्टि वापस ले ली गई है। जो रकम आप पहले भेज चुके हैं, उसे जाँचें।",
  },
  tags: {
    finance: "फ़ाइनेंस",
    payroll: "पेरोल",
    import: "इंपोर्ट",
    reconciliation: "मिलान",
  },
  disclaimer: "बुक करने से पहले रकम और खाते अपने पेरोल अकाउंटेंट से जँचवा लें।",
  enums: {
    batchStatus: {
      DRAFT: "जोड़ नहीं मिलता",
      RECONCILED: "बुक करने को तैयार",
      POSTED: "बुक हुआ",
      REVERSED: "बुकिंग वापस ली गई",
    },
    importFormat: {
      CSV_STANDARD: "फ़ाइल (CSV)",
      JSON_V1: "फ़ाइल (JSON)",
      MANUAL_SUMMARY: "हाथ से भरें",
    },
    postAction: {
      POST: "वेतन बुक करें",
      REVERSE: "बुकिंग वापस लें",
    },
    legKey: {
      GROSS_WAGE_EXPENSE: "सकल वेतन खर्च",
      EMPLOYER_SOCIAL_EXPENSE: "नियोक्ता का सामाजिक सुरक्षा खर्च",
      EMPLOYER_HEALTH_EXPENSE: "नियोक्ता का स्वास्थ्य बीमा खर्च",
      NET_WAGES_PAYABLE: "देय शुद्ध वेतन",
      INCOME_TAX_PAYABLE: "काटा गया आयकर (देय)",
      SOCIAL_FUND_PAYABLE: "देय सामाजिक सुरक्षा अंशदान",
      HEALTH_FUND_PAYABLE: "देय स्वास्थ्य बीमा अंशदान",
      OTHER_DEDUCTIONS_PAYABLE: "अन्य कटौतियां (देय)",
    },
  },
  errors: {
    validation: {
      title: "अमान्य डेटा",
      description: "पेरोल इंपोर्ट की जानकारी जांचें और फिर से कोशिश करें।",
    },
    unauthorized: {
      title: "साइन इन नहीं है",
      description: "पेरोल इंपोर्ट संभालने के लिए साइन इन करें।",
    },
    forbidden: {
      title: "पहुंच नहीं",
      description: "इस कंपनी के पेरोल इंपोर्ट की अनुमति आपके पास नहीं है।",
    },
    notFound: {
      title: "नहीं मिला",
      description: "यह पेरोल बैच नहीं मिला।",
    },
    conflict: {
      title: "टकराव",
      description: "इस स्थिति में पेरोल बैच प्रोसेस नहीं हो सकता।",
    },
    network: {
      title: "नेटवर्क त्रुटि",
      description: "सर्वर तक नहीं पहुंच पाए। फिर से कोशिश करें।",
    },
    server: {
      title: "सर्वर त्रुटि",
      description: "पेरोल बैच प्रोसेस करते समय अनपेक्षित त्रुटि हुई।",
    },
    unknown: {
      title: "अनपेक्षित त्रुटि",
      description: "एक अनपेक्षित त्रुटि हुई।",
    },
    unsavedChanges: {
      title: "बदलाव सेव नहीं हुए",
      description: "पेज छोड़ने से पहले बदलाव सेव करें या हटाएं।",
    },
    invalidDate: "सही तारीख चुनें।",
    invalidReversalDate: "वेतन की तारीख या उसके बाद का दिन चुनें।",
    idempotencyConflict:
      "यह आइडेम्पोटेंसी की किसी दूसरे पेरोल बैच के लिए पहले ही इस्तेमाल हो चुकी है।",
    duplicatePayload: "यह वेतन पहले से {{batchNumber}} के रूप में मौजूद है।",
    mappingAccountInvalid:
      "हर पेरोल अकाउंट इस कंपनी का सक्रिय और पोस्ट करने योग्य अकाउंट होना चाहिए।",
    mappingAccountTypeMismatch:
      "अकाउंट {{account}} इस पेरोल लाइन के लिए गलत प्रकार का है (वेतन लागत के लिए खर्च अकाउंट, देय रकम के लिए देनदारी अकाउंट)।",
    mappingMissing: "पहले वेतन के खाते चुनें।",
    mappingOtherDeductionsMissing:
      "बैच में अन्य कटौतियां हैं, इसलिए अन्य कटौतियों का देनदारी अकाउंट मैप होना चाहिए।",
    alreadyPosted: "यह वेतन पहले से बुक है।",
    alreadyReversed: "यह पेरोल बैच पहले ही रिवर्स हो चुका है।",
    notPosted: "सिर्फ़ पोस्ट किए गए पेरोल बैच रिवर्स हो सकते हैं।",
    unbalancedBatch: "जोड़ नहीं मिलता: शुद्ध = कुल में से कर, बीमा और अन्य कटौती घटाकर।",
    periodClosed: "इस तारीख का महीना खातों में बंद है।",
    exchangeRateMissing:
      "भुगतान की तारीख के लिए {{from}} से {{to}} की विनिमय दर उपलब्ध नहीं है।",
    postingFailed: "बराबर पेरोल जर्नल एंट्री बनाई या पोस्ट नहीं की जा सकी।",
    reversalFailed: "पेरोल जर्नल एंट्री रिवर्स नहीं हो सकी।",
    bankMatchedEntry:
      "पेरोल जर्नल एंट्री बैंक स्टेटमेंट की लाइन से मिलाई जा चुकी है, इसलिए रिवर्स नहीं हो सकती।",
    parse: {
      emptyPayload: "फ़ाइल चुनें या उसकी सामग्री पेस्ट करें।",
      invalidHeader:
        "हर पेरोल फ़ील्ड को उसके कॉलम से मिलाएँ। लागत केंद्र खाली छोड़ सकते हैं।",
      invalidJson: "JSON डेटा खराब है या JSON v1 पेरोल फ़ॉर्मेट से मेल नहीं खाता।",
      invalidRowColumnCount:
        "पंक्ति {{line}} में कॉलमों की संख्या शीर्षक पंक्ति से अलग है।",
      invalidEmployeeRef: "पंक्ति {{line}}: व्यक्ति का नाम या नंबर भरें।",
      invalidAmount:
        "लाइन {{line}} में रकम गायब, नेगेटिव या गलत है (दशमलव के बाद अधिकतम 2 अंक)।",
      noLines: "कम से कम एक व्यक्ति भरें।",
      tooManyLines: "एक पेरोल बैच में अधिकतम 5000 कर्मचारी लाइनें हो सकती हैं।",
      totalTooLarge: "बैच का एक कुल योग समर्थित अधिकतम रकम से ज़्यादा है।",
    },
  },
  list: {
    title: "वेतन",
    titleShort: "वेतन",
    description: "महीने का वेतन लाएँ और एक एंट्री में बुक करें।",
    success: {
      title: "पेरोल बैच लोड हुए",
      description: "पेरोल बैच और अकाउंट मैपिंग लोड हो गए।",
    },
    fields: {
      companyId: {
        label: "कंपनी",
        description: "वह कंपनी जिसके पेरोल बैच देखने हैं।",
      },
      status: {
        label: "स्थिति",
        description: "पेरोल बैच को स्थिति के हिसाब से फ़िल्टर करें।",
        placeholder: "सभी स्थितियां",
      },
      page: {
        label: "पेज",
        description: "बैच सूची का पेज नंबर।",
      },
      pageSize: {
        label: "प्रति पेज बैच",
        description: "हर पेज पर बैच की संख्या।",
      },
    },
    response: {
      totalCount: "कुल बैच",
      selectedCompanyId: "चुनी गई कंपनी की ID",
      selectedCompanyName: "कंपनी",
      selectedCompanyCurrency: "कंपनी की मुद्रा",
      profileStatus: "देश प्रोफ़ाइल की स्थिति",
      profileId: "देश प्रोफ़ाइल",
      mappingConfigured: "अकाउंट मैपिंग सेट है",
      disclaimer: "सूचना",
      legKey: "जर्नल लाइन",
      accountCode: "अकाउंट कोड",
      accountName: "अकाउंट का नाम",
      suggestedAccountCode: "सुझाया गया अकाउंट",
      batchNumber: "बैच नंबर",
      payrollPeriod: "पेरोल अवधि",
      payDate: "भुगतान की तारीख",
      sourceFormat: "स्रोत फ़ॉर्मेट",
      sourceFileName: "स्रोत फ़ाइल",
      sourceSha256: "स्रोत का SHA-256",
      currency: "मुद्रा",
      employeeCount: "कर्मचारी",
      totalGross: "कुल",
      totalEmployerSocial: "नियोक्ता का सामाजिक सुरक्षा अंशदान",
      totalEmployerHealth: "नियोक्ता का स्वास्थ्य बीमा अंशदान",
      totalEmployeeSocial: "कर्मचारी का सामाजिक सुरक्षा अंशदान",
      totalEmployeeHealth: "कर्मचारी का स्वास्थ्य बीमा अंशदान",
      totalIncomeTax: "काटा गया आयकर",
      totalOtherDeductions: "अन्य कटौतियां",
      totalNetPayable: "शुद्ध",
      isBalanced: "बराबर",
      discrepancy: "अंतर",
      status: "स्थिति",
      notes: "नोट्स",
      createdAt: "इंपोर्ट का समय",
      postedAt: "पोस्ट का समय",
      reversedAt: "रिवर्स का समय",
      employeeRef: "कर्मचारी रेफ़रेंस",
      side: "पक्ष",
      amount: "रकम",
    },
    widget: {
      configureAccounts: "वेतन के खाते",
      importPayroll: "वेतन लाएँ",
      disclaimerTitle: "जाँच करवा लें",
      profileNotConfiguredTitle: "इस देश के लिए सुझाए गए खाते नहीं हैं",
      profileNotConfiguredMessage: "खाते खुद चुनें। बाकी सब वैसे ही काम करता है।",
      profileDraftTitle: "सुझाए गए खाते अभी जाँचे नहीं गए हैं",
      profileDraftMessage: "बुक करने से पहले पेरोल अकाउंटेंट से पक्का करवा लें।",
      mappingHeading: "वेतन के खाते",
      mappingSubtitle: "हर वेतन बुकिंग में इस्तेमाल होते हैं।",
      mappingEmptyTitle: "वेतन के खाते एक बार चुन लें",
      mappingEmptyMessage: "फिर हर वेतन एक क्लिक में बुक होगा।",
      suggestedLabel: "सुझाव: {{code}}",
      notMapped: "नहीं चुना",
      emptyTitle: "अभी कोई वेतन नहीं",
      emptyMessage: "पेरोल सॉफ़्टवेयर की फ़ाइल अपलोड करें या वेतन पर्चियाँ भरें।",
      balancedYes: "बराबर",
      balancedNo: "बराबर नहीं",
      details: "विवरण",
      postAction: "देखें और बुक करें",
      reverseAction: "बुकिंग वापस लें",
      discrepancyHeading: "रकम का जोड़ नहीं मिलता",
      discrepancyMessage: "{{amount}} का फ़र्क। फ़ाइल ठीक करके फिर लाएँ।",
      previewHeading: "यह बुक होगा",
      sideDebit: "डेबिट",
      sideCredit: "क्रेडिट",
      chooseAccounts: "खाते चुनें",
    },
  },
  mapping: {
    title: "वेतन के खाते",
    titleShort: "वेतन के खाते",
    description: "एक बार तय करें कि वेतन का हर हिस्सा किस खाते में जाए।",
    success: {
      title: "खाते सहेजे गए",
      description: "पेरोल अकाउंट मैपिंग सेव हो गई।",
    },
    fields: {
      companyId: {
        label: "कंपनी",
        description: "वह कंपनी जिस पर यह मैपिंग लागू है।",
      },
      expenseAccount: {
        description: "इस कंपनी का खर्च अकाउंट।",
      },
      liabilityAccount: {
        description: "इस कंपनी का देनदारी अकाउंट।",
      },
      otherDeductionsAccount: {
        description:
          "वैकल्पिक देनदारी अकाउंट, सिर्फ़ तब ज़रूरी जब बैच में अन्य कटौतियां हों।",
      },
    },
    response: {
      saved: "सेव हुआ",
      mappingId: "मैपिंग ID",
      updatedAt: "अपडेट का समय",
    },
    widget: {
      back: "वापस",
      submit: "सहेजें",
      savedMessage: "अब से हर वेतन इन्हीं खातों में बुक होगा।",
      backToList: "सभी वेतन",
      hint: "सामाजिक और स्वास्थ्य बीमा में कर्मचारी और कंपनी का हिस्सा एक ही खाते में जाता है।",
    },
  },
  import: {
    manual: {
      person: "व्यक्ति (नाम या नंबर)",
      costCentre: "लागत केंद्र (वैकल्पिक)",
      gross: "कुल वेतन",
      incomeTax: "आयकर",
      employeeSocial: "सामाजिक, कर्मचारी",
      employeeHealth: "स्वास्थ्य, कर्मचारी",
      otherDeductions: "अन्य कटौती",
      netPayable: "देय शुद्ध वेतन",
      employerSocial: "सामाजिक, कंपनी",
      employerHealth: "स्वास्थ्य, कंपनी",
      add: "व्यक्ति जोड़ें",
      remove: "व्यक्ति {{number}} हटाएँ",
    },
    title: "वेतन का डेटा लाएँ",
    titleShort: "वेतन लाएँ",
    description:
      "अपने पेरोल सॉफ़्टवेयर की फ़ाइल अपलोड करें या वेतन पर्ची की रकम भरें। अभी कुछ बुक नहीं होता।",
    success: {
      title: "पेरोल बैच इंपोर्ट हुआ",
      description: "पेरोल बैच पढ़ा गया, उसका SHA-256 फ़िंगरप्रिंट बना और सेव हुआ।",
    },
    fields: {
      companyId: {
        label: "कंपनी",
        description: "वह कंपनी जिसका पेरोल है।",
      },
      sourceFormat: {
        label: "कैसे भरेंगे?",
        description: "फ़ाइल अपलोड या पेस्ट करें, या रकम हाथ से भरें।",
      },
      payrollPeriod: {
        label: "वेतन का महीना",
        description: "जिस महीने काम हुआ।",
        placeholder: "2026-01",
      },
      payDate: {
        label: "भुगतान की तारीख",
        description:
          "सुझाई गई तारीख जाँचें। जिस दिन भुगतान किया है या करना है, वह तारीख दर्ज करें।",
        placeholder: "2026-02-10",
      },
      currency: {
        label: "मुद्रा",
        description: "सिर्फ़ तब, जब यह कंपनी की मुद्रा न हो।",
        placeholder: "EUR",
      },
      sourceFileName: {
        label: "फ़ाइल का नाम",
        description: "ताकि बाद में फ़ाइल मिल सके।",
        placeholder: "payroll-2026-01.csv",
      },
      rawPayload: {
        label: "या सामग्री यहाँ पेस्ट करें",
        description: "ठीक वैसे ही जैसे पेरोल सॉफ़्टवेयर ने लिखा।",
        placeholder: "फ़ाइल की सामग्री पेस्ट करें",
      },
      manualLines: {
        label: "मैन्युअल सारांश लाइनें (JSON)",
        description: "कर्मचारी लाइनों की सूची, सभी रकम पूरे सेंट में।",
      },
      notes: {
        label: "नोट्स",
        description: "इस बैच के लिए वैकल्पिक आंतरिक नोट्स।",
        placeholder: "सामान्य मासिक पेरोल",
      },
      idempotencyKey: {
        label: "आइडेम्पोटेंसी की",
        description:
          "वैकल्पिक की: दोबारा भेजने पर वही बैच लौटता है, दो बार इंपोर्ट नहीं होता।",
        placeholder: "import-2026-01-v1",
      },
    },
    response: {
      id: "बैच ID",
      idempotentReplay: "दोहराया गया कॉल",
    },
    widget: {
      back: "वापस",
      submit: "जाँचें और सहेजें",
      reconciledTitle: "सहेजा गया। रकम का जोड़ सही है।",
      draftTitle: "सहेजा गया, पर रकम का जोड़ नहीं मिलता",
      resultSummary:
        "{{batchNumber}} · {{status}} · कर्मचारी: {{employees}} · सकल {{gross}} · शुद्ध {{net}}",
      reviewAndPost: "देखें और बुक करें",
      backToList: "सभी वेतन",
      insertSample: "उदाहरण भरें",
      csvHeaderHint:
        "अपने पेरोल सॉफ़्टवेयर के कॉलम नाम इस्तेमाल करें। जिन कॉलम की पहचान नहीं हुई, उन्हें नीचे मिलाएँ।",
      mapColumns: "पेरोल के कॉलम मिलाएँ",
      noColumn: "कोई कॉलम नहीं चुना गया",
      sourceColumn: "कॉलम {{index}}: {{header}}",
      useColumns: "ये कॉलम इस्तेमाल करें",
      downloadSample: "उदाहरण CSV डाउनलोड करें",
      liveBalanced: "रकम का जोड़ सही है",
      liveUnbalanced: "रकम का जोड़ नहीं मिलता",
      liveSummary:
        "कर्मचारी: {{employees}} · सकल {{gross}} · शुद्ध {{net}} · अंतर {{discrepancy}}",
      liveInvalid: "अभी अधूरा है या पढ़ा नहीं जा सका",
      liveInvalidMessage: "पंक्ति {{line}} देखें।",
      chooseFile: "फ़ाइल चुनें",
      otherFile: "दूसरी फ़ाइल चुनें",
      dropHint: "सलाहकार से मिली तालिका (.csv) या डेटा फ़ाइल (.json या .txt) चुनें।",
    },
  },
  post: {
    title: "वेतन बुक करें",
    titleShort: "वेतन बुक करें",
    description: "पूरे वेतन के लिए एक एंट्री। इसे वापस लिया जा सकता है।",
    success: {
      title: "हो गया",
      description: "पेरोल जर्नल एंट्री पोस्ट या रिवर्स हो गई।",
    },
    fields: {
      batchId: {
        label: "पेरोल बैच",
        description: "पोस्ट या रिवर्स करने वाला पेरोल बैच।",
      },
      action: {
        label: "क्या करना है?",
        description: "बैच को जनरल लेजर में पोस्ट करें या रिवर्स करें।",
      },
      idempotencyKey: {
        label: "आइडेम्पोटेंसी की",
        description:
          "उसी की से दोबारा कॉल करने पर मूल नतीजा लौटता है, दो बार पोस्ट नहीं होता।",
        placeholder: "post-pay-2026-01-001",
      },
      reversalDate: {
        label: "किस तारीख को वापस लें",
        description: "खाली छोड़ने पर वेतन की तारीख।",
        placeholder: "2026-02-10",
      },
      reversalReason: {
        label: "क्यों?",
        description: "एंट्री के साथ रखा जाता है।",
        placeholder: "गलत पेरोल रन",
      },
    },
    response: {
      id: "बैच ID",
      journalEntryId: "जर्नल एंट्री ID",
      reversalJournalEntryId: "रिवर्सल जर्नल एंट्री ID",
    },
    widget: {
      back: "वापस",
      submitPost: "अभी बुक करें",
      submitReverse: "बुकिंग वापस लें",
      postedSummary: "{{batchNumber}} · {{status}} · सकल {{gross}}",
      viewList: "सभी वेतन",
      journalHeading: "खातों में",
      glNotice: "वेतन की तारीख वाला महीना खुला होना चाहिए।",
    },
  },
};
