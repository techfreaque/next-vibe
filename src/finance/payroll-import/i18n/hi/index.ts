import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    finance: "फ़ाइनेंस",
    payroll: "पेरोल",
    import: "इंपोर्ट",
    reconciliation: "मिलान",
  },
  disclaimer:
    "समीक्षा के लिए ड्राफ़्ट: पोस्ट करने से पहले अपने पेरोल अकाउंटेंट से पेरोल की रकम और अकाउंट मैपिंग जांच करवाएं।",
  enums: {
    batchStatus: {
      DRAFT: "ड्राफ़्ट",
      RECONCILED: "मिलान हो गया",
      POSTED: "पोस्ट हो गया",
      REVERSED: "रिवर्स हो गया",
    },
    importFormat: {
      CSV_STANDARD: "स्टैंडर्ड CSV",
      JSON_V1: "JSON v1",
      MANUAL_SUMMARY: "मैन्युअल सारांश लाइनें",
    },
    postAction: {
      POST: "पेरोल जर्नल को जनरल लेजर में पोस्ट करें",
      REVERSE: "पोस्ट किया गया पेरोल जर्नल रिवर्स करें",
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
    invalidDate: "तारीख YYYY-MM-DD फ़ॉर्मेट में सही कैलेंडर तारीख होनी चाहिए।",
    invalidReversalDate:
      "रिवर्सल की तारीख सही (YYYY-MM-DD) होनी चाहिए और भुगतान की तारीख के दिन या उसके बाद की होनी चाहिए।",
    idempotencyConflict:
      "यह आइडेम्पोटेंसी की किसी दूसरे पेरोल बैच के लिए पहले ही इस्तेमाल हो चुकी है।",
    duplicatePayload:
      "बिल्कुल यही पेरोल डेटा बैच {{batchNumber}} के रूप में पहले ही इंपोर्ट हो चुका है।",
    mappingAccountInvalid:
      "हर पेरोल अकाउंट इस कंपनी का सक्रिय और पोस्ट करने योग्य अकाउंट होना चाहिए।",
    mappingAccountTypeMismatch:
      "अकाउंट {{account}} इस पेरोल लाइन के लिए गलत प्रकार का है (वेतन लागत के लिए खर्च अकाउंट, देय रकम के लिए देनदारी अकाउंट)।",
    mappingMissing:
      "पोस्ट करने से पहले इस कंपनी की पेरोल अकाउंट मैपिंग सेट करें।",
    mappingOtherDeductionsMissing:
      "बैच में अन्य कटौतियां हैं, इसलिए अन्य कटौतियों का देनदारी अकाउंट मैप होना चाहिए।",
    alreadyPosted: "यह पेरोल बैच पहले ही पोस्ट हो चुका है।",
    alreadyReversed: "यह पेरोल बैच पहले ही रिवर्स हो चुका है।",
    notPosted: "सिर्फ़ पोस्ट किए गए पेरोल बैच रिवर्स हो सकते हैं।",
    unbalancedBatch:
      "पेरोल बैच बराबर नहीं है। हर लाइन और बैच के कुल योग में यह सही होना चाहिए: सकल = शुद्ध + आयकर + कर्मचारी अंशदान + अन्य कटौतियां।",
    periodClosed:
      "पोस्टिंग या रिवर्सल की तारीख के लिए कोई खुली अकाउंटिंग अवधि नहीं है।",
    exchangeRateMissing:
      "भुगतान की तारीख के लिए {{from}} से {{to}} की विनिमय दर उपलब्ध नहीं है।",
    postingFailed: "बराबर पेरोल जर्नल एंट्री बनाई या पोस्ट नहीं की जा सकी।",
    reversalFailed: "पेरोल जर्नल एंट्री रिवर्स नहीं हो सकी।",
    bankMatchedEntry:
      "पेरोल जर्नल एंट्री बैंक स्टेटमेंट की लाइन से मिलाई जा चुकी है, इसलिए रिवर्स नहीं हो सकती।",
    parse: {
      emptyPayload: "पेरोल डेटा खाली है।",
      invalidHeader:
        "CSV हेडर यह होना चाहिए: employeeRef,costCentreCode,gross,employerSocial,employerHealth,employeeSocial,employeeHealth,incomeTax,otherDeductions,netPayable",
      invalidJson:
        "JSON डेटा खराब है या JSON v1 पेरोल फ़ॉर्मेट से मेल नहीं खाता।",
      invalidRowColumnCount: "लाइन {{line}} में ठीक 10 कॉलम नहीं हैं।",
      invalidEmployeeRef:
        "लाइन {{line}} में कर्मचारी रेफ़रेंस खाली है या बहुत लंबा है।",
      invalidAmount:
        "लाइन {{line}} में रकम गायब, नेगेटिव या गलत है (दशमलव के बाद अधिकतम 2 अंक)।",
      noLines: "पेरोल डेटा में कर्मचारी की कोई लाइन नहीं है।",
      tooManyLines: "एक पेरोल बैच में अधिकतम 5000 कर्मचारी लाइनें हो सकती हैं।",
      totalTooLarge: "बैच का एक कुल योग समर्थित अधिकतम रकम से ज़्यादा है।",
    },
  },
  list: {
    title: "बाहरी पेरोल इंपोर्ट",
    titleShort: "पेरोल इंपोर्ट",
    description:
      "अपने पेरोल सॉफ़्टवेयर से पेरोल जर्नल इंपोर्ट करें, पैसे-पैसे तक मिलान करें और जनरल लेजर में एक बराबर जर्नल एंट्री पोस्ट करें।",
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
      totalGross: "सकल वेतन",
      totalEmployerSocial: "नियोक्ता का सामाजिक सुरक्षा अंशदान",
      totalEmployerHealth: "नियोक्ता का स्वास्थ्य बीमा अंशदान",
      totalEmployeeSocial: "कर्मचारी का सामाजिक सुरक्षा अंशदान",
      totalEmployeeHealth: "कर्मचारी का स्वास्थ्य बीमा अंशदान",
      totalIncomeTax: "काटा गया आयकर",
      totalOtherDeductions: "अन्य कटौतियां",
      totalNetPayable: "देय शुद्ध वेतन",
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
      configureAccounts: "अकाउंट सेट करें",
      importPayroll: "पेरोल इंपोर्ट करें",
      allStatuses: "सभी",
      disclaimerTitle: "अकाउंटेंट की जांच ज़रूरी",
      profileNotConfiguredTitle: "इस देश के लिए सेट नहीं है",
      profileNotConfiguredMessage:
        "इस कंपनी के देश के लिए अभी कोई पेरोल प्रोफ़ाइल नहीं है। आप खुद मैप किए अकाउंट से पेरोल इंपोर्ट, मिलान और पोस्ट कर सकते हैं। देश सेट होने पर सुझाए गए अकाउंट दिखेंगे।",
      profileDraftTitle: "देश प्रोफ़ाइल ड्राफ़्ट है, जांच ज़रूरी",
      profileDraftMessage:
        "इस देश के सुझाए गए अकाउंट ड्राफ़्ट हैं। पोस्ट करने से पहले अपने पेरोल अकाउंटेंट से अंशदान की मैपिंग की पुष्टि करवाएं।",
      mappingHeading: "पेरोल अकाउंट मैपिंग",
      mappingSubtitle:
        "पेरोल जर्नल एंट्री की हर लाइन के लिए लेजर अकाउंट।",
      mappingEmptyTitle: "अभी कोई अकाउंट मैपिंग नहीं",
      mappingEmptyMessage:
        "बैच पोस्ट करने से पहले पेरोल लाइनों को अपने लेजर अकाउंट से मैप करें।",
      suggestedLabel: "सुझाव: {{code}}",
      notMapped: "मैप नहीं है",
      batchesHeading: "पेरोल बैच",
      emptyTitle: "अभी कोई पेरोल बैच नहीं",
      emptyMessage:
        "अपने पेरोल सॉफ़्टवेयर से CSV, JSON या सारांश लाइनें इंपोर्ट करें।",
      employeesCount: "{{count}} कर्मचारी",
      payDateLabel: "भुगतान {{date}}",
      balancedYes: "बराबर",
      balancedNo: "बराबर नहीं",
      details: "विवरण",
      hideDetails: "विवरण छिपाएं",
      postAction: "जांचें और पोस्ट करें",
      reverseAction: "रिवर्स करें",
      discrepancyHeading: "बैच बराबर नहीं है",
      discrepancyMessage:
        "{{amount}} का अंतर। स्रोत डेटा ठीक करके फिर से इंपोर्ट करें। जो बैच बराबर नहीं, वह पोस्ट नहीं हो सकता।",
      previewHeading: "जर्नल एंट्री का प्रीव्यू",
      sideDebit: "डेबिट",
      sideCredit: "क्रेडिट",
      pageInfo: "पेज {{page}} / {{total}}",
      previous: "पिछला",
      next: "अगला",
    },
  },
  mapping: {
    title: "पेरोल अकाउंट मैपिंग",
    titleShort: "पेरोल अकाउंट",
    description:
      "चुनें कि पेरोल बैच पोस्ट होने पर कौन से लेजर अकाउंट इस्तेमाल हों।",
    success: {
      title: "मैपिंग सेव हुई",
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
      submit: "मैपिंग सेव करें",
      savedMessage: "इस कंपनी के पेरोल बैच सेव किए गए अकाउंट पर पोस्ट होंगे।",
      backToList: "पेरोल बैच पर वापस",
      hint: "कर्मचारी और नियोक्ता दोनों के अंशदान एक ही सामाजिक सुरक्षा और स्वास्थ्य देनदारी अकाउंट में जाते हैं।",
    },
  },
  import: {
    title: "पेरोल जर्नल इंपोर्ट करें",
    titleShort: "पेरोल इंपोर्ट करें",
    description:
      "पेरोल जर्नल पेस्ट या अपलोड करें। रकम सटीक पैसे में बदली जाती है और हर लाइन व बैच के कुल योग की पेरोल समीकरण से जांच होती है।",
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
        label: "फ़ॉर्मेट",
        description: "पेरोल डेटा का फ़ॉर्मेट।",
      },
      payrollPeriod: {
        label: "पेरोल अवधि",
        description: "पेरोल का महीना, YYYY-MM फ़ॉर्मेट में।",
        placeholder: "2026-01",
      },
      payDate: {
        label: "भुगतान की तारीख",
        description: "जर्नल एंट्री पोस्ट होने की तारीख, YYYY-MM-DD फ़ॉर्मेट में।",
        placeholder: "2026-02-10",
      },
      currency: {
        label: "मुद्रा",
        description: "3 अक्षर का ISO मुद्रा कोड। डिफ़ॉल्ट: कंपनी की मुद्रा।",
        placeholder: "EUR",
      },
      sourceFileName: {
        label: "स्रोत फ़ाइल का नाम",
        description: "एक्सपोर्ट की गई पेरोल फ़ाइल का वैकल्पिक नाम।",
        placeholder: "payroll-2026-01.csv",
      },
      rawPayload: {
        label: "पेरोल डेटा",
        description:
          "CSV या JSON टेक्स्ट, बिल्कुल वैसा जैसा पेरोल सॉफ़्टवेयर ने एक्सपोर्ट किया।",
        placeholder: "employeeRef,costCentreCode,gross,...",
      },
      manualLines: {
        label: "मैन्युअल सारांश लाइनें (JSON)",
        description:
          "कर्मचारी लाइनों की सूची, सभी रकम पूरे सेंट में।",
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
      submit: "बैच इंपोर्ट करें",
      reconciledTitle: "बैच का मिलान हो गया",
      draftTitle: "ड्राफ़्ट के रूप में सेव, अंतर मिला",
      resultSummary:
        "{{batchNumber}} · {{status}} · {{employees}} कर्मचारी · सकल {{gross}} · शुद्ध {{net}}",
      reviewAndPost: "जांचें और पोस्ट करें",
      backToList: "पेरोल बैच पर वापस",
      insertSample: "काल्पनिक उदाहरण डालें",
      csvHeaderHint:
        "हेडर: employeeRef,costCentreCode,gross,employerSocial,employerHealth,employeeSocial,employeeHealth,incomeTax,otherDeductions,netPayable",
      liveBalanced: "डेटा बराबर है",
      liveUnbalanced: "डेटा बराबर नहीं है",
      liveSummary:
        "{{employees}} कर्मचारी · सकल {{gross}} · शुद्ध {{net}} · अंतर {{discrepancy}}",
      liveInvalid: "डेटा पढ़ा नहीं जा सका",
      liveInvalidMessage: "लाइन {{line}} के आसपास डेटा जांचें।",
    },
  },
  post: {
    title: "पेरोल जर्नल पोस्ट करें",
    titleShort: "पेरोल पोस्ट करें",
    description:
      "मिलान किए गए पेरोल बैच को जनरल लेजर में एक बराबर जर्नल एंट्री के रूप में पोस्ट करें, या पोस्ट किया गया बैच रिवर्स करें।",
    success: {
      title: "पेरोल जर्नल अपडेट हुआ",
      description: "पेरोल जर्नल एंट्री पोस्ट या रिवर्स हो गई।",
    },
    fields: {
      batchId: {
        label: "पेरोल बैच",
        description: "पोस्ट या रिवर्स करने वाला पेरोल बैच।",
      },
      action: {
        label: "कार्रवाई",
        description: "बैच को जनरल लेजर में पोस्ट करें या रिवर्स करें।",
      },
      idempotencyKey: {
        label: "आइडेम्पोटेंसी की",
        description:
          "उसी की से दोबारा कॉल करने पर मूल नतीजा लौटता है, दो बार पोस्ट नहीं होता।",
        placeholder: "post-pay-2026-01-001",
      },
      reversalDate: {
        label: "रिवर्सल की तारीख",
        description:
          "डिफ़ॉल्ट: भुगतान की तारीख। उसी दिन या बाद की और खुली अवधि में होनी चाहिए।",
        placeholder: "2026-02-10",
      },
      reversalReason: {
        label: "रिवर्सल का कारण",
        description: "रिवर्सल पर सेव होने वाला वैकल्पिक नोट।",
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
      submitPost: "जनरल लेजर में पोस्ट करें",
      submitReverse: "जर्नल एंट्री रिवर्स करें",
      postedSummary: "{{batchNumber}} · {{status}} · सकल {{gross}}",
      viewList: "पेरोल बैच पर वापस",
      journalHeading: "जर्नल एंट्री की लाइनें",
      glNotice:
        "पोस्ट करने के लिए भुगतान की तारीख पर खुली अवधि, सेव की गई अकाउंट मैपिंग और पैसे-पैसे तक बराबर बैच चाहिए।",
    },
  },
};
