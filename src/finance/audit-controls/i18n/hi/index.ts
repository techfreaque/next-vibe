import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "अकाउंटिंग",
    anomalyDetection: "असामान्यता की पहचान",
    audit: "ऑडिट",
  },
  rules: {
    UNUSUAL_JOURNAL_ENTRY: "असामान्य जर्नल एंट्री",
    SUPPLIER_IBAN_CHANGE: "सप्लायर का बैंक अकाउंट बदला",
    SUSPICIOUS_SUPPLIER_PAYMENT: "संदिग्ध सप्लायर भुगतान",
    UNRECORDED_LIABILITY: "संभावित अदर्ज देनदारी",
    MARGIN_DETERIORATION: "मार्जिन में गिरावट",
    FINANCIAL_WEAKNESS: "वित्तीय कमज़ोरी",
    RATIO_ANOMALY: "अनुपात में उछाल",
  },
  severity: {
    HIGH: "ऊंची",
    MEDIUM: "मध्यम",
    LOW: "कम",
  },
  status: {
    OPEN: "खुला",
    INVESTIGATING: "जांच जारी",
    RESOLVED_VALID: "जांचा, सब ठीक",
    CONFIRMED_ISSUE: "समस्या पक्की",
  },
  subKind: {
    WEEKEND_POSTING: "वीकेंड पर पोस्ट हुई",
    ROUND_AMOUNT: "बड़ी गोल रकम",
    STATISTICAL_OUTLIER: "आम रकम से बहुत ज़्यादा",
    UNUSUAL_ACCOUNT_SIDE: "असामान्य डेबिट या क्रेडिट पक्ष",
    IBAN_CHANGED: "नया बैंक अकाउंट",
    SPLIT_BELOW_THRESHOLD: "मंज़ूरी सीमा से नीचे टुकड़ों में",
    RAPID_DUPLICATE_AMOUNT: "एक ही रकम दो बार",
    POST_CUTOFF_BILL: "अवधि खत्म होने के बाद दर्ज बिल",
    POST_CUTOFF_BANK_OUTFLOW: "अवधि खत्म होने के बाद भुगतान",
    GROSS_MARGIN_DROP: "ग्रॉस मार्जिन घटा",
    OPERATING_MARGIN_DROP: "ऑपरेटिंग मार्जिन घटा",
    NET_MARGIN_DROP: "नेट मार्जिन घटा",
    LOW_QUICK_RATIO_L2: "क्विक रेशियो 1 से नीचे",
    NEGATIVE_EQUITY: "इक्विटी नेगेटिव",
    HIGH_DEBT_RATIO: "ऊंचा डेट रेशियो",
    PERIOD_RATIO_SPIKE: "अनुपात में तेज़ बदलाव",
  },
  metric: {
    GROSS_MARGIN: "ग्रॉस मार्जिन",
    OPERATING_MARGIN: "ऑपरेटिंग मार्जिन",
    NET_MARGIN: "नेट मार्जिन",
    QUICK_RATIO_L2: "क्विक रेशियो (L2)",
    TOTAL_EQUITY: "कुल इक्विटी",
    DEBT_RATIO: "डेट रेशियो",
    CASH_RATIO: "कैश रेशियो",
    CURRENT_RATIO: "करंट रेशियो",
    EQUITY_RATIO: "इक्विटी रेशियो",
    ASSET_TURNOVER: "एसेट टर्नओवर",
  },
  weekday: {
    SUNDAY: "रविवार",
    MONDAY: "सोमवार",
    TUESDAY: "मंगलवार",
    WEDNESDAY: "बुधवार",
    THURSDAY: "गुरुवार",
    FRIDAY: "शुक्रवार",
    SATURDAY: "शनिवार",
  },
  side: {
    DEBIT: "डेबिट",
    CREDIT: "क्रेडिट",
  },
  findings: {
    UNUSUAL_JOURNAL_ENTRY: {
      title: "असामान्य जर्नल एंट्री",
      summary:
        "{{entryDate}} की एंट्री {{entryNumber}} ({{amount}}) पर {{kindCount}} जांच अटकी।",
    },
    SUPPLIER_IBAN_CHANGE: {
      title: "सप्लायर ने बैंक अकाउंट बदला",
      summary:
        "{{supplierName}} के बिल {{billNumber}} में अकाउंट {{newIban}} है, जबकि पिछले बिलों में {{previousIban}} था। भुगतान से पहले सप्लायर से फ़ोन पर बदलाव की पुष्टि करें।",
    },
    SUSPICIOUS_SUPPLIER_PAYMENT: {
      title: "संदिग्ध सप्लायर भुगतान",
      summarySplit:
        "{{windowDays}} दिनों में {{supplierName}} के {{billCount}} बिल कुल {{combinedAmount}} के हैं; हर बिल {{threshold}} की मंज़ूरी सीमा से नीचे है।",
      summaryDuplicate:
        "{{supplierName}} ने {{windowDays}} दिनों में {{amount}} दो बार बिल किया ({{billNumber}})।",
    },
    UNRECORDED_LIABILITY: {
      title: "संभावित अदर्ज देनदारी",
      summaryBill:
        "{{supplierName}} का बिल {{billNumber}} {{issueDate}} का है, पर {{recordedDate}} को दर्ज हुआ, यानी {{periodTo}} को अवधि खत्म होने के बाद।",
      summaryBank:
        "{{recordedDate}} को {{counterparty}} को {{amount}} का भुगतान शायद {{periodTo}} पर खत्म हुई अवधि का है, और इसका कोई बिल या अक्रूअल नहीं है।",
    },
    MARGIN_DETERIORATION: {
      title: "मार्जिन घटा",
      summary:
        "{{metric}} {{prior}} से घटकर {{current}} हो गया ({{deltaBps}} बेसिस पॉइंट)।",
    },
    FINANCIAL_WEAKNESS: {
      title: "वित्तीय कमज़ोरी",
      summaryQuickRatio:
        "क्विक रेशियो {{current}} है, {{threshold}} से नीचे: कम अवधि की संपत्ति कम अवधि के कर्ज़ नहीं चुका पाती।",
      summaryNegativeEquity:
        "इक्विटी नेगेटिव है ({{current}}): देनदारियां संपत्ति से ज़्यादा हैं।",
      summaryDebtRatio:
        "डेट रेशियो {{current}} है, {{threshold}} से ऊपर।",
    },
    RATIO_ANOMALY: {
      title: "अनुपात में तेज़ बदलाव",
      summary:
        "पिछली अवधि के मुकाबले {{metric}} {{prior}} से {{current}} हो गया ({{deltaPercent}})।",
    },
  },
  evidence: {
    account: "अकाउंट",
    amount: "रकम",
    billNumber: "बिल",
    billNumbers: "बिल",
    changeBps: "बदलाव (बेसिस पॉइंट)",
    changePercent: "बदलाव",
    combinedAmount: "कुल रकम",
    counterparty: "सामने वाला पक्ष",
    current: "अभी",
    dayOfWeek: "दिन",
    entryDate: "एंट्री की तारीख",
    entryNumber: "एंट्री",
    historicalCount: "पिछली पोस्टिंग",
    issueDate: "बिल की तारीख",
    mean: "औसत",
    median: "माध्यिका",
    metric: "पैमाना",
    newIban: "नया बैंक अकाउंट",
    previousBill: "पिछला बिल",
    previousIban: "पिछला बैंक अकाउंट",
    prior: "पहले",
    recordedDate: "दर्ज होने की तारीख",
    side: "पक्ष",
    stddev: "मानक विचलन",
    supplier: "सप्लायर",
    supplierTaxId: "सप्लायर की टैक्स ID",
    threshold: "सीमा",
    windowDays: "अवधि (दिन)",
    zScore: "Z-स्कोर",
  },
  fields: {
    approvalThreshold: "मंज़ूरी सीमा",
    companyId: "कंपनी",
    currency: "मुद्रा",
    existingFindings: "पहले से पता",
    finding: "नतीजा",
    findingId: "नतीजा",
    findings: "नतीजे",
    newFindings: "नए नतीजे",
    periodFrom: "से",
    periodTo: "तक",
    previousStatus: "पिछली स्थिति",
    profileConfigured: "देश प्रोफ़ाइल सेट है",
    profileId: "देश प्रोफ़ाइल",
    resolutionNote: "नोट",
    ruleCode: "जांच",
    scannedRules: "चलाई गई जांचें",
    severity: "गंभीरता",
    skippedRules: "छोड़ी गई जांचें",
    status: "स्थिति",
    summary: "सारांश",
    targetStatus: "नई स्थिति",
    total: "कुल",
  },
  placeholders: {
    approvalThreshold: "5000",
    periodFrom: "2026-01-01",
    periodTo: "2026-12-31",
    resolutionNote: "आपने क्या जांचा और क्या मिला",
  },
  list: {
    title: "अकाउंटिंग जांच",
    titleShort: "जांच",
    description:
      "किताबों में वीकेंड की एंट्री, बदले हुए सप्लायर अकाउंट, टुकड़ों में बंटे बिल, देर से दर्ज देनदारियां और घटते मार्जिन खोजता है। हर नतीजा अपने सबूत से जुड़ा है।",
    success: "नतीजे लोड हुए",
    pickCompany: "जांच के नतीजे देखने के लिए कंपनी चुनें।",
    scanAction: "जांच चलाएं",
    reviewAction: "समीक्षा करें",
    back: "वापस",
    allRules: "सभी जांचें",
    allSeverities: "हर गंभीरता",
    allStatuses: "हर स्थिति",
    openHigh: "खुले, ऊंचे",
    openMedium: "खुले, मध्यम",
    openLow: "खुले, कम",
    investigating: "जांच जारी",
    resolvedValid: "जांचे, सब ठीक",
    confirmedIssues: "पक्की समस्याएं",
    empty: "कोई नतीजा नहीं। किसी अवधि के लिए जांच चलाएं।",
    truncatedNotice: "{{total}} में से {{shown}} नतीजे दिख रहे हैं। बाकी देखने के लिए फ़िल्टर कसें।",
    draftTitle: "सीमाएं ड्राफ़्ट में",
    draftNotice:
      "इन जांचों की सीमाएं आपके देश के लिए ड्राफ़्ट हैं। साफ़ नतीजे पर भरोसा करने से पहले अपने अकाउंटेंट से इनकी पुष्टि करवाएं।",
    notConfiguredTitle: "सेट नहीं है",
    notConfiguredCountry:
      "इस कंपनी के देश के लिए जांच अभी सेट नहीं है।",
    notConfiguredCurrency:
      "इस कंपनी की मुद्रा के लिए जांच अभी सेट नहीं है।",
    periodLabel: "अवधि",
    detectedLabel: "मिलने की तारीख",
    reviewedAtLabel: "समीक्षा की तारीख",
    resolutionNoteLabel: "समीक्षा नोट",
    affectedAccountsTitle: "बदलाव के पीछे के अकाउंट",
    deltaLabel: "बदलाव",
  },
  scan: {
    title: "जांच चलाएं",
    titleShort: "जांच",
    description:
      "एक अवधि के लिए सभी जांचें चलाता है। जिस नतीजे की समीक्षा हो चुकी है, वह न दोबारा खुलता है न दोहराया जाता है।",
    success: "जांच पूरी हुई",
  },
  resolve: {
    title: "नतीजे की समीक्षा",
    titleShort: "नतीजा जांचें",
    description:
      "नोट के साथ नतीजे का परिणाम तय करें। हर बदलाव में दर्ज रहता है कि किसने और कब किया।",
    success: "नतीजा अपडेट हुआ",
  },
  errors: {
    validation: {
      title: "अमान्य डेटा",
      description: "फ़ील्ड जांचें और फिर से कोशिश करें।",
    },
    unauthorized: {
      title: "साइन इन नहीं है",
      description: "जांच देखने के लिए साइन इन करें।",
    },
    forbidden: {
      title: "पहुंच नहीं",
      description: "इस कंपनी की जांच की अनुमति आपके पास नहीं है।",
    },
    notFound: {
      title: "नहीं मिला",
      description: "जांच का नतीजा नहीं मिला।",
    },
    conflict: {
      title: "टकराव",
      description: "इस बीच नतीजा बदल गया। रीलोड करके फिर से कोशिश करें।",
    },
    network: {
      title: "नेटवर्क त्रुटि",
      description: "सर्वर तक नहीं पहुंच पाए। फिर से कोशिश करें।",
    },
    server: {
      title: "सर्वर त्रुटि",
      description: "जांच अचानक विफल हो गई।",
    },
    unknown: {
      title: "अनपेक्षित त्रुटि",
      description: "एक अनपेक्षित त्रुटि हुई।",
    },
    unsavedChanges: {
      title: "बदलाव सेव नहीं हुए",
      description: "पेज छोड़ने से पहले बदलाव सेव करें या हटाएं।",
    },
    findingNotFound: "इस कंपनी के लिए यह नतीजा नहीं मिला।",
    invalidPeriod: "शुरू की तारीख आखिरी तारीख के बराबर या उससे पहले होनी चाहिए।",
    periodTooLong: "एक जांच अधिकतम 10 साल की होती है।",
    noChange: "नतीजे की यही स्थिति पहले से है।",
    noteRequired: "लिखें कि आपने क्या जांचा।",
    notConfiguredCountry:
      "इस कंपनी के देश के लिए जांच अभी सेट नहीं है।",
    notConfiguredCurrency:
      "इस कंपनी की मुद्रा के लिए जांच अभी सेट नहीं है।",
  },
};
