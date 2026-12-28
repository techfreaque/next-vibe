import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "bhugtan",
    offsetting: "samayojan",
    ar: "prapya-khate",
    ap: "deya-khate",
    netting: "dvipakshiya-samayojan",
  },
  disclaimer:
    "द्विपक्षीय समायोजन सूचना का मसौदा - कानूनी और लेखांकन सलाहकार के साथ वैधानिक शर्तों और हस्ताक्षरों की पुष्टि करें।",
  enums: {
    offsetStatus: {
      DRAFT: "मसौदा",
      POSTED: "बुक किया गया",
      REVERSED: "वापस लिया गया",
    },
    offsetSide: {
      RECEIVABLE: "प्राप्य (AR)",
      PAYABLE: "देय (AP)",
    },
    postAction: {
      POST: "बुक करें",
      REVERSE: "वापस लें",
    },
  },
  errors: {
    validation: {
      title: "मान्यता त्रुटि",
      description: "कृपया पारस्परिक समायोजन विवरण जांचें और पुनः प्रयास करें।",
    },
    unauthorized: {
      title: "साइन इन नहीं है",
      description: "AR/AP समायोजन प्रबंधित करने के लिए साइन इन करें।",
    },
    forbidden: {
      title: "पहुंच अस्वीकृत",
      description: "आपको इस कंपनी के समायोजन का अधिकार नहीं है।",
    },
    notFound: {
      title: "नहीं मिला",
      description: "अनुरोधित समायोजन या दस्तावेज़ नहीं मिला।",
    },
    conflict: {
      title: "संघर्ष",
      description: "वर्तमान स्थिति में समायोजन संसाधित नहीं किया जा सकता।",
    },
    network: {
      title: "नेटवर्क त्रुटि",
      description: "सर्वर से संपर्क नहीं हो सका। पुनः प्रयास करें।",
    },
    server: {
      title: "सर्वर त्रुटि",
      description: "समायोजन संसाधित करते समय एक अप्रत्याशित त्रुटि हुई।",
    },
    unknown: {
      title: "अप्रत्याशित त्रुटि",
      description: "एक अप्रत्याशित त्रुटि हुई।",
    },
    unsavedChanges: {
      title: "असहेजे गए परिवर्तन",
      description: "बाहर जाने से पहले परिवर्तन सहेजें या रद्द करें।",
    },
    unbalancedAllocations:
      "दोनों तरफ़ की रकम बराबर और शून्य से ज़्यादा होनी चाहिए। रकम बदलें या सुझाव लें।",
    emptyAllocations: "कम से कम एक इनवॉइस और एक बिल की रकम भरें।",
    duplicateDocument: "प्रत्येक दस्तावेज़ एक समायोजन में केवल एक बार आ सकता है।",
    invalidAllocationAmount: "प्रत्येक आवंटित राशि एक धनात्मक पूर्णांक सेंट होनी चाहिए।",
    mixedCurrency: "सभी चयनित दस्तावेज़ों की मुद्रा समायोजन मुद्रा के समान होनी चाहिए।",
    overAllocation: "यह रकम {{documentNumber}} के बकाया से ज़्यादा है।",
    invalidCurrency: "मुद्रा 3-अक्षर का अपरकेस ISO कोड होना चाहिए।",
    invalidDate: "तिथि मान्य YYYY-MM-DD कैलेंडर तिथि होनी चाहिए।",
    invalidReversalDate:
      "रिवर्सल तिथि समायोजन तिथि के बराबर या उसके बाद की होनी चाहिए।",
    documentUnavailable: "एक या अधिक चयनित दस्तावेज़ अब समायोजन के लिए खुले नहीं हैं।",
    controlAccountMissing: "इस कंपनी के लिए सक्रिय AR और AP नियंत्रण खाते आवश्यक हैं।",
    controlAccountInvalid: "चयनित AR या AP नियंत्रण खाता इस कंपनी के लिए अमान्य है।",
    periodClosed: "अनुरोधित पोस्टिंग या रिवर्सल तिथि के लिए कोई खुली लेखा अवधि नहीं है।",
    idempotencyConflict:
      "यह इडेम्पोटेंसी कुंजी पहले से किसी अन्य समायोजन के लिए उपयोग की जा चुकी है।",
    alreadyPosted: "यह समायोजन पहले से पोस्ट किया जा चुका है।",
    alreadyReversed: "यह समायोजन पहले से रिवर्स किया जा चुका है।",
    notPosted: "केवल पोस्ट किए गए समायोजन ही रिवर्स किए जा सकते हैं।",
    settlementPostingFailed: "संतुलित समायोजन जर्नल प्रविष्टियाँ पोस्ट करने में विफल।",
    settlementReversalFailed: "समायोजन जर्नल प्रविष्टियों को रिवर्स करने में विफल।",
    bankMatchedSettlement:
      "एक निपटान प्रविष्टि बैंक स्टेटमेंट से मिलान की गई है और रिवर्स नहीं की जा सकती।",
  },
  list: {
    title: "इनवॉइस और बिल का आपस में समायोजन",
    titleShort: "समायोजन",
    description:
      "जब कोई ग्राहक आपका सप्लायर भी हो, तो दोनों तरफ़ की रकम आपस में घटाएँ और सिर्फ़ बाकी चुकाएँ।",
    success: {
      title: "समायोजन लोड किए गए",
      description: "पात्र पक्षकार और समायोजन प्राप्त हुए।",
    },
    fields: {
      companyId: {
        label: "कंपनी",
        description: "पात्र पक्षकार और समायोजन देखने के लिए कंपनी।",
      },
      status: {
        label: "स्थिति",
        description: "स्थिति के अनुसार समायोजन फ़िल्टर करें।",
        placeholder: "सभी स्थितियां",
      },
      currency: {
        label: "मुद्रा",
        description: "वैकल्पिक 3-अक्षर ISO मुद्रा फ़िल्टर।",
        placeholder: "सभी मुद्राएँ",
      },
      page: {
        label: "पृष्ठ",
        description: "समायोजन सूची का पृष्ठ क्रमांक।",
      },
      pageSize: {
        label: "पृष्ठ आकार",
        description: "प्रति पृष्ठ समायोजन की संख्या।",
      },
    },
    response: {
      totalCount: "कुल समायोजन",
      selectedCompanyId: "चयनित कंपनी ID",
      selectedCompanyName: "कंपनी",
      eligibleCounterparties: "पात्र द्विपक्षीय पक्षकार",
      offsets: "पारस्परिक समायोजन",
      offsetNumber: "समायोजन संख्या",
      counterpartyName: "पक्षकार",
      counterpartyTaxId: "कर / VAT ID",
      currency: "मुद्रा",
      offsetDate: "समायोजन तिथि",
      totalOffsetCents: "कुल समायोजन (सेंट)",
      totalOffsetFormatted: "कुल समायोजन",
      status: "स्थिति",
      writtenNoticeReference: "सूचना संदर्भ",
      notes: "टिप्पणियां",
      journalEntryId: "प्राथमिक GL प्रविष्टि",
      reversalJournalEntryId: "रिवर्सल GL प्रविष्टि",
      postedAt: "पोस्ट समय",
      reversedAt: "रिवर्स समय",
      createdAt: "निर्माण समय",
      documentNumber: "दस्तावेज़",
      side: "पक्ष",
      allocatedCents: "आवंटित (सेंट)",
      allocatedFormatted: "आवंटित",
      openBeforeCents: "पहले खुला (सेंट)",
      openBeforeFormatted: "पहले खुला",
      receivableOpenCents: "खुला AR (सेंट)",
      payableOpenCents: "खुला AP (सेंट)",
      maxOffsettableCents: "अधिकतम समायोज्य (सेंट)",
    },
    widget: {
      createOffset: "नया समायोजन",
      allStatuses: "सभी",
      eligibleHeading: "दोनों का एक-दूसरे पर बकाया",
      eligibleSubtitle:
        "आपके इनवॉइस उन पर बकाया हैं और उनके बिल आप पर, एक ही मुद्रा में।",
      noEligibleTitle: "समायोजन के लिए कुछ नहीं",
      noEligibleMessage:
        "कोई कंपनी यहाँ तब दिखती है जब उस पर आपका इनवॉइस और आप पर उसका बिल एक ही मुद्रा में बकाया हो।",
      openReceivables: "आपको मिलना है",
      openPayables: "आपको देना है",
      maxOffsettable: "समायोजन संभव",
      documentsSummary: "इनवॉइस: {{arCount}}, बिल: {{apCount}}",
      createFromCounterparty: "समायोजित करें",
      offsetsHeading: "आपके समायोजन",
      emptyTitle: "अभी कोई समायोजन नहीं",
      emptyMessage: "पहला बनाने के लिए ऊपर से कोई कंपनी चुनें।",
      postAction: "बुक करें",
      reverseAction: "वापस लें",
      viewNotice: "पत्र देखें",
      hideNotice: "पत्र छिपाएँ",
      downloadNotice: "पत्र डाउनलोड करें",
      allocationsCount: "इनवॉइस और बिल: {{count}}",
      offsetDateLabel: "{{date}}",
      noticeTitle: "दूसरी कंपनी के लिए पत्र का ड्राफ़्ट",
      pageInfo: "पृष्ठ {{page}} / {{total}}",
      previous: "पिछला",
      next: "अगला",
    },
  },
  create: {
    title: "नया समायोजन",
    titleShort: "नया समायोजन",
    description:
      "चुनें कि कौन से इनवॉइस और बिल एक-दूसरे को बराबर करेंगे। ड्राफ़्ट की पुष्टि तक कुछ बुक नहीं होता।",
    success: {
      title: "ड्राफ़्ट सहेजा गया",
      description: "संतुलित समायोजन मसौदा सहेजा गया और पोस्ट करने के लिए तैयार है।",
    },
    fields: {
      companyId: {
        label: "कंपनी",
        description: "समायोजन बनाने वाली कंपनी।",
      },
      counterpartyName: {
        label: "पत्र में नाम",
        description: "द्विपक्षीय पक्षकार का नाम।",
        placeholder: "Danube Partner s.r.o.",
      },
      counterpartyTaxId: {
        label: "उनका GST/VAT नंबर",
        description: "वैकल्पिक कर पहचान संख्या।",
        placeholder: "SK2020123456",
      },
      currency: {
        label: "मुद्रा",
        description: "सभी दस्तावेज़ों के लिए 3-अक्षर ISO मुद्रा कोड।",
        placeholder: "EUR",
      },
      offsetDate: {
        label: "तारीख",
        description: "समायोजन इसी दिन बुक होता है।",
        placeholder: "2026-12-07",
      },
      arAccountId: {
        label: "AR नियंत्रण खाता",
        description: "वैकल्पिक सक्रिय प्राप्य नियंत्रण खाता ID।",
      },
      apAccountId: {
        label: "AP नियंत्रण खाता",
        description: "वैकल्पिक सक्रिय देय नियंत्रण खाता ID।",
      },
      writtenNoticeReference: {
        label: "समझौते या पत्र का नंबर",
        description: "वैकल्पिक अनुबंध या सूचना संदर्भ।",
        placeholder: "NET-2026-01",
      },
      notes: {
        label: "टिप्पणियां",
        description: "वैकल्पिक आंतरिक लेखांकन नोट।",
        placeholder: "आपसी सहमति से द्विपक्षीय समायोजन",
      },
      idempotencyKey: {
        label: "इडेम्पोटेंसी कुंजी",
        description: "डुप्लिकेट रोकने के लिए वैकल्पिक कुंजी।",
        placeholder: "offset-2026-12-07-a",
      },
      receivableAllocations: {
        label: "प्राप्य आवंटन (AR)",
        description: "खुले ग्राहक चालान और सेंट में राशियाँ।",
      },
      payableAllocations: {
        label: "देय आवंटन (AP)",
        description: "स्वीकृत आपूर्तिकर्ता बिल और सेंट में राशियाँ।",
      },
    },
    response: {
      id: "समायोजन ID",
      offsetNumber: "समायोजन संख्या",
      status: "स्थिति",
      totalOffsetCents: "कुल समायोजन (सेंट)",
      totalOffsetFormatted: "कुल समायोजन",
      idempotentReplay: "इडेम्पोटेंट रिप्ले",
    },
    widget: {
      back: "वापस",
      selectCandidate: "किसके साथ समायोजन करना है?",
      selectCandidateHint: "खुले AR चालान और AP बिल भरने के लिए पक्षकार चुनें।",
      receivablesSection: "आपको मिलना है",
      payablesSection: "आपको देना है",
      openLabel: "बकाया: {{amount}}",
      allocateLabel: "समायोजन राशि",
      arTotalLabel: "आपके इनवॉइस से",
      apTotalLabel: "उनके बिल से",
      differenceLabel: "अंतर",
      balancedBadge: "दोनों तरफ़ बराबर",
      unbalancedBadge: "दोनों तरफ़ बराबर होने चाहिए",
      autoBalance: "रकम सुझाएँ",
      submitDraft: "ड्राफ़्ट सहेजें",
      postNow: "अभी बुक करें",
      backToList: "सभी समायोजन देखें",
      noOpenDocs: "खुले AR चालान और AP बिल वाली कंपनी चुनें।",
      more: "पत्र और नोट",
    },
  },
  post: {
    title: "समायोजन बुक करें या वापस लें",
    titleShort: "बुक करें या वापस लें",
    description:
      "बुक करने पर दोनों तरफ़ की चुनी गई रकम चुकी मानी जाती है। वापस लेने पर वह फिर बकाया हो जाती है।",
    success: {
      title: "हो गया",
      description: "जनरल लेजर प्रविष्टियां और AR/AP खुले शेष अपडेट हो गए।",
    },
    fields: {
      offsetId: {
        label: "समायोजन",
        description: "पोस्ट या रिवर्स करने के लिए समायोजन ID।",
      },
      action: {
        label: "आप क्या करना चाहते हैं?",
        description: "पोस्ट के लिए POST या रिवर्स के लिए REVERSE चुनें।",
      },
      idempotencyKey: {
        label: "इडेम्पोटेंसी कुंजी",
        description: "सुरक्षित पुनः प्रयास के लिए वैकल्पिक कुंजी।",
        placeholder: "post-offset-001",
      },
      reversalDate: {
        label: "किस तारीख से वापस लें",
        description: "खाली: समायोजन की तारीख।",
        placeholder: "समायोजन की तारीख",
      },
      reversalReason: {
        label: "कारण",
        description: "रिवर्सल प्रविष्टि पर दर्ज वैकल्पिक विवरण।",
        placeholder: "जैसे: गलत इनवॉइस चुना गया",
      },
    },
    response: {
      id: "समायोजन ID",
      offsetNumber: "समायोजन संख्या",
      status: "स्थिति",
      totalOffsetCents: "कुल समायोजन (सेंट)",
      totalOffsetFormatted: "कुल समायोजन",
      journalEntryId: "प्राथमिक GL प्रविष्टि",
      reversalJournalEntryId: "रिवर्सल GL प्रविष्टि",
      settlementJournalEntryIds: "निपटान GL प्रविष्टियां",
      reversalJournalEntryIds: "रिवर्सल GL प्रविष्टियां",
      idempotentReplay: "इडेम्पोटेंट रिप्ले",
    },
    widget: {
      back: "वापस",
      submitPost: "समायोजन बुक करें",
      submitReverse: "समायोजन वापस लें",
      glNotice:
        "पोस्ट करने से संतुलित जर्नल प्रविष्टियां बनती हैं जो AR और AP को समान रूप से घटाती हैं और क्लियरिंग शेष शून्य रहता है।",
      viewList: "सभी समायोजन",
      postedSummary: "{{offsetNumber}} · {{status}} · {{total}}",
    },
  },
};
