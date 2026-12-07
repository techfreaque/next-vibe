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
      POSTED: "पोस्ट किया गया",
      REVERSED: "रिवर्स किया गया",
    },
    offsetSide: {
      RECEIVABLE: "प्राप्य (AR)",
      PAYABLE: "देय (AP)",
    },
    postAction: {
      POST: "जनरल लेजर में पोस्ट करें",
      REVERSE: "पोस्ट किया गया समायोजन रिवर्स करें",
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
      "कुल प्राप्य आवंटन कुल देय आवंटन के बराबर और शून्य से अधिक होना चाहिए।",
    emptyAllocations:
      "कम से कम एक खुला ग्राहक चालान और एक स्वीकृत आपूर्तिकर्ता बिल चुनें।",
    duplicateDocument: "प्रत्येक दस्तावेज़ एक समायोजन में केवल एक बार आ सकता है।",
    invalidAllocationAmount: "प्रत्येक आवंटित राशि एक धनात्मक पूर्णांक सेंट होनी चाहिए।",
    mixedCurrency: "सभी चयनित दस्तावेज़ों की मुद्रा समायोजन मुद्रा के समान होनी चाहिए।",
    overAllocation:
      "आवंटित राशि {{documentNumber}} की वर्तमान खुली शेष राशि से अधिक है।",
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
    title: "पारस्परिक AR/AP समायोजन",
    titleShort: "AR/AP समायोजन",
    description:
      "पात्र द्विपक्षीय शेष देखें, संतुलित समायोजन मसौदे बनाएं, जनरल लेजर में पोस्ट करें और सूचना मसौदा डाउनलोड करें।",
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
        placeholder: "EUR",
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
      createOffset: "समायोजन बनाएं",
      allStatuses: "सभी स्थितियां",
      eligibleHeading: "पात्र द्विपक्षीय पक्षकार",
      eligibleSubtitle:
        "एक ही मुद्रा में खुले ग्राहक चालान (AR) और स्वीकृत आपूर्तिकर्ता बिल (AP) वाले पक्षकार।",
      noEligibleTitle: "कोई पात्र द्विपक्षीय शेष नहीं",
      noEligibleMessage:
        "एक ही मुद्रा में खुले AR और AP दस्तावेज़ होने पर पक्षकार यहाँ दिखाई देंगे।",
      openReceivables: "खुला AR",
      openPayables: "खुला AP",
      maxOffsettable: "अधिकतम समायोज्य",
      documentsSummary: "{{arCount}} AR · {{apCount}} AP",
      createFromCounterparty: "समायोजन बनाएं",
      offsetsHeading: "पारस्परिक समायोजन",
      emptyTitle: "अभी कोई समायोजन नहीं",
      emptyMessage: "पात्र पक्षकार से संतुलित समायोजन बनाएं या आवंटन दर्ज करें।",
      postAction: "पोस्ट करें",
      reverseAction: "रिवर्स करें",
      viewNotice: "सूचना",
      hideNotice: "सूचना छिपाएं",
      downloadNotice: "सूचना डाउनलोड करें (.md)",
      allocationsCount: "{{count}} आवंटन",
      offsetDateLabel: "तिथि: {{date}}",
      noticeTitle: "द्विपक्षीय समायोजन सूचना मसौदा",
      pageInfo: "पृष्ठ {{page}} / {{total}}",
      previous: "पिछला",
      next: "अगला",
    },
  },
  create: {
    title: "पारस्परिक AR/AP समायोजन बनाएं",
    titleShort: "समायोजन बनाएं",
    description:
      "एक ही पक्षकार और मुद्रा के खुले चालानों और बिलों के बीच संतुलित समायोजन मसौदा बनाएं।",
    success: {
      title: "समायोजन मसौदा बनाया गया",
      description: "संतुलित समायोजन मसौदा सहेजा गया और पोस्ट करने के लिए तैयार है।",
    },
    fields: {
      companyId: {
        label: "कंपनी",
        description: "समायोजन बनाने वाली कंपनी।",
      },
      counterpartyName: {
        label: "पक्षकार का नाम",
        description: "द्विपक्षीय पक्षकार का नाम।",
        placeholder: "Danube Partner s.r.o.",
      },
      counterpartyTaxId: {
        label: "पक्षकार कर / VAT ID",
        description: "वैकल्पिक कर पहचान संख्या।",
        placeholder: "SK2020123456",
      },
      currency: {
        label: "मुद्रा",
        description: "सभी दस्तावेज़ों के लिए 3-अक्षर ISO मुद्रा कोड।",
        placeholder: "EUR",
      },
      offsetDate: {
        label: "समायोजन तिथि",
        description: "प्रभावी लेखांकन तिथि (YYYY-MM-DD)।",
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
        label: "लिखित सूचना संदर्भ",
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
      selectCandidate: "पात्र पक्षकार चुनें",
      selectCandidateHint: "खुले AR चालान और AP बिल भरने के लिए पक्षकार चुनें।",
      receivablesSection: "प्राप्य चालान (AR)",
      payablesSection: "देय बिल (AP)",
      openLabel: "खुला: {{amount}}",
      allocateLabel: "समायोजन राशि",
      arTotalLabel: "कुल AR",
      apTotalLabel: "कुल AP",
      differenceLabel: "अंतर",
      balancedBadge: "संतुलित",
      unbalancedBadge: "असंतुलित",
      autoBalance: "स्वतः संतुलित करें",
      submitDraft: "समायोजन मसौदा सहेजें",
      postNow: "अभी GL में पोस्ट करें",
      backToList: "सभी समायोजन देखें",
      noOpenDocs: "खुले AR चालान और AP बिल वाली कंपनी चुनें।",
    },
  },
  post: {
    title: "समायोजन पोस्ट या रिवर्स करें",
    titleShort: "पोस्ट / रिवर्स",
    description:
      "मसौदा समायोजन को जनरल लेजर में पोस्ट करें या पोस्ट किए गए समायोजन को रिवर्स करें।",
    success: {
      title: "समायोजन अपडेट किया गया",
      description: "जनरल लेजर प्रविष्टियां और AR/AP खुले शेष अपडेट हो गए।",
    },
    fields: {
      offsetId: {
        label: "पारस्परिक समायोजन",
        description: "पोस्ट या रिवर्स करने के लिए समायोजन ID।",
      },
      action: {
        label: "कार्रवाई",
        description: "पोस्ट के लिए POST या रिवर्स के लिए REVERSE चुनें।",
      },
      idempotencyKey: {
        label: "इडेम्पोटेंसी कुंजी",
        description: "सुरक्षित पुनः प्रयास के लिए वैकल्पिक कुंजी।",
        placeholder: "post-offset-001",
      },
      reversalDate: {
        label: "रिवर्सल तिथि",
        description: "रिवर्सल प्रविष्टियों के लिए वैकल्पिक YYYY-MM-DD तिथि।",
        placeholder: "2026-12-08",
      },
      reversalReason: {
        label: "रिवर्सल कारण",
        description: "रिवर्सल प्रविष्टि पर दर्ज वैकल्पिक विवरण।",
        placeholder: "पक्षकार ने आवंटन पर आपत्ति जताई",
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
      submitPost: "समायोजन GL में पोस्ट करें",
      submitReverse: "समायोजन रिवर्स करें",
      glNotice:
        "पोस्ट करने से संतुलित जर्नल प्रविष्टियां बनती हैं जो AR और AP को समान रूप से घटाती हैं और क्लियरिंग शेष शून्य रहता है।",
      viewList: "समायोजन सूची पर वापस जाएं",
      postedSummary: "{{offsetNumber}} · {{status}} · {{total}}",
    },
  },
};
