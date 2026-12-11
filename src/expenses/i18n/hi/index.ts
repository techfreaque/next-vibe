import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "खर्च",
  tags: {
    expenses: "खर्च",
  },
  enums: {
    reportStatus: {
      draft: "ड्राफ़्ट",
      submitted: "जमा किया गया",
      approved: "मंज़ूर",
      refused: "नामंज़ूर",
      posted: "पोस्ट किया गया",
      paid: "भुगतान लौटाया गया",
      cancelled: "रद्द",
    },
    paidBy: {
      employee: "कर्मचारी (वापसी होगी)",
      company: "कंपनी",
    },
    reportScope: {
      all: "सभी रिपोर्ट",
      mine: "मेरी रिपोर्ट",
      toApprove: "मंज़ूरी बाकी",
      toPost: "पोस्ट करना बाकी",
      toReimburse: "भुगतान वापसी बाकी",
    },
  },
  fields: {
    companyId: {
      label: "कंपनी",
      description: "वह कंपनी जिसकी ये खर्च रिपोर्ट हैं।",
    },
    reportId: {
      label: "खर्च रिपोर्ट",
      description: "जो खर्च रिपोर्ट खोलनी है।",
    },
    lineId: {
      label: "खर्च की लाइन",
      description: "जो लाइन हटानी है।",
    },
    employeeId: {
      label: "कर्मचारी",
      description: "पैसा किसने खर्च किया। अपने लिए रिपोर्ट बनानी हो तो खाली छोड़ें।",
      placeholder: "कर्मचारी चुनें",
    },
    employeeFilter: {
      description: "सिर्फ़ इस कर्मचारी की रिपोर्ट।",
    },
    title: {
      label: "शीर्षक",
      description: "खर्च किस लिए था, जैसे कोई ट्रिप या कोई महीना।",
      placeholder: "मुंबई ट्रेड फेयर, मार्च",
    },
    currency: {
      label: "मुद्रा",
      description: "रसीदों की मुद्रा। डिफ़ॉल्ट रूप से कंपनी की मुद्रा।",
    },
    expenseDate: {
      label: "तारीख",
      description: "रसीद पर लिखी तारीख।",
    },
    description: {
      label: "विवरण",
      description: "क्या खरीदा, जैसे दिल्ली से मुंबई का ट्रेन टिकट।",
      placeholder: "दिल्ली से मुंबई का ट्रेन टिकट",
    },
    merchant: {
      label: "विक्रेता",
      description: "भुगतान किसे किया: दुकान, एयरलाइन या रेस्टोरेंट।",
      placeholder: "IRCTC",
    },
    accountId: {
      label: "खर्च खाता",
      description:
        "वह खाता जिसमें लागत दर्ज होगी (यात्रा, भोजन, ऑफ़िस)। खाली = सामान्य परिचालन खर्च।",
      placeholder: "खर्च खाता चुनें",
    },
    amount: {
      label: "राशि (टैक्स सहित)",
      description: "रसीद की कुल राशि, टैक्स मिलाकर।",
    },
    taxRate: {
      label: "टैक्स दर %",
      description: "रसीद पर टैक्स की दर, जैसे 18 या 5। टैक्स न हो तो 0।",
    },
    paidBy: {
      label: "भुगतान किसने किया",
      description:
        "कर्मचारी = अपनी जेब से दिया, पैसा वापस मिलेगा। कंपनी = कंपनी कार्ड या कैश से दिया।",
    },
    dimensionId: {
      label: "कॉस्ट सेंटर या प्रोजेक्ट",
      description: "वह डाइमेंशन जिसके तहत लागत रिपोर्ट होगी।",
      placeholder: "डाइमेंशन चुनें",
    },
    projectId: {
      label: "प्रोजेक्ट",
      description: "वह प्रोजेक्ट जिस पर लागत डालनी है।",
    },
    refusedReason: {
      label: "कारण",
      description: "रिपोर्ट कर्मचारी को वापस क्यों भेजी जा रही है।",
      placeholder: "होटल की रसीद नहीं लगी है।",
    },
    postingDate: {
      label: "पोस्टिंग की तारीख",
      description: "जर्नल एंट्री की तारीख। डिफ़ॉल्ट रूप से आज।",
    },
    companyPaidAccountId: {
      label: "किस खाते से भुगतान हुआ",
      description: "कंपनी कार्ड, बैंक या कैश खाता जिससे कंपनी ने ये लाइनें चुकाईं।",
      placeholder: "कार्ड या बैंक खाता चुनें",
    },
    bankAccountId: {
      label: "किस खाते से दें",
      description: "बैंक या कैश खाता जिससे पैसा जाएगा। खाली = मुख्य बैंक।",
      placeholder: "बैंक खाता चुनें",
    },
    paidAt: {
      label: "भुगतान की तारीख",
      description: "कर्मचारी को पैसा मिलने की तारीख। डिफ़ॉल्ट रूप से आज।",
    },
    scope: {
      label: "व्यू",
      description: "कौन-सी रिपोर्ट दिखानी हैं।",
    },
    status: {
      label: "स्टेटस",
      description: "सिर्फ़ इस स्टेटस वाली रिपोर्ट।",
    },
    search: {
      label: "खोजें",
      description: "नंबर, शीर्षक या कर्मचारी।",
      placeholder: "नंबर, शीर्षक या कर्मचारी से खोजें",
    },
    page: {
      label: "पेज",
      description: "सूची का पेज।",
    },
    pageSize: {
      label: "प्रति पेज",
      description: "हर पेज पर कितनी रिपोर्ट।",
    },
  },
  response: {
    id: "ID",
    count: "रिपोर्ट",
    currentPage: "पेज",
    pageSizeApplied: "प्रति पेज",
    pageCount: "पेज",
    selectedCompanyId: "कंपनी",
    canWrite: "बदलाव की अनुमति",
    reportNumber: "नंबर",
    title: "शीर्षक",
    employeeName: "कर्मचारी",
    status: "स्टेटस",
    currency: "मुद्रा",
    total: "कुल",
    taxAmount: "टैक्स",
    netAmount: "टैक्स से पहले",
    reimbursableTotal: "वापस देना है",
    companyPaidTotal: "कंपनी ने चुकाया",
    firstExpenseDate: "तारीख",
    lineCount: "लाइनें",
    submittedAt: "जमा किया",
    approvedAt: "मंज़ूर किया",
    refusedReason: "नामंज़ूरी का कारण",
    journalEntryNumber: "जर्नल एंट्री",
    postedAt: "पोस्ट किया",
    paymentJournalEntryNumber: "भुगतान एंट्री",
    paidAt: "पैसा लौटाया",
    createdAt: "बनाया गया",
    receiptCount: "रसीदें",
    receiptsRequired: "रसीद ज़रूरी",
    lines: "खर्च की लाइनें",
    report: "खर्च रिपोर्ट",
    canEdit: "एडिट कर सकते हैं",
    canSubmit: "जमा कर सकते हैं",
    canDecide: "फ़ैसला कर सकते हैं",
    canPost: "पोस्ट कर सकते हैं",
    canReimburse: "पैसा लौटा सकते हैं",
    canCancel: "रद्द कर सकते हैं",
  },
  create: {
    title: "नई खर्च रिपोर्ट",
    titleShort: "नई रिपोर्ट",
    description:
      "अपने लिए खर्च रिपोर्ट बनाएं, या मालिक, एडमिन या अकाउंटेंट के तौर पर किसी कर्मचारी के लिए।",
    success: {
      title: "रिपोर्ट बन गई",
      description: "अब खर्च की लाइनें जोड़ें और रसीदें लगाएं।",
    },
    widget: {
      submit: "रिपोर्ट बनाएं",
      selfHint:
        "अपने लिए बनानी हो तो कर्मचारी खाली छोड़ें। आपका लॉगिन किसी कर्मचारी से जुड़ा होना चाहिए।",
    },
  },
  list: {
    title: "खर्च रिपोर्ट",
    titleShort: "खर्च रिपोर्ट",
    description:
      "स्टेटस के हिसाब से खर्च रिपोर्ट: आपकी अपनी, आपकी मंज़ूरी का इंतज़ार कर रही, और जिन्हें पोस्ट करना या जिनका पैसा लौटाना बाकी है।",
    success: {
      title: "रिपोर्ट लोड हो गईं",
      description: "खर्च रिपोर्ट दिख रही हैं।",
    },
  },
  get: {
    title: "खर्च रिपोर्ट",
    titleShort: "रिपोर्ट",
    description: "एक खर्च रिपोर्ट, उसकी लाइनों, रसीदों, मंज़ूरी और जर्नल एंट्री के साथ।",
    success: {
      title: "रिपोर्ट लोड हो गई",
      description: "खर्च रिपोर्ट दिख रही है।",
    },
  },
  update: {
    title: "खर्च रिपोर्ट एडिट करें",
    titleShort: "एडिट",
    description: "रिपोर्ट ड्राफ़्ट में रहते हुए शीर्षक या मुद्रा बदलें।",
    success: {
      title: "रिपोर्ट सेव हो गई",
      description: "बदलाव सेव हो गए।",
    },
    widget: {
      submit: "सेव करें",
    },
  },
  lineAdd: {
    title: "खर्च जोड़ें",
    titleShort: "खर्च जोड़ें",
    description:
      "रिपोर्ट में एक रसीद जोड़ें: तारीख, क्या खरीदा, कुल राशि, टैक्स दर और भुगतान किसने किया।",
    success: {
      title: "खर्च जुड़ गया",
      description: "रिपोर्ट का कुल अपडेट हो गया।",
    },
    widget: {
      submit: "खर्च जोड़ें",
    },
  },
  lineRemove: {
    title: "खर्च हटाएं",
    titleShort: "हटाएं",
    description: "ड्राफ़्ट या नामंज़ूर रिपोर्ट से एक लाइन हटाएं।",
    success: {
      title: "खर्च हट गया",
      description: "रिपोर्ट का कुल अपडेट हो गया।",
    },
    widget: {
      consequence: "लाइन डिलीट होगी और कुल राशि फिर से गिनी जाएगी।",
      submit: "लाइन हटाएं",
    },
  },
  submit: {
    title: "मंज़ूरी के लिए भेजें",
    titleShort: "जमा करें",
    description: "रिपोर्ट मैनेजर को भेजें। मंज़ूरी या नामंज़ूरी तक लाइनें लॉक रहेंगी।",
    success: {
      title: "रिपोर्ट जमा हो गई",
      description: 'मैनेजर इसे "मंज़ूरी बाकी" में देखेंगे।',
    },
    widget: {
      consequence:
        "रिपोर्ट आपके मैनेजर के पास जाएगी। नामंज़ूर होने तक आप लाइनें नहीं बदल पाएंगे।",
      submit: "जमा करें",
    },
  },
  approve: {
    title: "रिपोर्ट मंज़ूर करें",
    titleShort: "मंज़ूर करें",
    description:
      "जमा की गई रिपोर्ट मंज़ूर करें। यह सिर्फ़ कर्मचारी का मैनेजर, मालिक या एडमिन कर सकता है, कर्मचारी खुद कभी नहीं।",
    success: {
      title: "रिपोर्ट मंज़ूर हो गई",
      description: "अब अकाउंट्स टीम इसे पोस्ट कर सकती है।",
    },
    widget: {
      consequence: "राशियां पक्की हो जाएंगी। इसके बाद अकाउंट्स टीम रिपोर्ट बुक करेगी।",
      submit: "मंज़ूर करें",
    },
  },
  refuse: {
    title: "रिपोर्ट नामंज़ूर करें",
    titleShort: "नामंज़ूर करें",
    description:
      "जमा की गई रिपोर्ट कारण के साथ कर्मचारी को लौटाएं। वह सुधारकर फिर से जमा कर सकता है।",
    success: {
      title: "रिपोर्ट नामंज़ूर हो गई",
      description: "कर्मचारी को कारण दिखेगा और वह रिपोर्ट सुधार सकता है।",
    },
    widget: {
      consequence: "रिपोर्ट आपके बताए कारण के साथ कर्मचारी को लौट जाएगी।",
      submit: "नामंज़ूर करें",
    },
  },
  post: {
    title: "लेजर में पोस्ट करें",
    titleShort: "पोस्ट करें",
    description:
      "मंज़ूर रिपोर्ट बुक करें: खर्च और इनपुट टैक्स डेबिट में, कर्मचारी और कंपनी कार्ड क्रेडिट में।",
    success: {
      title: "रिपोर्ट पोस्ट हो गई",
      description: "जर्नल एंट्री बुक हो गई।",
    },
    widget: {
      consequence:
        "एक बैलेंस्ड जर्नल एंट्री बुक होगी। कर्मचारी ने जो लाइनें चुकाईं, वह राशि उसे देय बन जाएगी।",
      companyPaidHint: "कुछ लाइनें कंपनी ने चुकाई हैं। कार्ड, बैंक या कैश खाता चुनें।",
      submit: "पोस्ट करें",
    },
  },
  reimburse: {
    title: "कर्मचारी को पैसा लौटाएं",
    titleShort: "पैसा लौटाएं",
    description: "कर्मचारी का पैसा लौटाएं: देय राशि बैंक से चुकाई जाती है।",
    success: {
      title: "कर्मचारी को पैसा लौटा दिया",
      description: "रिपोर्ट बंद हो गई।",
    },
    widget: {
      consequence:
        "लौटाई जाने वाली राशि कर्मचारी देय से बैंक में बुक होगी और रिपोर्ट बंद हो जाएगी।",
      submit: "पैसा लौटाएं",
    },
  },
  cancel: {
    title: "रिपोर्ट रद्द करें",
    titleShort: "रद्द करें",
    description:
      "जो रिपोर्ट अभी पोस्ट नहीं हुई, उसे रद्द करें। पोस्ट हो चुकी रिपोर्ट रिवर्सल एंट्री से सुधारी जाती है।",
    success: {
      title: "रिपोर्ट रद्द हो गई",
      description: "रिपोर्ट सूची में रद्द के रूप में बनी रहेगी।",
    },
    widget: {
      consequence: "रिपोर्ट बंद होगी और कुछ भी बुक नहीं होगा।",
      submit: "रिपोर्ट रद्द करें",
    },
  },
  widget: {
    back: "वापस",
    loading: "खर्च रिपोर्ट लोड हो रही हैं…",
    retry: "फिर कोशिश करें",
    noCompany: "पहले कोई कंपनी बनाएं या उसमें शामिल हों।",
    newReport: "नई रिपोर्ट",
    allReports: "सभी रिपोर्ट",
    openReport: "रिपोर्ट खोलें",
    empty: "अभी कोई खर्च रिपोर्ट नहीं है।",
    emptyHint: "रिपोर्ट बनाएं, रसीदें जोड़ें और जमा करें।",
    nothingToApprove: "आपकी मंज़ूरी के लिए कुछ बाकी नहीं है।",
    nothingToPost: "पोस्ट करने के लिए कोई मंज़ूर रिपोर्ट नहीं है।",
    nothingToReimburse: "किसी का पैसा लौटाना बाकी नहीं है।",
    select: "रिपोर्ट खोलें",
    edit: "एडिट",
    addLine: "खर्च जोड़ें",
    removeLine: "हटाएं",
    submit: "जमा करें",
    approve: "मंज़ूर करें",
    refuse: "नामंज़ूर करें",
    post: "पोस्ट करें",
    reimburse: "पैसा लौटाएं",
    cancel: "रिपोर्ट रद्द करें",
    openJournal: "जर्नल एंट्री",
    openPayment: "भुगतान एंट्री",
    openEmployee: "कर्मचारी",
    details: "रिपोर्ट",
    amounts: "राशियां",
    accounting: "अकाउंटिंग",
    noLines: "अभी कोई खर्च नहीं। पहली रसीद जोड़ें।",
    noValue: "सेट नहीं",
    colDate: "तारीख",
    colDescription: "विवरण",
    colAccount: "खाता",
    colPaidBy: "भुगतान किसने किया",
    colTax: "टैक्स",
    colAmount: "राशि",
    refusedTitle: "नामंज़ूर",
    receiptsMissing: "जमा करने से पहले नीचे कम से कम एक रसीद लगाएं।",
    blocked: "इस रिपोर्ट के लिए यह कदम अभी संभव नहीं है।",
  },
  errors: {
    validation: {
      title: "जानकारी जांचें",
      description: "कुछ फ़ील्ड खाली हैं या गलत भरे हैं।",
    },
    network: {
      title: "कनेक्शन में दिक्कत",
      description: "सर्वर से संपर्क नहीं हो सका। फिर कोशिश करें।",
    },
    unauthorized: {
      title: "साइन इन करें",
      description: "खर्च रिपोर्ट पर काम करने के लिए साइन इन करें।",
    },
    forbidden: {
      title: "अनुमति नहीं",
      description: "कंपनी में आपकी भूमिका इसकी अनुमति नहीं देती।",
    },
    notFound: {
      title: "नहीं मिली",
      description: "यह खर्च रिपोर्ट मौजूद नहीं है या आप इसे नहीं देख सकते।",
    },
    server: {
      title: "सर्वर एरर",
      description: "हमारी तरफ़ से कुछ गड़बड़ हुई। फिर कोशिश करें।",
    },
    unknown: {
      title: "अनपेक्षित एरर",
      description: "कुछ अनपेक्षित हुआ। फिर कोशिश करें।",
    },
    unsavedChanges: {
      title: "बदलाव सेव नहीं हुए",
      description: "पहले अपने बदलाव सेव करें या छोड़ दें।",
    },
    conflict: {
      title: "अभी संभव नहीं",
      description: "इस बीच रिपोर्ट बदल गई है। रीलोड करके फिर कोशिश करें।",
    },
    notSelfService: "आप सिर्फ़ अपनी खर्च रिपोर्ट पर काम कर सकते हैं।",
    selfApproval: "आप अपनी ही खर्च रिपोर्ट मंज़ूर या नामंज़ूर नहीं कर सकते।",
    notApprover:
      "इस रिपोर्ट पर फ़ैसला सिर्फ़ कर्मचारी का मैनेजर, मालिक या एडमिन कर सकता है।",
    notFinance: "यह सिर्फ़ मालिक, एडमिन या अकाउंटेंट कर सकता है।",
    wrongStatus: "रिपोर्ट का स्टेटस {{status}} है। यह कदम अभी संभव नहीं है।",
    notEditable: "लाइनें सिर्फ़ तभी बदल सकती हैं जब रिपोर्ट ड्राफ़्ट या नामंज़ूर हो।",
    noLines: "पहले कम से कम एक खर्च जोड़ें।",
    receiptMissing: "जमा करने से पहले कम से कम एक रसीद लगाएं।",
    refuseReason: "बताएं कि आप रिपोर्ट नामंज़ूर क्यों कर रहे हैं।",
    noEmployee:
      'आपका लॉगिन इस कंपनी के किसी कर्मचारी से जुड़ा नहीं है। एडमिन से कहें कि वह इसे "कर्मचारी" में जोड़ दे।',
    employeeInvalid: "यह कर्मचारी इस कंपनी में काम नहीं करता।",
    accountInvalid: "इस कंपनी का कोई सक्रिय खर्च खाता चुनें।",
    dimensionInvalid: "इस कंपनी का कोई सक्रिय डाइमेंशन चुनें।",
    projectInvalid: "इस कंपनी का कोई प्रोजेक्ट चुनें।",
    lineNotFound: "यह लाइन इस रिपोर्ट में नहीं है।",
    companyPaidAccountRequired:
      "कुछ लाइनें कंपनी ने चुकाई हैं। वह कार्ड, बैंक या कैश खाता चुनें जिससे भुगतान हुआ।",
    companyPaidAccountInvalid: "इस कंपनी का कोई बैंक, कैश या शॉर्ट-टर्म कर्ज़ खाता चुनें।",
    employeePayableMissing:
      'कर्मचारियों को देय राशि के लिए कोई खाता नहीं है। "कर्मचारियों को देय खर्च" (EMPLOYEE_PAYABLE) सबटाइप वाला देनदारी खाता बनाएं या किसी मौजूदा खाते पर यह सबटाइप सेट करें।',
    postingReversed:
      "इस रिपोर्ट की पोस्टिंग रिवर्स हो चुकी है। भुगतान से पहले रिपोर्ट को फिर से पोस्ट करें।",
    paidBeforePosting:
      "भुगतान की तारीख पोस्टिंग की तारीख {{date}} से पहले है। {{date}} या उसके बाद की तारीख चुनें।",
    periodClosed:
      "{{date}} के लिए कोई खुली अकाउंटिंग अवधि नहीं है। अवधि खोलें या कोई और तारीख चुनें।",
    posting:
      "जर्नल एंट्री बुक नहीं हो सकी। खाते जांचें, और विदेशी मुद्रा हो तो विनिमय दर भी।",
    nothingToReimburse: "लौटाने को कुछ नहीं: हर लाइन कंपनी ने चुकाई है।",
    bankAccountInvalid: "इस कंपनी का कोई सक्रिय बैंक या कैश खाता चुनें।",
  },
};
