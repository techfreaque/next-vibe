import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    collectionSummary: "इस सूची के क्रेडिट नोट",
  },
  category: "विक्रेता क्रेडिट नोट",
  tags: {
    vendorCredit: "सप्लायर क्रेडिट नोट",
    ap: "देय राशि",
  },
  enums: {
    status: {
      draft: "ड्राफ़्ट",
      posted: "पोस्ट किया गया",
      voided: "रद्द",
    },
    allocationKind: {
      bill: "बिल में समायोजित",
      refund: "वापस मिली रकम",
    },
  },
  errors: {
    validation: {
      title: "क्रेडिट नोट जाँचें",
      description: "कुछ जानकारी छूटी है या सही सीमा में नहीं है।",
    },
    network: {
      title: "कनेक्शन नहीं है",
      description: "अपना कनेक्शन जाँचें और फिर से कोशिश करें।",
    },
    unauthorized: {
      title: "साइन इन ज़रूरी है",
      description: "सप्लायर क्रेडिट नोट पर काम करने के लिए साइन इन करें।",
    },
    forbidden: {
      title: "एक्सेस नहीं है",
      description: "इस कंपनी में आपकी भूमिका से यह काम नहीं हो सकता।",
    },
    notFound: {
      title: "क्रेडिट नोट नहीं मिला",
      description: "यह क्रेडिट नोट मौजूद नहीं है या किसी दूसरी कंपनी का है।",
    },
    server: {
      title: "सर्वर में गड़बड़ी",
      description: "क्रेडिट नोट सेव नहीं हो सका। फिर से कोशिश करें।",
    },
    unknown: {
      title: "अनपेक्षित गड़बड़ी",
      description: "कुछ गड़बड़ हो गई। फिर से कोशिश करें।",
    },
    unsavedChanges: {
      title: "बदलाव सेव नहीं हुए",
      description: "पहले अपने बदलाव सेव करें या हटा दें।",
    },
    conflict: {
      title: "इस स्टेटस में संभव नहीं",
      description: "क्रेडिट नोट बदल गया है। इसे दोबारा लोड करें और फिर कोशिश करें।",
    },
    notDraft: "सिर्फ़ ड्राफ़्ट क्रेडिट नोट ही बदले जा सकते हैं।",
    notPosted: "पहले क्रेडिट नोट पोस्ट करें।",
    noLines: "0 से ज़्यादा राशि वाली कम से कम एक लाइन जोड़ें।",
    supplierRequired: "सप्लायर चुनें या उसका नाम लिखें।",
    vendorNotFound: "यह सप्लायर इस कंपनी का नहीं है।",
    billNotCreditable:
      "सिर्फ़ इस कंपनी के अप्रूव्ड या भुगतान हो चुके परचेज़ बिल पर ही क्रेडिट नोट बन सकता है।",
    billLineMismatch: "यह लाइन क्रेडिट किए गए बिल में नहीं है।",
    billLimit: "इससे बिल की कुल रकम से ज़्यादा क्रेडिट हो जाएगा।",
    lineLimit: "इससे बिल लाइन पर बची मात्रा या राशि से ज़्यादा क्रेडिट हो जाएगा।",
    unitPriceTooHigh: "क्रेडिट की गई यूनिट कीमत बिल की कीमत से ज़्यादा नहीं हो सकती।",
    invalidLine:
      "हर लाइन में विवरण, 0 से ज़्यादा मात्रा, 0 या उससे ज़्यादा कीमत और 0 से 100 % तक की टैक्स दर होनी चाहिए।",
    accountRequired:
      "जिन लाइनों का बिल लाइन से संबंध नहीं है, उन्हें खर्च, स्टॉक या प्राप्त माल का अकाउंट चाहिए।",
    invalidAccount:
      "इस कंपनी का कोई सक्रिय खर्च, स्टॉक, प्रीपेड, फ़िक्स्ड एसेट या प्राप्त माल का अकाउंट चुनें।",
    invalidProduct: "यह प्रोडक्ट इस कंपनी के कैटलॉग में नहीं है।",
    lineNotFound: "यह लाइन क्रेडिट नोट में नहीं है।",
    originalPosting:
      "क्रेडिट किए गए बिल की पोस्टिंग पढ़ी नहीं जा सकी। बिल की जर्नल एंट्री जाँचें।",
    missingRate: "इश्यू की तारीख पर इस करेंसी का एक्सचेंज रेट नहीं है। पहले रेट जोड़ें।",
    posting:
      "क्रेडिट नोट बुक नहीं हो सका। जाँचें कि अकाउंटिंग पीरियड खुला है और अकाउंट मौजूद हैं।",
    billNotOpen: "इस बिल पर चुकाने के लिए कुछ बाकी नहीं है।",
    vendorMismatch: "यह बिल किसी दूसरे सप्लायर का है।",
    currencyMismatch: "यह बिल दूसरी करेंसी में है।",
    amountTooHigh: "राशि क्रेडिट नोट या बिल पर बची राशि से ज़्यादा है।",
    amountInvalid: "0 से ज़्यादा राशि डालें, दशमलव के बाद ज़्यादा से ज़्यादा 2 अंक।",
    refundAccount: "इस कंपनी का कोई सक्रिय बैंक या कैश अकाउंट चुनें।",
    liveAllocations: "पहले इस क्रेडिट नोट के समायोजन और रिफ़ंड वापस लें।",
    alreadyReversed: "यह समायोजन पहले ही वापस लिया जा चुका है।",
    voidClosedPeriod:
      "यह क्रेडिट नोट बंद अवधि में दर्ज है, इसलिए इसे रद्द नहीं किया जा सकता। सुधार को मौजूदा अवधि में नए सप्लायर बिल या क्रेडिट नोट के रूप में दर्ज करें।",
    noPeriod: "इस तारीख के लिए कोई खुला अकाउंटिंग पीरियड नहीं है।",
    alreadyVoided: "यह क्रेडिट नोट पहले ही रद्द है।",
  },
  fields: {
    companyId: {
      label: "कंपनी",
      description: "वह कंपनी जिसे क्रेडिट नोट मिला।",
      placeholder: "कंपनी चुनें",
    },
    creditNoteId: {
      label: "क्रेडिट नोट",
      description: "सप्लायर का क्रेडिट नोट।",
      placeholder: "क्रेडिट नोट चुनें",
    },
    originalBillId: {
      label: "क्रेडिट किया गया बिल",
      description:
        "सप्लायर का वह बिल जिसे यह क्रेडिट नोट ठीक करता है। लाइनें उसी से ली जाती हैं।",
      placeholder: "बिल चुनें",
    },
    vendorId: {
      label: "सप्लायर",
      description: "वह सप्लायर जिसने क्रेडिट नोट जारी किया।",
      placeholder: "सप्लायर चुनें",
    },
    supplierName: {
      label: "सप्लायर का नाम",
      description: "जैसा क्रेडिट नोट पर छपा है।",
      placeholder: "सप्लायर प्रा. लि.",
    },
    supplierVatNumber: {
      label: "सप्लायर का GST/VAT नंबर",
      description: "सप्लायर का टैक्स नंबर, अगर छपा हो।",
      placeholder: "27ABCDE1234F1Z5",
    },
    creditNoteNumber: {
      label: "क्रेडिट नोट नंबर",
      description: "क्रेडिट नोट पर सप्लायर का अपना नंबर।",
      placeholder: "CN-2026-014",
    },
    issueDate: {
      label: "इश्यू की तारीख",
      description: "क्रेडिट नोट पर लिखी तारीख। बुकिंग इसी तारीख से होती है।",
    },
    currency: {
      label: "करेंसी",
      description: "क्रेडिट नोट की करेंसी।",
      placeholder: "INR",
    },
    reason: {
      label: "कारण",
      description: "सप्लायर क्रेडिट क्यों दे रहा है: माल वापसी, कीमत में कमी, छूट।",
      placeholder: "2 कुर्सियाँ टूटी हालत में लौटाईं",
    },
    lines: {
      label: "लाइनें",
      description:
        "क्या क्रेडिट हो रहा है। बिल चुना हो तो खाली छोड़ें, बिल पर बाकी सब क्रेडिट हो जाएगा।",
    },
    originalBillLineId: {
      label: "बिल लाइन",
      description: "बिल की वह लाइन जिसे यह लाइन क्रेडिट करती है।",
    },
    description: {
      label: "विवरण",
      description: "क्या क्रेडिट हो रहा है।",
      placeholder: "Q4 की छूट",
    },
    accountId: {
      label: "अकाउंट",
      description:
        "जिस अकाउंट में क्रेडिट होगा। बिल लाइन पर खाली: बिल में बुक हुआ अकाउंट।",
      placeholder: "अकाउंट चुनें",
    },
    productId: {
      label: "प्रोडक्ट",
      description: "प्रोडक्ट, अगर हो।",
    },
    quantity: {
      label: "मात्रा",
      description: "कितनी यूनिट क्रेडिट हो रही हैं।",
    },
    unitPrice: {
      label: "यूनिट कीमत (टैक्स के बिना)",
      description: "प्रति यूनिट टैक्स के बिना कीमत। बिल लाइन पर खाली: बिल की कीमत।",
    },
    taxRate: {
      label: "टैक्स दर",
      description: "दशमलव में, 18 % के लिए 0.18।",
    },
    lineId: {
      label: "लाइन",
      description: "क्रेडिट नोट की वह लाइन जिसे हटाना है।",
    },
    billId: {
      label: "बिल",
      description: "उसी सप्लायर और उसी करेंसी का कोई खुला बिल।",
      placeholder: "बिल चुनें",
    },
    amount: {
      label: "राशि",
      description: "क्रेडिट नोट की करेंसी में राशि।",
    },
    accountNodeId: {
      label: "रिफ़ंड कहाँ मिला?",
      description: "बैंक खाता या नकद चुनें। खाली छोड़ने पर मुख्य बैंक खाता इस्तेमाल होगा।",
      placeholder: "खाता चुनें",
    },
    refundDate: {
      label: "रिफ़ंड की तारीख",
      description: "पैसा कब आया।",
    },
    allocationId: {
      label: "समायोजन",
      description: "वह समायोजन या रिफ़ंड जिसे वापस लेना है।",
    },
    search: {
      label: "खोजें",
      description: "क्रेडिट नोट नंबर, सप्लायर या कारण।",
      placeholder: "क्रेडिट नोट खोजें",
    },
    status: {
      label: "स्टेटस",
      description: "स्टेटस के हिसाब से फ़िल्टर करें।",
      placeholder: "सभी स्टेटस",
    },
    openOnly: {
      label: "पूरा इस्तेमाल नहीं हुआ",
      description: "सिर्फ़ पोस्ट किए गए क्रेडिट नोट जिनमें क्रेडिट बाकी है।",
    },
    page: {
      label: "पेज",
      description: "पेज नंबर।",
    },
    pageSize: {
      label: "प्रति पेज",
      description: "हर पेज पर क्रेडिट नोट।",
    },
  },
  response: {
    id: "ID",
    creditNoteNumber: "नंबर",
    supplierName: "सप्लायर",
    supplierVatNumber: "GST/VAT नंबर",
    issueDate: "तारीख",
    currency: "करेंसी",
    status: "स्टेटस",
    subtotal: "टैक्स से पहले",
    taxAmount: "टैक्स",
    total: "कुल",
    remaining: "आपूर्तिकर्ता के पास बची जमा रकम",
    allocated: "बिलों से घटाई गई रकम",
    reason: "कारण",
    originalBillOpen: "इस बिल पर बाकी",
    openAfterPosting: "पोस्ट करने के बाद बाकी",
    originalBillNumber: "क्रेडिट किया गया बिल",
    journalEntryNumber: "जर्नल एंट्री",
    canWrite: "बदल सकते हैं",
    count: "क्रेडिट नोट",
    postedAt: "पोस्ट हुआ",
    voidedAt: "रद्द हुआ",
    allocationKind: "प्रकार",
    billNumber: "बिल",
    amount: "राशि",
    allocatedAt: "तारीख",
    reversedAt: "वापस लिया",
    billOpenAmount: "बिल पर बाकी",
  },
  create: {
    title: "नया सप्लायर क्रेडिट नोट",
    titleShort: "नया क्रेडिट नोट",
    description:
      "सप्लायर से मिला क्रेडिट नोट दर्ज करें: किसी बिल से, या अलग से छूट के रूप में।",
    success: {
      title: "क्रेडिट नोट ड्राफ़्ट में सेव हुआ",
      description: "लाइनें जाँचें, फिर बुक करने के लिए पोस्ट करें।",
    },
    widget: {
      fromBill: "बिल से",
      free: "अतिरिक्त मदें",
      billLines: "बिल लाइनें",
      creditQuantity: "वापस की गई मात्रा",
      quantityLimit: "बिल पर दी गई मात्रा {{quantity}} तक की संख्या डालें।",
      left: "बाकी",
      addLine: "लाइन जोड़ें",
      removeLine: "हटाएँ",
      needsAmount: "पहले रकम दर्ज करें।",
      submit: "ड्राफ़्ट सेव करें",
      openNote: "क्रेडिट नोट खोलें",
      back: "वापस",
      emptyLinesHint: "लिखें कि सप्लायर कितनी इकाइयाँ क्रेडिट कर रहा है।",
      amountQuestion: "सप्लायर कितनी रकम क्रेडिट कर रहा है?",
      more: "मुद्रा और VAT नंबर",
      otherRate: "दूसरी दर",
    },
  },
  update: {
    title: "क्रेडिट नोट बदलें",
    titleShort: "बदलें",
    description: "ड्राफ़्ट का नंबर, तारीख, GST/VAT नंबर या कारण बदलें।",
    success: {
      title: "क्रेडिट नोट अपडेट हुआ",
      description: "ड्राफ़्ट सेव हो गया।",
    },
    widget: {
      submit: "सेव करें",
    },
  },
  lineAdd: {
    title: "क्रेडिट नोट में लाइन जोड़ें",
    titleShort: "लाइन जोड़ें",
    description: "ड्राफ़्ट सप्लायर क्रेडिट नोट में एक लाइन जोड़ें।",
    success: {
      title: "लाइन जुड़ गई",
      description: "टोटल अपडेट हो गए।",
    },
    widget: {
      submit: "लाइन जोड़ें",
    },
  },
  lineRemove: {
    title: "क्रेडिट नोट से लाइन हटाएँ",
    titleShort: "लाइन हटाएँ",
    description: "ड्राफ़्ट सप्लायर क्रेडिट नोट से एक लाइन हटाएँ।",
    success: {
      title: "लाइन हट गई",
      description: "टोटल अपडेट हो गए।",
    },
    widget: {
      consequence: "यह लाइन ड्राफ़्ट से मिट जाएगी।",
      submit: "लाइन हटाएँ",
    },
  },
  post: {
    title: "क्रेडिट नोट पोस्ट करें",
    titleShort: "पोस्ट करें",
    description: "क्रेडिट नोट बुक करें: देय राशि घटती है, खर्च और इनपुट टैक्स उलट जाते हैं।",
    success: {
      title: "क्रेडिट नोट पोस्ट हुआ",
      description: "क्रेडिट नोट खातों में दर्ज हो गया है।",
    },
    widget: {
      consequence:
        "क्रेडिट दर्ज करने पर यह जुड़े बिल की बकाया रकम से घटेगा। बची रकम की वापसी दर्ज करें या उसे किसी और बकाया बिल में लगाएँ।",
      paidConsequence:
        "इस बिल की पूरी रकम चुक गई है। क्रेडिट दर्ज करने के बाद आप लौटाए गए पैसे दर्ज कर सकते हैं या इसे किसी और बकाया बिल में लगा सकते हैं।",
      stockHint:
        "क्रेडिट नोट से स्टॉक नहीं बदलता। लौटाया गया माल स्टॉक मूवमेंट के रूप में बुक करें।",
      submit: "पोस्ट करें",
    },
  },
  allocate: {
    title: "क्रेडिट को बिल में समायोजित करें",
    titleShort: "बिल में समायोजित करें",
    description: "बचा हुआ क्रेडिट उसी सप्लायर के किसी खुले बिल में समायोजित करें।",
    success: {
      title: "क्रेडिट बिल में समायोजित हुआ",
      description: "बिल पर बाकी राशि घट गई।",
    },
    widget: {
      consequence:
        "बिल की बकाया राशि इतनी घटती है। कुछ बाकी न रहने पर बिल चुकाया हुआ माना जाता है।",
      submit: "समायोजित करें",
    },
  },
  refund: {
    title: "सप्लायर रिफ़ंड दर्ज करें",
    titleShort: "रिफ़ंड",
    description: "सप्लायर ने बचा हुआ क्रेडिट आपको लौटा दिया।",
    success: {
      title: "रिफ़ंड बुक हुआ",
      description: "रकम की वापसी आपके चुने खाते में दर्ज हो गई है।",
    },
    widget: {
      reference: "बैंक स्टेटमेंट का संदर्भ (वैकल्पिक)",
      amountLimit: "अधिकतम {{amount}} डालें।",
      account: "पैसे कहाँ मिले?",
      chooseAccount: "बैंक खाता या नकद चुनें",
      consequence: "वापस मिली रकम इस सप्लायर के पास बचे क्रेडिट से घट जाएगी।",
      submit: "रिफ़ंड बुक करें",
    },
  },
  void: {
    title: "क्रेडिट नोट रद्द करें",
    titleShort: "रद्द करें",
    description: "क्रेडिट नोट रद्द करें। पोस्ट हुए नोट की उलटी एंट्री बनती है।",
    success: {
      title: "क्रेडिट नोट रद्द हुआ",
      description: "बुकिंग उलट दी गई।",
    },
    widget: {
      consequence:
        "क्रेडिट नोट अब नहीं गिना जाएगा और उसकी बुकिंग वापस ले ली जाएगी। पहले बिलों पर उसका उपयोग और रिफ़ंड हटाएँ।",
      submit: "रद्द करें",
    },
  },
  allocationReverse: {
    title: "क्रेडिट का उपयोग वापस लें",
    titleShort: "वापस लें",
    description:
      "बिल में किया समायोजन या रिफ़ंड वापस लें, ताकि क्रेडिट फिर से इस्तेमाल हो सके।",
    success: {
      title: "उपयोग वापस लिया गया",
      description: "क्रेडिट फिर से उपलब्ध है।",
    },
    widget: {
      consequence:
        "अगर क्रेडिट किसी बिल पर लगा था, तो वह बिल फिर खुल जाता है। अगर रिफ़ंड था, तो बैंक खाते की बुकिंग वापस ली जाती है।",
      submit: "वापस लें",
    },
  },
  get: {
    title: "सप्लायर क्रेडिट नोट",
    titleShort: "क्रेडिट नोट",
    description: "एक सप्लायर क्रेडिट नोट, उसकी लाइनें, समायोजन और बुकिंग के साथ।",
    success: {
      title: "क्रेडिट नोट लोड हुआ",
      description: "क्रेडिट नोट लोड हो गया।",
    },
    widget: {
      select: "खोलें",
      back: "वापस",
      post: "पोस्ट करें",
      edit: "बदलें",
      addLine: "लाइन जोड़ें",
      removeLine: "हटाएँ",
      void: "रद्द करें",
      reverse: "वापस लें",
      supplierAction: "सप्लायर ने क्या किया?",
      billSettled:
        "इस बिल का भुगतान हो चुका है। अगर रकम खाते में वापस आ गई है, तो यहाँ उसकी जानकारी दर्ज करें।",
      moneyReturned: "वापसी दर्ज करें",
      creditApplied: "बिल से रकम घटाई",
      openBill: "बिल खोलें",
      viewCost: "बिल की वास्तविक लागत देखें",
      openJournal: "एंट्री खोलें",
      supplier: "सप्लायर",
      document: "क्रेडिट नोट",
      tabLines: "लाइनें",
      tabAllocations: "कहाँ लगाया गया",
      noLines: "अभी कोई लाइन नहीं।",
      noAllocations: "अभी इस्तेमाल नहीं हुआ।",
      colDescription: "विवरण",
      colQuantity: "मात्रा",
      colPrice: "यूनिट कीमत",
      colTax: "टैक्स",
      colTotal: "कुल",
      actualCost: "बिल की वास्तविक लागत",
      returned: "आपको {{amount}} वापस मिले। इस्तेमाल के लिए {{remaining}} बचे हैं।",
      accountFromBill: "बिल वाली खर्च की श्रेणी",
      noValue: "-",
      stockHint: "क्रेडिट नोट से स्टॉक नहीं बदलता।",
    },
  },
  list: {
    title: "सप्लायर क्रेडिट नोट",
    titleShort: "क्रेडिट नोट",
    description: "सप्लायरों से मिले क्रेडिट नोट: कितना इस्तेमाल हुआ, कितना बाकी है।",
    success: {
      title: "क्रेडिट नोट लोड हुए",
      description: "लिस्ट लोड हो गई।",
    },
    widget: {
      create: "नया क्रेडिट नोट",
      empty: "अभी कोई सप्लायर क्रेडिट नोट नहीं है।",
      presetOpen: "पूरा इस्तेमाल नहीं हुआ",
      presetDrafts: "ड्राफ़्ट",
      noMatch: "इस स्थिति का कोई क्रेडिट नोट नहीं।",
    },
  },
  bill: {
    credited: "क्रेडिट हुआ",
    creditNotes: "क्रेडिट नोट",
    createCreditNote: "क्रेडिट नोट बनाएँ",
  },
};
