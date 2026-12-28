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
    emptyItems: "कम से कम एक बिल चुनें।",
    duplicateBillInRequest: "बिल {{billId}} इस बैच में एक से अधिक बार सूचीबद्ध है।",
    billNotFound: "बिल {{billId}} इस कंपनी में नहीं मिला।",
    billNotApproved:
      "बिल {{billNumber}} की स्थिति {{status}} है और भुगतान बैच में शामिल करने से पहले इसका स्वीकृत (APPROVED) होना आवश्यक है।",
    mixedCurrencies: "{{first}} और {{other}} के बिल अलग-अलग रन में चुकाएँ।",
    billZeroOpenAmount: "बिल {{billNumber}} पहले ही पूरा चुकाया जा चुका है।",
    amountExceedsOpen:
      "बिल {{billNumber}} के लिए अनुरोधित राशि {{requested}} इसके शेष {{open}} से अधिक है।",
    billInActiveBatch: "बिल {{billNumber}} पहले से पेमेंट रन {{batchNumber}} में है।",
    missingDebtorIban:
      "हमें नहीं पता कि किस खाते से भुगतान करना है। अपना IBAN यहाँ भरें या भुगतान सेटिंग में एक बार सहेज लें।",
    invalidDebtorIban: "आपका IBAN {{iban}} सही नहीं है। कृपया टाइपिंग की गलती जाँचें।",
    invalidDebtorBic: "देनदार BIC {{bic}} अमान्य है।",
    missingCreditorIban: "बिल {{billNumber}} के लिए सप्लायर का IBAN भरें।",
    invalidCreditorIban:
      "बिल {{billNumber}} में सप्लायर का IBAN {{iban}} सही नहीं है। कृपया जाँचें।",
    invalidCreditorBic: "बिल {{billNumber}} का लेनदार BIC {{bic}} अमान्य है।",
    selfApprovalForbidden:
      "यह रन आपने बनाया है, इसलिए कंपनी के किसी और व्यक्ति को मंज़ूरी देनी होगी।",
    staleRevision:
      "इस बीच किसी ने रन बदल दिया (संस्करण {{expected}}, अब {{current}})। पेज फिर से लोड करें।",
    invalidStatusTransition:
      "बैच स्थिति {{status}} होने पर क्रिया {{action}} की अनुमति नहीं है।",
    billChangedSincePrep:
      "बिल {{billNumber}} अब पात्र नहीं है (स्थिति {{status}}, शेष {{open}}, बैच राशि {{amount}})।",
    exportRequiresApproved:
      "निर्यात से पहले भुगतान बैच स्वीकृत होना चाहिए (वर्तमान स्थिति: {{status}})।",
    sepaRequiresEur:
      "बैंक फ़ाइल (SEPA) सिर्फ़ यूरो के लिए है। {{currency}} के लिए CSV या JSON चुनें।",
    invalidExecutionDate: "वह दिन चुनें जब बैंक को पैसा भेजना है।",
  },
  list: {
    title: "पेमेंट रन",
    titleShort: "पेमेंट रन",
    description:
      "कई सप्लायर बिल एक ही बैंक फ़ाइल से चुकाएँ। पहले कोई दूसरा व्यक्ति मंज़ूरी देता है।",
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
        placeholder: "सभी मुद्राएँ",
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
      prepareBatch: "नया पेमेंट रन",
      emptyTitle: "अभी कोई पेमेंट रन नहीं",
      emptyMessage: "मंज़ूर किए गए बिल चुनें और अपने बैंक के लिए एक फ़ाइल पाएँ।",
      itemsCount: "{{count}} बिल",
      executionDate: "भुगतान {{date}} को",
      pageInfo: "पृष्ठ {{page}} / {{total}}",
      previous: "पिछला",
      next: "अगला",
      allCompanies: "सभी कंपनियां",
    },
  },
  create: {
    title: "नया पेमेंट रन",
    titleShort: "नया पेमेंट रन",
    description:
      "वे बिल चुनें जिन्हें साथ में चुकाना है। बैंक फ़ाइल मिलने से पहले कोई दूसरा व्यक्ति मंज़ूरी देता है।",
    success: {
      title: "पेमेंट रन सहेजा गया",
      description: "अभी कुछ चुकाया नहीं गया है। अब कोई दूसरा व्यक्ति इसे मंज़ूर करेगा।",
    },
    fields: {
      companyId: {
        label: "कंपनी",
        description: "चयनित बिलों का भुगतान करने वाली कंपनी",
      },
      requestedExecutionDate: {
        label: "भुगतान की तारीख",
        description: "जिस दिन बैंक को पैसा भेजना है।",
        placeholder: "2026-12-10",
      },
      debtorName: {
        label: "खाताधारक",
        description: "खाताधारक का नाम (डिफ़ॉल्ट: कंपनी बैंक प्रोफ़ाइल)",
        placeholder: "आपकी कंपनी की जानकारी से",
      },
      debtorIban: {
        label: "आपका IBAN",
        description: "भुगतान करने वाला बैंक खाता IBAN (Mod-97 सत्यापित)",
        placeholder: "आपकी कंपनी की जानकारी से",
      },
      debtorBic: {
        label: "आपका BIC",
        description: "वैकल्पिक SWIFT/BIC कोड",
        placeholder: "आपकी कंपनी की जानकारी से",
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
        label: "ड्राफ़्ट के रूप में सहेजें",
        description: "फ़िलहाल अपने पास रखें, मंज़ूरी माँगे बिना।",
      },
      dryRun: {
        label: "सिर्फ़ जाँचें, सहेजें नहीं",
        description: "बताता है कि सभी बिल और खाता नंबर सही हैं या नहीं।",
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
      debtorSection: "किसी दूसरे खाते से भुगतान करें",
      billsSection: "आप कौन से बिल चुकाना चाहते हैं?",
      selectCompanyFirst: "मंज़ूर बिल देखने के लिए कंपनी चुनें।",
      noApprovedBills: "चुकाने के लिए कोई मंज़ूर बिल नहीं। पहले कोई सप्लायर बिल मंज़ूर करें।",
      selectBill: "शामिल करें",
      creditorIban: "सप्लायर का IBAN",
      creditorBic: "सप्लायर का BIC",
      remittanceInfo: "भुगतान संदर्भ",
      amount: "भुगतान राशि",
      summaryTitle: "कुल",
      selectedCount: "बिल",
      controlSum: "चुकाना है",
      currencyLabel: "बैच मुद्रा",
      submitButton: "पेमेंट रन बनाएँ",
      dryRunTitle: "सब ठीक है",
      dryRunMessage:
        "बिल: {{count}}, कुल {{total}}। अभी कुछ सहेजा नहीं गया। नीचे से पेमेंट रन बनाएँ।",
      idempotentReplay: "इस आइडेंपोटेंसी कुंजी के लिए मौजूदा बैच लौटाया गया।",
      viewBatch: "पेमेंट रन खोलें",
      prepareAnother: "एक और बैच तैयार करें",
      billTotalLabel: "बिल कुल: {{amount}}",
      noGlMutationNotice:
        "भुगतान बैच तैयार करने से AP बिल शेष या बहीखाता प्रविष्टियां कभी नहीं बदलतीं।",
      savedAccount: "सप्लायर के साथ सहेजा हुआ",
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
    title: "पेमेंट रन मंज़ूर या नामंज़ूर करें",
    titleShort: "मंज़ूरी",
    description: "रन बनाने वाले के अलावा किसी और को इसे मंज़ूर करना होगा।",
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
        label: "संस्करण",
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
      submitApprove: "मंज़ूर करें",
      submitReject: "नामंज़ूर करें",
      submitCancel: "पेमेंट रन रद्द करें",
      makerCheckerNotice:
        "मंज़ूरी से पहले फिर जाँचा जाता है कि हर बिल बकाया और मंज़ूर है।",
      selfApprovalBlocked:
        "यह रन आपने बनाया है, इसलिए कंपनी के किसी और व्यक्ति को मंज़ूरी देनी होगी।",
      batchSummary: "{{batchNumber}} · {{count}} बिल · {{total}}",
      viewBatch: "बैच पर वापस जाएं",
      exportNow: "भुगतान फ़ाइल निर्यात करें",
    },
  },
  export: {
    title: "भुगतान फ़ाइल निर्यात करें",
    titleShort: "फ़ाइल निर्यात",
    description: "वह फ़ाइल पाएँ जिसे आप ऑनलाइन बैंकिंग में अपलोड करते हैं।",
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
