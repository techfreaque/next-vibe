import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  remind: {
    names: "जिन्हें याद दिलाया",
    success: "याद",
    already: "आज याद दिलाया जा चुका है।",
    sent: "याद दिलाया गया: {{names}}",
    description:
      "रन मंज़ूर कर सकने वाले हर व्यक्ति को ऐप में सूचना मिलती है, दिन में ज़्यादा से ज़्यादा एक बार।",
    titleShort: "ऐप में याद दिलाएँ",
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
      EXPORTED: "बैंक फ़ाइल बन गई",
      CANCELLED: "रद्द",
      PAID: "भुगतान हो गया",
    },
    approvalAction: {
      approve: "मंज़ूर करें",
      reject: "वापस भेजें",
      cancel: "पेमेंट रन रद्द करें",
      submit: "मंज़ूरी के लिए भेजें",
      update: "रन अपडेट करें",
      paid: "भुगतान दर्ज करें",
    },
    exportFormat: {
      sepa_pain001: "ट्रांसफ़र के लिए बैंक फ़ाइल (SEPA XML)",
      csv: "CSV भुगतान सारांश",
      json: "JSON भुगतान सारांश",
    },
  },
  errors: {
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
    mixedCurrencies: "{{first}} और {{other}} के बिल अलग-अलग रन में चुकाएँ।",
    missingDebtorIban:
      "भुगतान किस खाते से होगा, यह दर्ज नहीं है। कंपनी में “पेमेंट सेटिंग्स” के तहत अपना IBAN सहेजें।",
    invalidDebtorIban: "आपका IBAN {{iban}} सही नहीं है। कृपया टाइपिंग की गलती जाँचें।",
    invalidDebtorBic: "देनदार BIC {{bic}} अमान्य है।",
    invalidCreditorIban:
      "बिल {{billNumber}} में सप्लायर का IBAN {{iban}} सही नहीं है। कृपया जाँचें।",
    invalidCreditorBic: "बिल {{billNumber}} का लेनदार BIC {{bic}} अमान्य है।",
    selfApprovalForbidden:
      "यह रन आपने बनाया है, इसलिए कंपनी के किसी और व्यक्ति को मंज़ूरी देनी होगी।",
    staleRevision: "इस बीच किसी ने यह रन बदल दिया। पेज दोबारा लोड करके फिर से देखें।",
    invalidStatusTransition: "इस स्थिति में यह नहीं हो सकता: {{status}}.",
    exportRequiresApproved:
      "बैंक फ़ाइल मंज़ूरी के बाद मिलती है। अभी स्थिति: {{status}}.",
    sepaRequiresEur:
      "बैंक फ़ाइल (SEPA) सिर्फ़ यूरो के लिए है। {{currency}} के लिए CSV या JSON चुनें।",
    invalidExecutionDate: "वह दिन चुनें जब बैंक को पैसा भेजना है।",
    solveFirst: "पहले इसे ठीक करें। {{bills}}",
    nothingLeft: "इनमें से किसी बिल का भुगतान अब नहीं हो सकता। रन रद्द करें।",
    paidInFuture: "यह दिन अभी आया नहीं है। वह दिन चुनें जब बैंक ने भुगतान किया।",
    notBooked:
      "{{bill}} का भुगतान दर्ज नहीं हो सका: {{reason}} इससे पहले के बिल दर्ज हैं। आगे बढ़ने के लिए फिर दबाएं।",
  },
  list: {
    title: "पेमेंट रन",
    titleShort: "पेमेंट रन",
    description:
      "एक बैंक फ़ाइल से कई सप्लायर बिल चुकाएँ। पहले दूसरा व्यक्ति मंज़ूरी देता है। अकेले काम करते हैं तो मंज़ूरी आप ही देते हैं।",
    success: {
      title: "भुगतान बैच लोड हुए",
      description: "भुगतान बैच सफलतापूर्वक प्राप्त किए गए।",
    },
    fields: {
      billIds: {
        label: "बिल",
        description: "सिर्फ़ वे रन जो इनमें से कोई बिल चुकाने वाले हैं",
      },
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
    search: {
      label: "खोजें",
      placeholder: "सप्लायर, बिल या रन नंबर",
      description: "सप्लायर, बिल नंबर या रन नंबर से रन खोजता है।",
    },
  },
  create: {
    title: "नया पेमेंट रन",
    titleShort: "नया पेमेंट रन",
    description:
      "वे बिल चुनें जिन्हें साथ चुकाना है। रन को दूसरा व्यक्ति मंज़ूर करता है। अकेले काम करते हैं तो मंज़ूरी आप ही देते हैं। फिर बैंक फ़ाइल डाउनलोड करें।",
    success: {
      title: "पेमेंट रन सहेजा गया",
      description: "अभी कोई भुगतान नहीं हुआ है। रन में अगला कदम दिखेगा।",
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
      batchId: {
        label: "यह रन बदलें",
        description:
          "नया रन बनाने के बजाय मौजूदा रन बदलता है। मंज़ूर रन को फिर से मंज़ूरी चाहिए होगी।",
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
      alsoPayable: "ये भी चुका सकते हैं: {{count}}",
      moreOptions: "दूसरे खाते से भुगतान करें",
      noOpenBills: "सप्लायर का कोई बिल बकाया नहीं है।",
      back: "वापस",
      billsSection: "आप कौन से बिल चुकाना चाहते हैं?",
      selectCompanyFirst: "मंज़ूर बिल देखने के लिए कंपनी चुनें।",
      noDueDate: "भुगतान की अंतिम तारीख दर्ज नहीं है",
      remittanceInfo: "भुगतान संदर्भ",
      submitButton: "मंज़ूरी के लिए भेजें",
      dryRunTitle: "सब ठीक है। अभी कुछ सहेजा नहीं गया है।",
      dryRunMessage: "बिल: {{count}}, कुल {{total}}.",
      idempotentReplay: "इस आइडेंपोटेंसी कुंजी के लिए मौजूदा बैच लौटाया गया।",
      viewBatch: "पेमेंट रन खोलें",
      saveDraft: "ड्राफ़्ट सहेजें",
      checkOnly: "सिर्फ़ जांचें",
      editTitle: "पेमेंट रन बदलें",
      solveFirst: "पहले ठीक करें: {{count}}",
      solveFirstHint: "यह ठीक होते ही ये बिल रन में आ सकते हैं।",
      inRun: "पहले से किसी रन में: {{count}}",
      purpose: "रेफ़रेंस बदलें",
      tickedInRun: "पहले से दूसरे पेमेंट रन में, इसलिए इसमें नहीं: {{count}}",
      tickedUnknown:
        "चुने गए बिल जो यहाँ नहीं चुकाए जा सकते: {{count}}। वे चुकाए जा चुके हैं, अभी मंज़ूर नहीं हैं या किसी और कंपनी के हैं।",
      tickedNone: "आपके चुने बिलों में से इस रन के लिए कोई नहीं बचा।",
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
      discount: "छूट",
      discountUntil: "छूट की आखिरी तारीख",
      discountNote: "{{amount}} की छूट घटाई गई, {{date}} तक मान्य",
      balanceComparison: "तैयारी के समय बकाया: {{before}} · अभी बकाया: {{now}}",
      createAgain: "बकाया राशि के साथ फिर बनाएँ",
      exportFormatHint: "फ़ाइल फ़ॉर्मैट: {{format}}।",
      back: "वापस",
      submit: "दिखाएँ",
      reviewAndApprove: "जाँचें और मंज़ूर करें",
      exportFile: "बैंक फ़ाइल लें",
      selfApprovalNoticeTitle: "मंज़ूरी किसी और को देनी होगी",
      selfApprovalNoticeBody:
        "यह रन आपने बनाया है। कोई और इसे जाँचेगा, फिर आपको बैंक की फ़ाइल मिलेगी।",
      metricTotal: "कुल",
      metricExecutionDate: "भुगतान की तारीख़",
      detailsSection: "भुगतान",
      debtorName: "खाताधारक",
      debtorIban: "भुगतान के लिए खाता",
      debtorBic: "BIC",
      preparedBy: "किसने बनाया",
      approvedBy: "किसने मंज़ूर किया",
      approvalNote: "नोट",
      exportedBy: "बैंक फ़ाइल किसने बनाई",
      itemsSection: "इस रन के बिल",
      supplier: "आपूर्तिकर्ता",
      billNumber: "बिल",
      creditorIban: "सप्लायर का खाता",
      creditorBic: "लेनदार BIC",
      remittanceInfo: "संदर्भ",
      endToEndId: "एंड-टू-एंड ID",
      amount: "राशि",
      openAtPrep: "तैयारी के समय शेष",
      edit: "बदलें",
      cancel: "रन रद्द करें",
      problemsTitle: "पहले इसे ठीक करें",
      problemsBody: "जब तक यहां सब सही नहीं है, इस रन से पैसा नहीं जाएगा।",
      updateHint:
        "अपडेट करने पर आज के बैंक खाते और बकाया रकम ली जाती है। चुकाए गए बिल रन से हट जाते हैं।",
      draftTitle: "यह ड्राफ़्ट है",
      draftBody: "अभी किसी से मंज़ूरी नहीं मांगी गई है।",
      returnedTitle: "{{name}} ने रन वापस भेजा",
      returnedBody: "ज़रूरी बदलाव करें और फिर से भेजें।",
      approveTitle: "यह रन आपकी मंज़ूरी का इंतज़ार कर रहा है",
      approveBody: "रकम और बैंक खाते बिलों से मिलाएं।",
      waitingTitle: "मंज़ूरी का इंतज़ार",
      approvedTitle: "मंज़ूर। अब बैंक के लिए फ़ाइल लें",
      approvedBody: "इसे ऑनलाइन बैंकिंग में अपलोड करें। वहां पुष्टि करने पर ही पैसा जाएगा।",
      exportedTitle: "फ़ाइल अपने बैंक में अपलोड करें",
      exportedBody:
        "बैंक के भुगतान के बाद यहां रन का भुगतान दर्ज करें। अगर आप बैंक लाइनें मिलाते हैं, तो यह अपने आप हो जाता है।",
      paidTitle: "इस रन के सभी बिल चुकाए जा चुके हैं",
      cancelledTitle: "यह रन रद्द है",
      cancelledBody: "इसके बिल नए रन के लिए उपलब्ध हैं।",
      fileAgain: "फ़ाइल फिर से लें",
      returnedBy: "वापस भेजा",
      paidOn: "भुगतान की तारीख",
      paidTitleOn: "{{date}} तक इस रन के सभी बिल चुका दिए गए",
      draftSoleBody:
        "यहाँ सिर्फ़ आप मंज़ूरी दे सकते हैं, इसलिए दोनों कदम आप ही उठाते हैं: मंज़ूरी के लिए भेजें, फिर जाँचकर मंज़ूर करें।",
      cancelledSettled:
        "इसके सभी बिल किसी और तरीके से चुक गए। अब कुछ चुकाना बाकी नहीं है।",
    },
  },
  approve: {
    title: "जांचें और मंज़ूर करें",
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
        description:
          "वापस भेजने पर रन फिर ड्राफ़्ट बनता है। रद्द करने पर बिल मुक्त हो जाते हैं।",
      },
      expectedRevision: {
        label: "संस्करण",
        description:
          "वह वर्शन जो आपने देखा। अगर रन बाद में बदला है, तो कुछ मंज़ूर नहीं होगा।",
      },
      note: {
        label: "नोट",
        description: "वैकल्पिक। पेमेंट रन के साथ सेव रहता है।",
        placeholder: "आपने क्या जांचा या क्या बदलना है",
      },
      paidOn: {
        label: "भुगतान की तारीख",
        description: "जिस दिन बैंक ने पैसा भेजा।",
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
      submitReject: "वापस भेजें",
      submitCancel: "पेमेंट रन रद्द करें",
      makerCheckerNotice:
        "मंज़ूरी से पहले फिर जाँचा जाता है कि हर बिल बकाया और मंज़ूर है।",
      whoCanApprove: "कौन मंज़ूरी दे सकता है?",
      selfApprovalBlocked:
        "यह रन आपने बनाया है, इसलिए कंपनी के किसी और व्यक्ति को मंज़ूरी देनी होगी।",
      batchSummary: "{{batchNumber}} · बिल: {{count}} · {{total}}",
      viewBatch: "पेमेंट रन पर वापस",
      exportNow: "बैंक फ़ाइल लें",
      paidBody: "इस रन का हर बिल आपके बैंक खाते से चुकाया हुआ दर्ज होगा।",
      cancelExported:
        "तभी रद्द करें जब फ़ाइल कभी अपलोड न की हो। बैंक के पास फ़ाइल है तो पैसा फिर भी जाएगा।",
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
  payDay: {
    over: "{{day}} बीत चुका है। बैंक सबसे पहले आज भुगतान करेगा।",
    moved: "{{day}} बीत चुका है, इसलिए यहाँ अब आज की तारीख है।",
    short: "दिन बीत चुका है",
  },
  fileAgain: {
    title: "यह फ़ाइल पहले बन चुकी है",
    body: "अगर बैंक के पास यह फ़ाइल पहले से है, तो इसे दोबारा अपलोड न करें। नहीं तो बैंक दो बार भुगतान करेगा।",
  },
  inRun: {
    open: "यह बिल पेमेंट रन {{batchNumber}} में है। इसे किसी और तरीके से चुकाना हो, तो पहले इसे उस रन से निकालें।",
    atBank:
      "इस बिल वाली पेमेंट रन {{batchNumber}} की बैंक फ़ाइल बन चुकी है। उस रन को भुगतान किया हुआ दर्ज करें। अगर फ़ाइल बैंक में कभी अपलोड नहीं हुई, तो पहले रन रद्द करें।",
    label: "पेमेंट रन {{batchNumber}} में",
    lowers:
      "यह बिल पेमेंट रन {{batchNumber}} में है। बुक होने के बाद रन सिर्फ़ बाकी रकम चुकाएगा। कुछ बाकी न रहे तो बिल रन से निकल जाएगा।",
    approveAgain: "रन पहले से मंज़ूर है। रकम बदलने से किसी को इसे दोबारा मंज़ूर करना होगा।",
    creditAtBank:
      "पेमेंट रन {{batchNumber}} की बैंक फ़ाइल इस बिल की पूरी रकम चुका रही है। क्रेडिट नोट से यह नहीं बदलेगा: वह इसी सप्लायर के दूसरे बिल या रिफ़ंड के लिए बचा रहेगा।",
    bank: "यह बिल पेमेंट रन {{batchNumber}} में भी है, जो अभी किसी बैंक के पास नहीं गया। स्टेटमेंट के मुताबिक यह पैसा जा चुका है। सेव करने पर रन सिर्फ़ बाकी रकम चुकाएगा। कुछ बाकी न रहे तो बिल रन से निकल जाएगा।",
    bankPaid:
      "पेमेंट रन {{batchNumber}} यह बिल चुका रहा है और उसकी बैंक फ़ाइल बन चुकी है। यह लाइन वही भुगतान है।",
    add: "पेमेंट रन में डालें",
  },
  problems: {
    otherRun: "पहले से पेमेंट रन {{batchNumber}} में है।",
    paid: "भुगतान पहले ही हो चुका है।",
    alreadyPaid: "रसीद के अनुसार भुगतान हो चुका है।",
    held: "रोका हुआ है।",
    notApproved: "बिल अभी मंज़ूर नहीं है।",
    noAccount: "बैंक खाता नहीं है।",
    invalidAccount: "IBAN सही नहीं है।",
    ownAccount: "यह आपका अपना बैंक खाता है।",
    sharedAccount: "{{names}} का भी यही बैंक खाता है।",
    newAccount: "सप्लायर का बैंक खाता अब अलग है।",
    unsavedAccount: "यह बैंक खाता आपूर्तिकर्ता के साथ सेव नहीं है।",
    unreviewedAccount: "बैंक खाता बदला है और किसी ने जांचा नहीं है।",
    discountOver:
      "{{discount}} की छूट {{until}} को खत्म हो गई। पूरी रकम चुकाने के लिए बैच को अपडेट करें।",
    tooMuch: "{{tooMuch}} ज़्यादा भुगतान। बाकी: {{open}}.",
    bankClosed: "{{day}} को बैंक बंद रहते हैं। पैसा {{payBy}} को जाएगा।",
    late: "आखिरी तारीख {{due}} है, पर यह रन {{day}} को भुगतान करेगा।",
    overdue: "आखिरी तारीख {{due}} थी। पैसा सबसे पहले {{day}} को जाएगा।",
    discountMissed:
      "{{discount}} की छूट {{until}} तक है। इस दिन भुगतान करने पर वह नहीं मिलेगी।",
    discountLost: "{{discount}} की छूट {{until}} तक थी। अब पूरी रकम देनी होगी।",
    discountUnused:
      "पूरी रकम जा रही है, जबकि {{until}} तक {{discount}} की छूट मिल सकती है।",
    partOnly: "{{open}} में से {{amount}} का भुगतान। बाकी रकम बकाया रहेगी।",
    duplicate:
      "बिल {{otherBill}} जैसा लगता है। दोनों मिलाकर देखें, ताकि दो बार भुगतान न हो।",
    sharedConfirmed:
      "{{names}} का भी यही बैंक खाता है। {{confirmedBy}} ने {{confirmedOn}} को इसकी पुष्टि की।",
    sharedConfirmedUnknown:
      "{{names}} का भी यही बैंक खाता है। पुष्टि हुई थी, पर किसने की यह दर्ज नहीं है।",
    warnings: "ध्यान दें",
    lookAt: "ध्यान दें: {{count}}",
    lookAtNote: "आप रन को फिर भी सहेज सकते हैं। अभी कुछ सहेजा नहीं गया है।",
    leftOut: "देय बिल जो इस रन में नहीं हैं: {{count}}। क्या कमी है, ऊपर देखें।",
    accepted: "{{name}} ने {{day}} को पुष्टि की।",
    acceptedNow: "आपके नाम से दर्ज किया गया।",
    solve: {
      accept: "यह सही है",
      day: "दिन बदलें",
      payOn: "{{day}} को भुगतान करें",
      edit: "भुगतान बदलें",
      otherBill: "दूसरा बिल खोलें",
      addAccount: "बैंक खाता जोड़ें",
      account: "बैंक खाता जांचें",
      audit: "बदलाव जांचें",
      bill: "बिल खोलें",
      run: "रन खोलें",
      schedule: "भुगतान बदलें",
      update: "रन अपडेट करें",
    },
  },
};
