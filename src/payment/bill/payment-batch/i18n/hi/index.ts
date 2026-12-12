import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "bhugtan",
    bill: "bill",
    ap: "deya-khate",
    paymentBatch: "bhugtan-batch",
    sepa: "sepa",
  },
  disclaimer:
    "बैंक में मैन्युअल अपलोड के लिए भुगतान फ़ाइल बनाई गई है। निष्पादन की अनुमति देने से पहले अपने बैंक पोर्टल में IBAN और राशि की जांच करें।",
  enums: {
    batchStatus: {
      DRAFT: "ड्राफ्ट",
      PENDING_APPROVAL: "स्वीकृति लंबित",
      APPROVED: "स्वीकृत",
      EXPORTED: "निर्यातित",
      CANCELLED: "रद्द",
    },
    approvalAction: {
      approve: "बैच स्वीकृत करें",
      reject: "बैच अस्वीकार करें",
      cancel: "बैच रद्द करें",
    },
    exportFormat: {
      sepa_pain001: "SEPA pain.001.001.03 XML",
      csv: "CSV भुगतान सारांश",
      json: "JSON भुगतान सारांश",
    },
  },
  errors: {
    supplierIbanReviewRequired:
      "बिल {{billNumber}} के भुगतान का खाता बदल गया है। भुगतान जारी करने से पहले ऑडिट जाँच में सप्लायर का IBAN सत्यापित करें।",
    validation: {
      title: "मान्यता त्रुटि",
      description: "भुगतान बैच फ़ील्ड जांचें और पुनः प्रयास करें।",
    },
    unauthorized: {
      title: "साइन इन नहीं है",
      description: "भुगतान बैच प्रबंधित करने के लिए साइन इन करें।",
    },
    forbidden: {
      title: "पहुंच अस्वीकृत",
      description: "आपके पास इस भुगतान बैच क्रिया की अनुमति नहीं है।",
    },
    notFound: {
      title: "नहीं मिला",
      description: "भुगतान बैच या बिल नहीं मिला।",
    },
    conflict: {
      title: "विरोध",
      description: "भुगतान बैच की स्थिति इस क्रिया को रोकती है।",
    },
    server: {
      title: "सर्वर त्रुटि",
      description: "भुगतान बैच संसाधित नहीं हो सका। पुनः प्रयास करें।",
    },
    unknown: {
      title: "अज्ञात त्रुटि",
      description: "एक अप्रत्याशित त्रुटि हुई।",
    },
    network: {
      title: "नेटवर्क त्रुटि",
      description: "अपना कनेक्शन जांचें और पुनः प्रयास करें।",
    },
    unsavedChanges: {
      title: "असहेजे गए परिवर्तन",
      description: "आपके पास असहेजे गए परिवर्तन हैं।",
    },
    emptyItems: "भुगतान बैच तैयार करने के लिए कम से कम एक स्वीकृत बिल चुनें।",
    duplicateBillInRequest: "बिल {{billId}} इस बैच में एक से अधिक बार सूचीबद्ध है।",
    billNotFound: "बिल {{billId}} इस कंपनी में नहीं मिला।",
    billNotApproved:
      "बिल {{billNumber}} की स्थिति {{status}} है और भुगतान बैच में शामिल करने से पहले इसका स्वीकृत (APPROVED) होना आवश्यक है।",
    mixedCurrencies:
      "भुगतान बैच के सभी बिल एक ही मुद्रा में होने चाहिए ({{first}} और {{other}} मिले)।",
    billZeroOpenAmount: "बिल {{billNumber}} में भुगतान के लिए कोई शेष राशि नहीं है।",
    amountExceedsOpen:
      "बिल {{billNumber}} के लिए अनुरोधित राशि {{requested}} इसके शेष {{open}} से अधिक है।",
    billInActiveBatch:
      "बिल {{billNumber}} पहले से सक्रिय भुगतान बैच {{batchNumber}} में शामिल है।",
    missingDebtorIban: "देनदार IBAN दर्ज करें या पहले कंपनी का बैंक विवरण कॉन्फ़िगर करें।",
    invalidDebtorIban:
      "देनदार IBAN {{iban}} अमान्य है (ISO 13616 Mod-97 जांच विफल)।",
    invalidDebtorBic: "देनदार BIC {{bic}} अमान्य है।",
    missingCreditorIban: "बिल {{billNumber}} के लिए लेनदार IBAN प्रदान करें।",
    invalidCreditorIban:
      "बिल {{billNumber}} का लेनदार IBAN {{iban}} अमान्य है (ISO 13616 Mod-97 जांच विफल)।",
    invalidCreditorBic: "बिल {{billNumber}} का लेनदार BIC {{bic}} अमान्य है।",
    selfApprovalForbidden:
      "मेकर-चेकर उल्लंघन: जिस उपयोगकर्ता ने यह बैच तैयार किया है वह इसे स्वीकृत या अस्वीकार नहीं कर सकता। किसी अन्य कंपनी एडमिन को समीक्षा करनी होगी।",
    staleRevision:
      "यह भुगतान बैच किसी अन्य अनुरोध द्वारा संशोधित किया गया है (अपेक्षित संस्करण {{expected}}, वर्तमान संस्करण {{current}})। रीलोड करके पुनः प्रयास करें।",
    invalidStatusTransition:
      "बैच स्थिति {{status}} होने पर क्रिया {{action}} की अनुमति नहीं है।",
    billChangedSincePrep:
      "बिल {{billNumber}} अब पात्र नहीं है (स्थिति {{status}}, शेष {{open}}, बैच राशि {{amount}})।",
    exportRequiresApproved:
      "निर्यात से पहले भुगतान बैच स्वीकृत होना चाहिए (वर्तमान स्थिति: {{status}})।",
    sepaRequiresEur:
      "SEPA pain.001.001.03 निर्यात के लिए EUR मुद्रा आवश्यक है (बैच मुद्रा {{currency}} है)। इसके बजाय CSV या JSON निर्यात का उपयोग करें।",
    invalidExecutionDate: "मान्य निष्पादन तिथि दर्ज करें (YYYY-MM-DD)।",
  },
  list: {
    title: "भुगतान बैच",
    titleShort: "भुगतान बैच",
    description:
      "बैंक अपलोड से पहले आपूर्तिकर्ता सामूहिक भुगतान बैच तैयार, स्वीकृत और निर्यात करें।",
    success: {
      title: "भुगतान बैच लोड हुए",
      description: "भुगतान बैच सफलतापूर्वक प्राप्त किए गए।",
    },
    fields: {
      companyId: {
        label: "कंपनी",
        description: "कंपनी के अनुसार भुगतान बैच फ़िल्टर करें",
      },
      status: {
        label: "स्थिति",
        description: "स्वीकृति स्थिति के अनुसार फ़िल्टर करें",
        placeholder: "सभी स्थितियां",
      },
      currency: {
        label: "मुद्रा",
        description: "3-अक्षर ISO मुद्रा कोड द्वारा फ़िल्टर करें",
        placeholder: "EUR",
      },
      page: {
        label: "पृष्ठ",
        description: "पृष्ठ संख्या",
      },
      pageSize: {
        label: "पृष्ठ आकार",
        description: "प्रति पृष्ठ बैच की संख्या",
      },
    },
    response: {
      totalCount: "कुल बैच",
      batches: "भुगतान बैच",
      batchNumber: "बैच संख्या",
      status: "स्थिति",
      currency: "मुद्रा",
      controlSum: "नियंत्रण योग",
      itemCount: "आइटम",
      requestedExecutionDate: "निष्पादन तिथि",
      debtorIban: "देनदार IBAN",
      revision: "संस्करण",
      createdAt: "निर्मित",
    },
    widget: {
      allStatuses: "सभी",
      prepareBatch: "भुगतान बैच तैयार करें",
      emptyTitle: "अभी कोई भुगतान बैच नहीं",
      emptyMessage:
        "मेकर-चेकर स्वीकृति चलाने और बैंक फ़ाइल निर्यात करने के लिए स्वीकृत आपूर्तिकर्ता बिलों से भुगतान बैच तैयार करें।",
      itemsCount: "{{count}} बिल",
      executionDate: "निष्पादन {{date}}",
      pageInfo: "पृष्ठ {{page}} / {{total}}",
      previous: "पिछला",
      next: "अगला",
      allCompanies: "सभी कंपनियां",
    },
  },
  create: {
    title: "भुगतान बैच तैयार करें",
    titleShort: "बैच तैयार करें",
    description:
      "मेकर-चेकर स्वीकृति के लिए एकल-मुद्रा भुगतान बैच में स्वीकृत आपूर्तिकर्ता बिल समूहित करें।",
    success: {
      title: "भुगतान बैच तैयार",
      description:
        "समीक्षा के लिए बैच तैयार किया गया। AP बिल शेष और बहीखाता प्रविष्टियां अपरिवर्तित हैं।",
    },
    fields: {
      companyId: {
        label: "कंपनी",
        description: "चयनित बिलों का भुगतान करने वाली कंपनी",
      },
      requestedExecutionDate: {
        label: "अनुरोधित निष्पादन तिथि",
        description: "लक्षित बैंक निष्पादन तिथि (YYYY-MM-DD)",
        placeholder: "2026-12-10",
      },
      debtorName: {
        label: "देनदार का नाम",
        description: "खाताधारक का नाम (डिफ़ॉल्ट: कंपनी बैंक प्रोफ़ाइल)",
        placeholder: "Acme GmbH",
      },
      debtorIban: {
        label: "देनदार IBAN",
        description: "भुगतान करने वाला बैंक खाता IBAN (Mod-97 सत्यापित)",
        placeholder: "DE89370400440532013000",
      },
      debtorBic: {
        label: "देनदार BIC",
        description: "वैकल्पिक SWIFT/BIC कोड",
        placeholder: "COBADEFFXXX",
      },
      billIds: {
        label: "स्वीकृत बिल ID",
        description: "संग्रहीत बैंक विवरण का उपयोग करने वाले स्वीकृत बिल IDs",
      },
      items: {
        label: "भुगतान निर्देश",
        description: "लेनदार IBAN, वैकल्पिक BIC, राशि और संदर्भ सहित स्वीकृत बिल",
      },
      idempotencyKey: {
        label: "आइडेंपोटेंसी कुंजी",
        description: "सुरक्षित पुनः प्रयास के लिए वैकल्पिक अद्वितीय कुंजी",
        placeholder: "batch-2026-12-run-1",
      },
      saveAsDraft: {
        label: "ड्राफ्ट के रूप में सहेजें",
        description: "स्वीकृति के लिए भेजने के बजाय ड्राफ्ट स्थिति में सहेजें",
      },
      dryRun: {
        label: "पूर्वावलोकन परीक्षण",
        description: "बिना सहेजे सभी बिल और IBAN सत्यापित करें",
      },
    },
    response: {
      id: "बैच ID",
      batchNumber: "बैच संख्या",
      status: "स्थिति",
      currency: "मुद्रा",
      itemCount: "आइटम",
      controlSum: "नियंत्रण योग",
      revision: "संस्करण",
      dryRun: "पूर्वावलोकन",
      idempotentReplay: "मौजूदा बैच लौटाया गया",
    },
    widget: {
      back: "वापस",
      debtorSection: "देनदार खाता और समय-सारणी",
      billsSection: "स्वीकृत आपूर्तिकर्ता बिल चुनें",
      selectCompanyFirst: "स्वीकृत बिल लोड करने के लिए पहले कंपनी चुनें।",
      noApprovedBills: "इस कंपनी के लिए कोई स्वीकृत बिल नहीं मिला।",
      selectBill: "शामिल करें",
      creditorIban: "लेनदार IBAN",
      creditorBic: "लेनदार BIC (वैकल्पिक)",
      remittanceInfo: "भुगतान विवरण",
      amount: "भुगतान राशि",
      summaryTitle: "बैच सारांश",
      selectedCount: "चयनित बिल",
      controlSum: "नियंत्रण योग",
      currencyLabel: "बैच मुद्रा",
      submitButton: "स्वीकृति के लिए बैच तैयार करें",
      dryRunTitle: "पूर्वावलोकन सत्यापन सफल",
      dryRunMessage:
        "कुल {{total}} के {{count}} बिल सत्यापित हुए। कोई बैच सहेजा नहीं गया।",
      idempotentReplay: "इस आइडेंपोटेंसी कुंजी के लिए मौजूदा बैच लौटाया गया।",
      viewBatch: "भुगतान बैच खोलें",
      prepareAnother: "एक और बैच तैयार करें",
      billTotalLabel: "बिल कुल: {{amount}}",
      noGlMutationNotice:
        "भुगतान बैच तैयार करने से AP बिल शेष या बहीखाता प्रविष्टियां कभी नहीं बदलतीं।",
    },
  },
  get: {
    title: "भुगतान बैच विवरण",
    titleShort: "बैच विवरण",
    description: "भुगतान निर्देश, मेकर-चेकर स्वीकृति स्थिति और निर्यात इतिहास देखें।",
    success: {
      title: "भुगतान बैच लोड हुआ",
      description: "भुगतान बैच विवरण प्राप्त किया गया।",
    },
    fields: {
      batchId: {
        label: "भुगतान बैच",
        description: "भुगतान बैच पहचानकर्ता",
      },
    },
    response: {
      id: "बैच ID",
      batchNumber: "बैच संख्या",
      status: "स्थिति",
      currency: "मुद्रा",
      debtorName: "देनदार का नाम",
      debtorIban: "देनदार IBAN",
      debtorBic: "देनदार BIC",
      requestedExecutionDate: "निष्पादन तिथि",
      itemCount: "आइटम",
      controlSum: "नियंत्रण योग",
      revision: "संस्करण",
      exportSha256: "निर्यात SHA-256",
    },
    widget: {
      back: "वापस",
      submit: "बैच लोड करें",
      reviewAndApprove: "समीक्षा और स्वीकृति",
      exportFile: "भुगतान फ़ाइल निर्यात करें",
      selfApprovalNoticeTitle: "मेकर-चेकर पृथक्करण सक्रिय",
      selfApprovalNoticeBody:
        "आपने यह बैच तैयार किया है। निर्यात से पहले किसी अन्य कंपनी एडमिन या स्वामी को इसकी समीक्षा और स्वीकृति देनी होगी।",
      metricTotal: "नियंत्रण योग",
      metricItems: "निर्देश",
      metricExecutionDate: "निष्पादन तिथि",
      metricRevision: "संस्करण",
      detailsSection: "बैच विवरण और ऑडिट लॉग",
      company: "कंपनी",
      debtorName: "देनदार का नाम",
      debtorIban: "देनदार IBAN",
      debtorBic: "देनदार BIC",
      preparedBy: "तैयारकर्ता (मेकर)",
      approvedBy: "समीक्षक (चेकर)",
      approvedAt: "समीक्षा समय",
      approvalNote: "समीक्षा नोट",
      exportedBy: "निर्यातक",
      exportedAt: "निर्यात समय",
      exportSha256: "निर्यात SHA-256",
      itemsSection: "भुगतान निर्देश",
      supplier: "आपूर्तिकर्ता",
      billNumber: "बिल संख्या",
      creditorIban: "लेनदार IBAN",
      creditorBic: "लेनदार BIC",
      remittanceInfo: "भुगतान विवरण",
      endToEndId: "एंड-टू-एंड ID",
      amount: "राशि",
      openAtPrep: "तैयारी के समय शेष",
      notYetApproved: "चेकर स्वीकृति की प्रतीक्षा",
      notYetExported: "अभी निर्यात नहीं हुआ",
    },
  },
  approve: {
    title: "भुगतान बैच की समीक्षा करें",
    titleShort: "बैच स्वीकृत करें",
    description:
      "तैयार भुगतान बैच के लिए मेकर-चेकर स्वीकृति। तैयारकर्ता से भिन्न कंपनी एडमिन आवश्यक है।",
    success: {
      title: "भुगतान बैच अपडेट किया गया",
      description: "बैच स्वीकृति निर्णय दर्ज किया गया।",
    },
    fields: {
      batchId: {
        label: "भुगतान बैच",
        description: "भुगतान बैच पहचानकर्ता",
      },
      action: {
        label: "निर्णय",
        description: "इस भुगतान बैच को स्वीकृत, अस्वीकार या रद्द करें",
      },
      expectedRevision: {
        label: "अपेक्षित संस्करण",
        description: "संस्करण नियंत्रण संख्या",
      },
      note: {
        label: "समीक्षा नोट",
        description: "स्वीकृति या अस्वीकृति का वैकल्पिक ऑडिट नोट",
        placeholder: "आपूर्तिकर्ता IBAN और बिल राशि सत्यापित",
      },
    },
    response: {
      id: "बैच ID",
      batchNumber: "बैच संख्या",
      status: "स्थिति",
      revision: "संस्करण",
      approvedByUserId: "स्वीकृतकर्ता",
      approvedAt: "स्वीकृति समय",
      approvalNote: "समीक्षा नोट",
    },
    widget: {
      back: "वापस",
      submitApprove: "भुगतान बैच स्वीकृत करें",
      submitReject: "भुगतान बैच अस्वीकार करें",
      submitCancel: "भुगतान बैच रद्द करें",
      makerCheckerNotice:
        "स्वीकृति पुनः सत्यापित करती है कि प्रत्येक बिल अभी भी पर्याप्त शेष राशि के साथ स्वीकृत है और आपकी उपयोगकर्ता ID को चेकर के रूप में दर्ज करती है।",
      selfApprovalBlocked:
        "आपने यह बैच तैयार किया है। मेकर-चेकर नियम स्व-स्वीकृति को रोकते हैं; किसी अन्य कंपनी एडमिन से समीक्षा करने को कहें।",
      batchSummary: "{{batchNumber}} · {{count}} बिल · {{total}}",
      viewBatch: "बैच पर वापस जाएं",
      exportNow: "भुगतान फ़ाइल निर्यात करें",
    },
  },
  export: {
    title: "भुगतान फ़ाइल निर्यात करें",
    titleShort: "फ़ाइल निर्यात",
    description:
      "स्वीकृत बैच के लिए ISO 20022 SEPA pain.001.001.03 XML (EUR) या संरचित CSV/JSON भुगतान फ़ाइल बनाएं।",
    success: {
      title: "भुगतान फ़ाइल तैयार",
      description: "भुगतान निर्देश फ़ाइल बनाई गई और डाइजेस्ट दर्ज किया गया।",
    },
    fields: {
      batchId: {
        label: "भुगतान बैच",
        description: "स्वीकृत भुगतान बैच पहचानकर्ता",
      },
      format: {
        label: "निर्यात प्रारूप",
        description:
          "EUR बैच के लिए SEPA pain.001.001.03 XML, या किसी भी मुद्रा के लिए CSV/JSON सारांश",
      },
    },
    response: {
      batchId: "बैच ID",
      batchNumber: "बैच संख्या",
      status: "स्थिति",
      format: "प्रारूप",
      fileName: "फ़ाइल नाम",
      mimeType: "MIME प्रकार",
      currency: "मुद्रा",
      itemCount: "आइटम",
      controlSum: "नियंत्रण योग",
      sha256: "SHA-256 डाइजेस्ट",
      content: "फ़ाइल सामग्री",
      disclaimer: "बैंक अपलोड सूचना",
      exportedAt: "निर्यात समय",
    },
    widget: {
      back: "वापस",
      generateButton: "भुगतान फ़ाइल बनाएं",
      downloadButton: "{{fileName}} डाउनलोड करें",
      copyButton: "फ़ाइल सामग्री कॉपी करें",
      copiedButton: "कॉपी हो गया",
      copyFailedButton: "कॉपी विफल",
      previewButton: "तैयार फ़ाइल का पूर्वावलोकन",
      sha256Label: "SHA-256 डाइजेस्ट",
      fileNameLabel: "फ़ाइल नाम",
      formatLabel: "प्रारूप",
      disclaimerTitle: "मैन्युअल बैंक अपलोड आवश्यक",
      nonEurNotice:
        "गैर-EUR बैच संरचित CSV या JSON भुगतान सारांश के रूप में निर्यात होते हैं।",
      viewBatch: "बैच पर वापस जाएं",
    },
  },
};
