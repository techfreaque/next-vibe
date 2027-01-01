import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  remind: {
    names: "जिन्हें याद दिलाया",
    success: "याद",
    already: "आज याद दिलाया जा चुका है।",
    sent: "याद दिलाया गया: {{names}}",
    description:
      "रन मंज़ूर कर सकने वाले हर व्यक्ति को ऐप में सूचना मिलती है, दिन में ज़्यादा से ज़्यादा एक बार।",
    titleShort: "याद दिलाएँ",
    title: "मंज़ूरी की याद दिलाएँ",
  },
  tags: {
    payment: "bhugtan",
    bill: "सप्लायर बिल",
    ap: "deya-khate",
    paymentBatch: "bhugtan-batch",
    sepa: "sepa",
  },
  disclaimer:
    "फ़ाइल अपनी नेट बैंकिंग में अपलोड करें। कन्फ़र्म करने से पहले वहाँ IBAN और रकम जाँच लें।",
  enums: {
    batchStatus: {
      DRAFT: "ड्राफ्ट",
      PENDING_APPROVAL: "स्वीकृति लंबित",
      APPROVED: "स्वीकृत",
      EXPORTED: "निर्यातित",
      CANCELLED: "रद्द",
    },
    approvalAction: {
      approve: "मंज़ूर करें",
      reject: "नामंज़ूर करें",
      cancel: "पेमेंट रन रद्द करें",
    },
    exportFormat: {
      sepa_pain001: "ट्रांसफ़र के लिए बैंक फ़ाइल (SEPA XML)",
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
    nothingToPay: "{{date}} तक {{currency}} में कोई मंज़ूर बिल प्लान नहीं है।",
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
      "भुगतान किस खाते से होगा, यह दर्ज नहीं है। कंपनी में “पेमेंट सेटिंग्स” के तहत अपना IBAN सहेजें।",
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
      suppliers: "सप्लायर",
      totalCount: "कुल बैच",
      batches: "भुगतान बैच",
      batchNumber: "पेमेंट रन",
      status: "स्थिति",
      currency: "मुद्रा",
      controlSum: "कुल",
      itemCount: "बिल",
      requestedExecutionDate: "भुगतान की तारीख",
      debtorIban: "किस खाते से",
      revision: "संस्करण",
      createdAt: "निर्मित",
    },
    widget: {
      prepareBatch: "नया पेमेंट रन",
      emptyTitle: "अभी कोई पेमेंट रन नहीं",
      emptyMessage: "मंज़ूर किए गए बिल चुनें और अपने बैंक के लिए एक फ़ाइल पाएँ।",
      itemsCount: "बिल: {{count}}",
      executionDate: "भुगतान {{date}} को",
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
        description: "जिस खाते से पैसा जाएगा उसका IBAN",
        placeholder: "आपकी कंपनी की जानकारी से",
      },
      debtorBic: {
        label: "आपका BIC",
        description: "वैकल्पिक SWIFT/BIC कोड",
        placeholder: "आपकी कंपनी की जानकारी से",
      },
      selectedBillIds: {
        description:
          "सिर्फ़ ये बिल, पेमेंट की तारीख़ चाहे जो हो। खाली छोड़ें तो चुनी तारीख़ तक का सब कुछ।",
      },
      billIds: {
        label: "स्वीकृत बिल ID",
        description: "संग्रहीत बैंक विवरण का उपयोग करने वाले स्वीकृत बिल IDs",
      },
      paymentCurrency: {
        label: "मुद्रा",
        description: "हर मुद्रा का अलग पेमेंट रन। खाली छोड़ें तो कंपनी की मुद्रा।",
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
      skipped: "छोड़े गए",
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
      nextPayable:
        "आज कोई बिल नहीं चुकाना है। अगला बिल {{date}} के लिए तय है, इसलिए वही तारीख पहले से भरी है।",
      summary: "बिल: {{count}} · {{amount}}",
      accountsMissing:
        "इन बिलों का बैंक खाता अभी नहीं है। किसी एक पर निशान लगाएँ और IBAN लिखें।",
      payNext: "इसके बजाय अगला बिल {{date}} को चुकाएँ",
      plannedLater: "बाद के लिए तय: {{count}}",
      enterAccount:
        "{{supplier}} का कोई बैंक खाता सेव नहीं है। इस भुगतान के लिए IBAN यहाँ लिखें या सप्लायर में सेव करें।",
      bankDetails: "बैंक विवरण और भुगतान संदर्भ",
      moreOptions: "दूसरे खाते से भुगतान, ड्राफ़्ट या सिर्फ़ जाँच",
      noOpenBills: "सप्लायर का कोई बिल बकाया नहीं है।",
      back: "वापस",
      billsSection: "आप कौन से बिल चुकाना चाहते हैं?",
      selectCompanyFirst: "मंज़ूर बिल देखने के लिए कंपनी चुनें।",
      noDueDate: "भुगतान की अंतिम तारीख दर्ज नहीं है",
      assignedRun: "भुगतान समूह {{batchNumber}} में पहले से शामिल है",
      creditorIban: "सप्लायर का IBAN",
      creditorBic: "सप्लायर का BIC",
      remittanceInfo: "भुगतान संदर्भ",
      submitButton: "पेमेंट रन बनाएँ",
      dryRunTitle: "सब ठीक है",
      dryRunMessage:
        "बिल: {{count}}, कुल {{total}}। अभी कुछ सहेजा नहीं गया। नीचे से पेमेंट रन बनाएँ।",
      idempotentReplay: "इस आइडेंपोटेंसी कुंजी के लिए मौजूदा बैच लौटाया गया।",
      viewBatch: "पेमेंट रन खोलें",
      savedAccount: "सप्लायर के साथ सहेजा हुआ",
      missingAccount: "नहीं है, यहाँ लिखें",
    },
  },
  get: {
    title: "पेमेंट रन",
    titleShort: "पेमेंट रन",
    description: "कौन से बिल साथ चुकाए जाते हैं, किस खाते से, और किसने मंज़ूरी दी।",
    success: {
      title: "पेमेंट रन लोड हुआ",
      description: "पेमेंट रन लोड हुआ",
    },
    fields: {
      batchId: {
        label: "पेमेंट रन",
        description: "जिस पेमेंट रन की बात है।",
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
      giveAccess: "एक्सेस दें",
      soleApproverBody:
        "कंपनी में आपके अलावा कोई मालिक या एडमिन नहीं है। अगर भुगतान कोई दूसरा भी जाँचे, तो किसी सहकर्मी को एक्सेस दें।",
      soleApproverTitle: "यह रन आप खुद मंज़ूर करेंगे",
      approvers: "मंज़ूरी दे सकते हैं: {{names}}।",
      currentOpenAmount: "अभी बकाया",
      balanceComparison: "तैयारी के समय बकाया: {{before}} · अभी बकाया: {{now}}",
      balanceWarning: "यह रन ज़्यादा भुगतान कर रहा है",
      balanceDifference:
        "{{bills}}: रन में {{saved}} हैं, जबकि बकाया सिर्फ़ {{open}} है। यानी {{difference}} ज़्यादा। यह रन रद्द करें और बकाया राशि के साथ नया बनाएँ।",
      createAgain: "बकाया राशि के साथ फिर बनाएँ",
      exportFormatHint: "फ़ाइल फ़ॉर्मैट: {{format}}।",
      sepaExportExplanation:
        "कई ट्रांसफ़र एक साथ दर्ज करने के लिए इस फ़ाइल को ऑनलाइन बैंकिंग में आयात करें।",
      exportAfterApproval: "मंज़ूरी के बाद फ़ाइल बनाई जा सकती है।",
      back: "वापस",
      submit: "दिखाएँ",
      reviewAndApprove: "जाँचें और मंज़ूर करें",
      exportFile: "बैंक फ़ाइल लें",
      selfApprovalNoticeTitle: "मंज़ूरी किसी और को देनी होगी",
      selfApprovalNoticeBody:
        "यह रन आपने बनाया है। कोई और इसे जाँचेगा, फिर आपको बैंक की फ़ाइल मिलेगी।",
      metricTotal: "कुल",
      metricExecutionDate: "भुगतान की तारीख़",
      metricRevision: "वर्शन",
      detailsSection: "भुगतान",
      debtorName: "खाताधारक",
      debtorIban: "भुगतान के लिए खाता",
      debtorBic: "BIC",
      preparedBy: "किसने बनाया",
      approvedBy: "किसने मंज़ूर किया",
      approvalNote: "नोट",
      exportedBy: "बैंक फ़ाइल किसने बनाई",
      exportSha256: "फ़ाइल का चेकसम",
      itemsSection: "इस रन के बिल",
      supplier: "आपूर्तिकर्ता",
      billNumber: "बिल",
      creditorIban: "सप्लायर का खाता",
      creditorBic: "लेनदार BIC",
      remittanceInfo: "संदर्भ",
      endToEndId: "एंड-टू-एंड ID",
      amount: "राशि",
      openAtPrep: "तैयारी के समय शेष",
    },
  },
  approve: {
    title: "पेमेंट रन मंज़ूर या नामंज़ूर करें",
    titleShort: "मंज़ूरी",
    description: "रन बनाने वाले के अलावा किसी और को इसे मंज़ूर करना होगा।",
    success: {
      title: "फ़ैसला सेव हुआ",
      description: "फ़ैसला सेव हुआ",
    },
    fields: {
      batchId: {
        label: "पेमेंट रन",
        description: "जिस पेमेंट रन की बात है।",
      },
      action: {
        label: "निर्णय",
        description: "नामंज़ूर या रद्द करने पर बिल दूसरे रन के लिए खाली हो जाते हैं।",
      },
      expectedRevision: {
        label: "संस्करण",
        description:
          "वह वर्शन जो आपने देखा। अगर रन बाद में बदला है, तो कुछ मंज़ूर नहीं होगा।",
      },
      note: {
        label: "नोट",
        description: "वैकल्पिक। पेमेंट रन के साथ सेव रहता है।",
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
      selfApprovalAllowed:
        "कंपनी में और कोई मंज़ूरी नहीं दे सकता, इसलिए अपना रन आप ही मंज़ूर करें। रकम और खाते एक बार फिर जाँच लें।",
      cancelledBody: "कोई भुगतान नहीं हुआ। बिल नए रन के लिए खाली हैं।",
      cancelled: "{{batchNumber}} रद्द हो गया",
      cancelReasonExample: "रकम अब सही नहीं है",
      cancelReason: "रद्द करने की वजह",
      cancelFreesBody:
        "कोई भुगतान नहीं होगा। इसके बाद आप इन बिलों को नए रन में डाल सकते हैं।",
      cancelFrees: "ये बिल फिर से खाली हो जाएँगे",
      keepRun: "रन रहने दें",
      back: "वापस",
      submitApprove: "मंज़ूर करें",
      submitReject: "नामंज़ूर करें",
      submitCancel: "पेमेंट रन रद्द करें",
      makerCheckerNotice:
        "मंज़ूरी से पहले फिर जाँचा जाता है कि हर बिल बकाया और मंज़ूर है।",
      whoCanApprove: "कौन मंज़ूरी दे सकता है?",
      selfApprovalBlocked:
        "यह रन आपने बनाया है, इसलिए कंपनी के किसी और व्यक्ति को मंज़ूरी देनी होगी।",
      batchSummary: "{{batchNumber}} · बिल: {{count}} · {{total}}",
      viewBatch: "पेमेंट रन पर वापस",
      exportNow: "बैंक फ़ाइल लें",
    },
  },
  export: {
    title: "बैंक फ़ाइल लें",
    titleShort: "बैंक फ़ाइल लें",
    description: "वह फ़ाइल पाएँ जिसे आप ऑनलाइन बैंकिंग में अपलोड करते हैं।",
    success: {
      title: "फ़ाइल तैयार है",
      description:
        "फ़ाइल अपनी नेट बैंकिंग में अपलोड करें। कन्फ़र्म करने से पहले वहाँ IBAN और रकम जाँच लें।",
    },
    fields: {
      batchId: {
        label: "पेमेंट रन",
        description: "जिस पेमेंट रन की बात है।",
      },
      format: {
        label: "फ़ाइल का प्रकार",
        description:
          "यूरो भुगतान के लिए बैंक SEPA XML लेते हैं। CSV और JSON हर करेंसी में चलते हैं।",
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
      itemCount: "बिल",
      controlSum: "कुल",
      sha256: "SHA-256 डाइजेस्ट",
      content: "फ़ाइल सामग्री",
      disclaimer: "बैंक अपलोड सूचना",
      exportedAt: "निर्यात समय",
    },
    widget: {
      back: "वापस",
      generateButton: "फ़ाइल बनाएँ",
      downloadButton: "{{fileName}} डाउनलोड करें",
      copyButton: "फ़ाइल सामग्री कॉपी करें",
      copiedButton: "कॉपी हो गया",
      copyFailedButton: "कॉपी विफल",
      previewButton: "फ़ाइल का कंटेंट दिखाएँ",
      sha256Label: "फ़ाइल का चेकसम",
      fileNameLabel: "फ़ाइल नाम",
      formatLabel: "प्रारूप",
      disclaimerTitle: "अभी कुछ भुगतान नहीं हुआ",
      nonEurNotice: "SEPA XML सिर्फ़ यूरो वाले रन में चलता है।",
      viewBatch: "पेमेंट रन पर वापस",
    },
  },
};
