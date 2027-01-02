import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  lineShape: {
    positionNumber: "क्रमांक",
    positionNumberHelp: "क्रमांक, जैसे 01.020।",
    section: "खंड",
    sectionHelp: "वह खंड जिसके नीचे पंक्ति आती है।",
    unit: "इकाई",
    unitHelp:
      "मात्रा की इकाई UN/ECE कोड में: H87 नग, HUR घंटा, DAY दिन, MTR मीटर, MTK वर्ग मीटर, MTQ घन मीटर, KGM किग्रा, TNE टन, LTR लीटर, KMT किमी, SET सेट, LS एकमुश्त, C62 इकाई।",
  },
  figureNames: {
    matchingOrders: "बिक्री ऑर्डर की संख्या",
  },
  category: "बिक्री",
  tags: {
    sales: "बिक्री",
    order: "सेल्स ऑर्डर",
    delivery: "डिलीवरी",
    invoice: "इनवॉइस",
  },
  enums: {
    deliveryKind: { delivery: "डिलीवरी", return: "वापसी" },
    returnSettlement: {
      credit: "क्रेडिट नोट",
      replace: "बदले में नया सामान भेजें",
      stockOnly: "सिर्फ़ स्टॉक में वापस",
    },
    saleStep: {
      deal: "डील",
      quote: "कोटेशन",
      order: "ऑर्डर",
      delivery: "डिलीवरी",
      return: "वापसी",
      invoice: "इनवॉइस",
      creditNote: "क्रेडिट नोट",
    },
    saleStepStatus: {
      running: "जारी है",
      won: "जीती",
      lost: "हारी",
      draft: "ड्राफ़्ट",
      withCustomer: "ग्राहक के पास",
      accepted: "स्वीकृत",
      declined: "अस्वीकृत",
      expired: "समय समाप्त",
      unpaid: "खुला",
      partlyPaid: "आंशिक रूप से चुकाया",
      paid: "भुगतान हो गया",
    },
    orderStatus: {
      draft: "ड्राफ़्ट",
      confirmed: "कन्फ़र्म",
      partiallyDelivered: "आंशिक डिलीवरी",
      delivered: "डिलीवर हो गया",
      cancelled: "रद्द",
    },
    invoiceStatus: {
      nothing: "अभी बिल करने को कुछ नहीं",
      toInvoice: "इनवॉइस बनाना बाकी",
      partiallyInvoiced: "आंशिक बिल हुआ",
      invoiced: "पूरा बिल हुआ",
    },
    invoiceKind: {
      regular: "इनवॉइस",
      downPayment: "एडवांस इनवॉइस",
    },
    invoiceMode: {
      delivered: "डिलीवर की गई मात्रा",
      downPayment: "एडवांस पेमेंट",
      lines: "चुनी गई मात्रा",
    },
  },
  errors: {
    stockShort:
      "{{product}}: आप {{needed}} देना चाहते हैं, लेकिन {{warehouse}} में सिर्फ़ {{available}} उपलब्ध हैं।",
    stockShortElsewhere:
      "{{product}}: आप {{needed}} देना चाहते हैं, लेकिन {{warehouse}} में सिर्फ़ {{available}} उपलब्ध हैं। {{other}} में {{otherAvailable}} हैं। वह गोदाम चुनें या कम दें।",
    overReturn:
      "आप सिर्फ़ वही वापस ले सकते हैं जो ग्राहक को मिला और अभी तक लौटाया नहीं गया।",
    returnReplay: "यह वापसी ID पहले ही दूसरी मात्राओं के साथ इस्तेमाल हो चुकी है।",
    returnDraftInvoice:
      "यह सामान एक ड्राफ़्ट इनवॉइस पर है। पहले इनवॉइस जारी करें या ड्राफ़्ट हटाएँ।",
    returnNoInvoice:
      'इस सामान से मेल खाता कोई इनवॉइस नहीं मिला। "सिर्फ़ स्टॉक में वापस" चुनें और क्रेडिट नोट इनवॉइस से बनाएँ।',
    validation: {
      title: "ऑर्डर जाँचें",
      description: "कुछ जानकारी छूटी है या तय सीमा से बाहर है।",
    },
    unauthorized: {
      title: "लॉगिन ज़रूरी है",
      description: "सेल्स ऑर्डर पर काम करने के लिए लॉगिन करें।",
    },
    forbidden: {
      title: "एक्सेस नहीं है",
      description: "इस कंपनी में आपकी भूमिका को यह अनुमति नहीं है।",
    },
    notFound: {
      title: "ऑर्डर नहीं मिला",
      description: "यह ऑर्डर मौजूद नहीं है या किसी दूसरी कंपनी का है।",
    },
    conflict: {
      title: "इस स्टेटस में संभव नहीं",
      description: "ऑर्डर बदल चुका है। इसे दोबारा लोड करें और फिर कोशिश करें।",
    },
    server: {
      title: "सर्वर एरर",
      description: "ऑर्डर सेव नहीं हो सका। फिर से कोशिश करें।",
    },
    unknown: {
      title: "अनपेक्षित एरर",
      description: "कुछ गड़बड़ हो गई। फिर से कोशिश करें।",
    },
    network: {
      title: "कनेक्शन नहीं है",
      description: "अपना इंटरनेट कनेक्शन जाँचें और फिर कोशिश करें।",
    },
    unsavedChanges: {
      title: "बदलाव सेव नहीं हुए",
      description: "पहले अपने बदलाव सेव करें या हटा दें।",
    },
    invalidReference: "ग्राहक, डिलीवरी पता, वेयरहाउस या प्रोडक्ट इस कंपनी का नहीं है।",
    invalidLine:
      "हर लाइन में विवरण, 0 से ज़्यादा मात्रा, 0 या उससे ज़्यादा कीमत, 0 से 100 % तक डिस्काउंट और 0 से 100 % तक टैक्स रेट होना चाहिए।",
    invalidCurrency: "इनवॉइस के लिए यह करेंसी उपलब्ध नहीं है।",
    notDraft: "सिर्फ़ ड्राफ़्ट ऑर्डर ही एडिट हो सकते हैं।",
    notOpen: "पहले ऑर्डर कन्फ़र्म करें। रद्द ऑर्डर की न डिलीवरी हो सकती है, न इनवॉइस।",
    noLines: "कन्फ़र्म करने से पहले कम से कम एक लाइन जोड़ें।",
    cancelBlocked:
      "माल पहले ही डिलीवर या बिल हो चुका है। अब ऑर्डर रद्द नहीं हो सकता।",
    overDelivery: "किसी लाइन पर बची मात्रा से ज़्यादा डिलीवर नहीं कर सकते।",
    noWarehouse: "वह वेयरहाउस चुनें जहाँ से माल भेजा जाएगा।",
    insufficientStock: "इस डिलीवरी के लिए वेयरहाउस में पर्याप्त स्टॉक नहीं है।",
    noCogsAccounts:
      "स्टॉक वाला माल डिलीवर करने से पहले बेचे गए माल की लागत (COGS) का अकाउंट और इन्वेंटरी अकाउंट सेट करें।",
    posting: "बेचे गए माल की लागत बुक नहीं हो सकी। जाँचें कि अकाउंटिंग पीरियड खुला है।",
    nothingToInvoice: "इस ऑर्डर में अभी बिल करने लायक कुछ नहीं है।",
    overInvoice: "किसी लाइन पर बची मात्रा से ज़्यादा बिल नहीं कर सकते।",
    downPaymentInvalid:
      "एडवांस के लिए 0 से ज़्यादा प्रतिशत या 0 से ज़्यादा तय रकम डालें, दोनों नहीं।",
    downPaymentTooLarge: "एडवांस की रकम ऑर्डर की बची रकम से ज़्यादा हो जाएगी।",
    finalNotPositive:
      "एडवांस घटाने के बाद यह इनवॉइस 0 या उससे कम हो जाएगा। ज़्यादा मात्रा बिल करें।",
    deliveryReplay:
      "यह डिलीवरी आईडी पहले किसी दूसरी मात्रा के साथ इस्तेमाल हो चुकी है।",
  },
  fields: {
    returnId: {
      label: "वापसी ID",
      description: "वही ID दोबारा भेजें, वापसी दो बार दर्ज नहीं होगी।",
    },
    returnLines: {
      label: "लौटाई गई मात्राएँ",
      description: "ऑर्डर की पंक्ति और वह मात्रा जो ग्राहक लौटा रहा है।",
    },
    returnReason: {
      label: "कारण",
      description: "क्रेडिट नोट पर छपता है।",
      placeholder: "जैसे: पहुँचते समय खरोंच थी",
    },
    settlement: {
      label: "ग्राहक को क्या मिलेगा?",
      description: "क्रेडिट नोट, नया सामान या कुछ नहीं।",
    },
    returnWarehouseId: {
      label: "यहाँ वापस रखें",
      description: "खाली छोड़ें तो सामान उसी गोदाम में जाएगा जहाँ से निकला था।",
    },
    recordType: {
      label: "दस्तावेज़ का प्रकार",
      description: "जिस दस्तावेज़ से आप शुरू करते हैं।",
    },
    recordId: {
      label: "दस्तावेज़",
      description: "जिस दस्तावेज़ से आप शुरू करते हैं, उसकी ID।",
    },
    companyId: {
      label: "कंपनी",
      description: "बेचने वाली कंपनी।",
      placeholder: "कंपनी चुनें",
    },
    orderId: {
      label: "सेल्स ऑर्डर",
      description: "जिस ऑर्डर पर काम करना है।",
    },
    partnerId: {
      label: "ग्राहक",
      description: "आपके कॉन्टैक्ट्स में से ग्राहक।",
      placeholder: "ग्राहक चुनें",
    },
    deliveryPartnerId: {
      label: "डिलीवरी पता",
      description:
        "ग्राहक के किसी दूसरे पते पर भेजें। खाली छोड़ने पर ग्राहक के पते पर जाएगा।",
      placeholder: "ग्राहक वाला पता",
    },
    projectId: {
      label: "प्रोजेक्ट",
      description: "यह किस काम का हिस्सा है",
      placeholder: "प्रोजेक्ट चुनें",
    },
    warehouseId: {
      label: "यहाँ से भेजें",
      description: "वह वेयरहाउस जो स्टॉक वाला माल भेजता है।",
      placeholder: "वेयरहाउस चुनें",
    },
    currency: {
      label: "करेंसी",
      description: "कीमतों और इनवॉइस की करेंसी। खाली छोड़ने पर कंपनी की करेंसी लगेगी।",
      placeholder: "कंपनी की करेंसी",
    },
    commitmentDate: {
      label: "डिलीवरी तारीख",
      description: "ग्राहक से वादा की गई तारीख।",
      placeholder: "तारीख चुनें",
    },
    customerReference: {
      label: "ग्राहक रेफ़रेंस",
      description: "ग्राहक का PO नंबर, जो इनवॉइस पर छपता है।",
      placeholder: "जैसे PO 4711",
    },
    paymentTermsDays: {
      label: "पेमेंट की अवधि (दिन)",
      description: "इनवॉइस की ड्यू डेट तक के दिन। खाली छोड़ने पर ग्राहक की शर्तें लगेंगी।",
      placeholder: "जैसे 30",
    },
    notes: {
      label: "नोट्स",
      description: "ऑर्डर पर अंदरूनी नोट्स।",
      placeholder: "वैकल्पिक",
    },
    lines: {
      replaceDescription:
        "पंक्तियों की नई पूरी सूची। सेव की हुई पंक्तियां रखने के लिए इसे छोड़ दें।",
      label: "लाइनें",
      description: "प्रोडक्ट या सर्विस, मात्रा, कीमत, डिस्काउंट और टैक्स रेट के साथ।",
    },
    lineId: {
      label: "लाइन",
      description: "ऑर्डर की लाइन।",
    },
    productId: {
      label: "प्रोडक्ट",
      description: "कैटलॉग का प्रोडक्ट। फ़िज़िकल प्रोडक्ट स्टॉक से जाते हैं।",
      placeholder: "फ़्री टेक्स्ट लाइन",
    },
    description: {
      label: "विवरण",
      description: "ऑर्डर और इनवॉइस पर दिखने वाला टेक्स्ट।",
      placeholder: "जैसे सागौन की मेज़ 180 सेमी",
    },
    quantity: {
      label: "मात्रा",
      description: "ऑर्डर की गई यूनिट।",
      placeholder: "1",
    },
    unitPrice: {
      label: "यूनिट कीमत",
      description:
        "छूट से पहले प्रति यूनिट नेट दाम। प्रोडक्ट चुनने के बाद खाली छोड़ें तो ग्राहक की मूल्य सूची का दाम लगेगा।",
      placeholder: "0.00",
    },
    discountPercent: {
      label: "डिस्काउंट %",
      description: "लाइन पर प्रतिशत में डिस्काउंट, टैक्स से पहले लगता है।",
      placeholder: "0",
    },
    taxRate: {
      label: "टैक्स रेट",
      description: "GST रेट दशमलव में, जैसे 18 % के लिए 0.18।",
      placeholder: "0.18",
    },
    status: {
      label: "स्टेटस",
      description: "ऑर्डर का डिलीवरी स्टेटस।",
      placeholder: "सभी स्टेटस",
    },
    invoiceStatus: {
      label: "बिलिंग",
      description: "ऑर्डर का कितना हिस्सा बिल हो चुका है।",
      placeholder: "सभी",
    },
    search: {
      label: "खोजें",
      description: "ऑर्डर नंबर, ग्राहक या ग्राहक रेफ़रेंस।",
      placeholder: "ऑर्डर खोजें",
    },
    page: { label: "पेज", description: "पेज नंबर।" },
    pageSize: { label: "प्रति पेज", description: "हर पेज पर ऑर्डर।" },
    deliveryId: {
      label: "डिलीवरी आईडी",
      description:
        "वही आईडी दोबारा भेजें, ताकि डिलीवरी बिना डुप्लिकेट के दोहराई जा सके।",
    },
    deliveryLines: {
      label: "भेजने वाली मात्रा",
      description: "ऑर्डर लाइन और अभी भेजी जा रही मात्रा।",
    },
    mode: {
      label: "क्या बिल करें",
      description: "डिलीवर की गई मात्रा, एडवांस या चुनी गई मात्रा।",
    },
    downPaymentPercent: {
      label: "एडवांस %",
      description: "ऑर्डर की नेट रकम का प्रतिशत।",
      placeholder: "जैसे 30",
    },
    downPaymentAmount: {
      label: "एडवांस रकम",
      description: "टैक्स से पहले की तय नेट रकम, जो ऑर्डर के टैक्स रेट के हिसाब से बँटती है।",
      placeholder: "जैसे 500",
    },
    invoiceLines: {
      label: "बिल करने वाली मात्रा",
      description: "ऑर्डर लाइन और अभी बिल की जा रही मात्रा।",
    },
    dueDate: {
      label: "ड्यू डेट",
      description: "खाली छोड़ने पर ऑर्डर की पेमेंट शर्तें लगेंगी।",
      placeholder: "तारीख चुनें",
    },
  },
  response: {
    returnNumber: "वापसी",
    creditNotes: "क्रेडिट नोट",
    steps: "चरण",
    id: "ऑर्डर आईडी",
    orderNumber: "ऑर्डर",
    partnerName: "ग्राहक",
    status: "स्टेटस",
    invoiceStatus: "बिलिंग",
    orderDate: "ऑर्डर तारीख",
    commitmentDate: "डिलीवरी तारीख",
    currency: "करेंसी",
    subtotal: "नेट",
    taxAmount: "टैक्स",
    total: "कुल",
    createdAt: "बनाया गया",
    customerReference: "ग्राहक रेफ़रेंस",
    projectName: "प्रोजेक्ट",
    warehouseName: "यहाँ से भेजा",
    deliveryPartnerName: "डिलीवरी पता",
    paymentTermsDays: "पेमेंट की अवधि (दिन)",
    estimateId: "कोटेशन",
    lines: "लाइनें",
    deliveries: "डिलीवरी",
    invoices: "इनवॉइस",
    deliveryNumber: "डिलीवरी चालान",
    deliveryId: "डिलीवरी आईडी",
    journalEntryId: "जर्नल एंट्री",
    totalCogs: "बेचे गए माल की लागत",
    invoiceId: "इनवॉइस आईडी",
    invoiceAmount: "इनवॉइस कुल",
    invoiceKind: "प्रकार",
    lineCount: "लाइनें",
    canWrite: "एडिट कर सकते हैं",
    canInvoice: "बिल कर सकते हैं",
  },
  orderCreate: {
    title: "नया ऑर्डर",
    titleShort: "नया ऑर्डर",
    description:
      "लिखें कि ग्राहक ने क्या ऑर्डर किया, कीमत, डिस्काउंट और टैक्स के साथ। जब तक आप पुष्टि नहीं करते, यह ड्राफ़्ट रहता है।",
    success: {
      title: "ऑर्डर बन गया",
      description: "ड्राफ़्ट ऑर्डर सेव हो गया है।",
    },
    widget: {
      more: "और जानकारी",
      addLine: "लाइन जोड़ें",
      removeLine: "हटाएँ",
      submit: "ऑर्डर बनाएँ",
      openOrder: "ऑर्डर खोलें",
      back: "वापस",
      lineTotal: "लाइन नेट",
    },
  },
  orderList: {
    title: "सेल्स ऑर्डर",
    titleShort: "ऑर्डर",
    description: "ग्राहक, डिलीवरी स्टेटस और बिलिंग स्टेटस के हिसाब से सेल्स ऑर्डर।",
    success: {
      title: "ऑर्डर लोड हो गए",
      description: "ऑर्डर लिस्ट अपडेट है।",
    },
    widget: {
      newOrder: "नया ऑर्डर",
      empty: "अभी कोई सेल्स ऑर्डर नहीं है।",
      emptyFiltered: "इन फ़िल्टर से कोई ऑर्डर मेल नहीं खाता।",
      clearFilters: "फ़िल्टर हटाएँ",
      loading: "ऑर्डर लोड हो रहे हैं",
      back: "वापस",
      order: "ऑर्डर",
      orders: "ऑर्डर",
      toInvoice: "बिल करना है",
      presetDrafts: "ड्राफ़्ट",
      presetToDeliver: "डिलीवर करना है",
      presetToInvoice: "बिल करना है",
      colOrder: "ऑर्डर",
      colDate: "तारीख",
      colTotal: "कुल",
      colStatus: "स्टेटस",
      retry: "फिर कोशिश करें",
    },
  },
  orderGet: {
    title: "सेल्स ऑर्डर",
    titleShort: "ऑर्डर",
    description: "एक सेल्स ऑर्डर, उसकी लाइनें, डिलीवरी और इनवॉइस।",
    success: {
      title: "ऑर्डर लोड हो गया",
      description: "ऑर्डर अपडेट है।",
    },
    widget: {
      takeBack: "सामान वापस लें",
      colReturned: "लौटाया गया",
      openQuote: "कोटेशन खोलें",
      nextConfirm: "ऑर्डर की पुष्टि करें। फिर आप डिलीवरी और इनवॉइस कर सकते हैं।",
      nextAddLine: "पहली पंक्ति जोड़ें।",
      nextDeliver: "अभी कुछ सामान देना बाकी है।",
      nextInvoice: "ग्राहक के पास ऐसा सामान है जो अभी किसी इनवॉइस पर नहीं है।",
      nextIssue: "ड्राफ़्ट इनवॉइस अभी जारी नहीं हुआ है।",
      nextPayment: "ग्राहक पर अभी {{amount}} बाकी हैं।",
      select: "ऑर्डर खोलें",
      back: "वापस",
      edit: "एडिट करें",
      addLine: "लाइन जोड़ें",
      removeLine: "हटाएँ",
      confirm: "ऑर्डर कन्फ़र्म करें",
      cancel: "ऑर्डर रद्द करें",
      deliver: "डिलीवर करें",
      invoice: "इनवॉइस बनाएँ",
      tabLines: "लाइनें",
      tabDeliveries: "डिलीवरी",
      tabInvoices: "इनवॉइस",
      noLines: "अभी कोई लाइन नहीं। पहला प्रोडक्ट या सर्विस जोड़ें।",
      noDeliveries: "अभी कुछ डिलीवर नहीं हुआ।",
      noInvoices: "अभी कोई इनवॉइस नहीं।",
      colDescription: "विवरण",
      colQuantity: "मात्रा",
      colPrice: "यूनिट कीमत",
      colDiscount: "डिस्काउंट",
      colTax: "टैक्स",
      colNet: "नेट",
      colDelivered: "डिलीवर हुआ",
      colInvoiced: "बिल हुआ",
      customer: "ग्राहक और डिलीवरी",
      orderDetails: "ऑर्डर",
      deliveryDetails: "डिलीवरी",
      fromQuote: "कोटेशन से",
      openInvoice: "इनवॉइस खोलें",
      printDeliveryNote: "डिलीवरी चालान प्रिंट करें",
      deliveryNote: "डिलीवरी चालान",
      deliveredOn: "डिलीवरी की तारीख",
      cogs: "बुक की गई लागत",
      shipTo: "यहाँ भेजें",
      signature: "प्राप्तकर्ता (नाम, हस्ताक्षर, तारीख)",
      noValue: "-",
    },
  },
  orderUpdate: {
    title: "सेल्स ऑर्डर एडिट करें",
    titleShort: "ऑर्डर एडिट करें",
    description: "ड्राफ़्ट ऑर्डर का ग्राहक, तारीखें, शर्तें या नोट्स बदलें।",
    success: {
      title: "ऑर्डर सेव हो गया",
      description: "आपके बदलाव सेव हो गए हैं।",
    },
    widget: {
      submit: "बदलाव सेव करें",
      back: "ऑर्डर पर वापस",
      blocked: "सिर्फ़ ड्राफ़्ट ऑर्डर ही एडिट हो सकते हैं।",
    },
  },
  orderLineAdd: {
    title: "ऑर्डर लाइन जोड़ें",
    titleShort: "लाइन जोड़ें",
    description: "ड्राफ़्ट ऑर्डर में प्रोडक्ट या सर्विस की लाइन जोड़ें।",
    success: {
      title: "लाइन जुड़ गई",
      description: "ऑर्डर का कुल अपडेट हो गया है।",
    },
    widget: {
      submit: "लाइन जोड़ें",
      back: "ऑर्डर पर वापस",
    },
  },
  orderLineRemove: {
    title: "ऑर्डर लाइन हटाएँ",
    titleShort: "लाइन हटाएँ",
    description: "ड्राफ़्ट ऑर्डर से एक लाइन हटाएँ।",
    success: {
      title: "लाइन हट गई",
      description: "ऑर्डर का कुल अपडेट हो गया है।",
    },
    widget: {
      consequence: "लाइन हट जाएगी और कुल रकम फिर से गिनी जाएगी।",
      submit: "लाइन हटाएँ",
    },
  },
  orderConfirm: {
    title: "ऑर्डर कन्फ़र्म करें",
    titleShort: "कन्फ़र्म करें",
    description:
      "ड्राफ़्ट ऑर्डर कन्फ़र्म करें। लाइनें लॉक हो जाती हैं और ऑर्डर डिलीवरी और इनवॉइस के लिए तैयार हो जाता है।",
    success: {
      title: "ऑर्डर कन्फ़र्म हो गया",
      description: "अब आप इसे डिलीवर और बिल कर सकते हैं।",
    },
    widget: {
      consequence:
        "लाइनें और कीमतें लॉक हो जाएँगी। इसके बाद डिलीवरी और इनवॉइस शुरू हो सकते हैं।",
      blocked: "सिर्फ़ कम से कम एक लाइन वाले ड्राफ़्ट ऑर्डर ही कन्फ़र्म हो सकते हैं।",
    },
  },
  orderCancel: {
    title: "ऑर्डर रद्द करें",
    titleShort: "रद्द करें",
    description: "ऐसा ऑर्डर रद्द करें जिसकी अभी कोई डिलीवरी या इनवॉइस नहीं है।",
    success: {
      title: "ऑर्डर रद्द हो गया",
      description: "ऑर्डर लिस्ट में रद्द स्टेटस के साथ बना रहेगा।",
    },
    widget: {
      consequence:
        "ऑर्डर बंद हो जाएगा। कुछ भी डिलीवर या बिल नहीं हुआ, इसलिए स्टॉक और खाते वैसे ही रहेंगे।",
      blocked: "माल पहले ही डिलीवर या बिल हो चुका है, इसलिए ऑर्डर रद्द नहीं हो सकता।",
    },
  },
  orderDeliver: {
    title: "माल डिलीवर करें",
    titleShort: "डिलीवर करें",
    description:
      "बची हुई मात्रा पूरी या आंशिक रूप से भेजें। स्टॉक वेयरहाउस से निकलता है और बेचे गए माल की लागत बुक होती है।",
    success: {
      title: "डिलीवरी दर्ज हो गई",
      description: "स्टॉक और बेचे गए माल की लागत बुक हो गई है।",
    },
    widget: {
      inStock: "स्टॉक में",
      open: "बाकी",
      submit: "डिलीवरी दर्ज करें",
      nothingOpen: "इस ऑर्डर का सारा माल डिलीवर हो चुका है।",
      consequence: "सामान स्टॉक से निकलता है। लेखा प्रविष्टि अपने आप बनती है।",
    },
  },
  orderReturn: {
    title: "सामान वापस लें",
    titleShort: "वापसी",
    description:
      "डिलीवर किया सामान वापस लें। वह स्टॉक में लौटता है और ग्राहक को क्रेडिट नोट या नया सामान मिलता है।",
    success: {
      title: "सामान वापस लिया गया",
      description: "स्टॉक और ऑर्डर फिर से सही हैं।",
    },
    widget: {
      origin: "जहाँ से निकला था",
      submit: "सामान वापस लें",
      open: "ग्राहक के पास",
      nothingOpen:
        "ग्राहक के पास इस ऑर्डर का ऐसा कोई सामान नहीं है जिसे वापस लिया जा सके।",
      openCreditNote: "क्रेडिट नोट खोलें",
      consequenceCredit:
        "सामान स्टॉक में लौटता है। जो हिस्सा इनवॉइस पर है, उसका क्रेडिट नोट बनता है।",
      consequenceReplace:
        "सामान स्टॉक में लौटता है। ऑर्डर में वह फिर से बाकी दिखेगा, ताकि आप नया सामान भेज सकें।",
      consequenceStock: "सामान स्टॉक में लौटता है। ग्राहक को क्रेडिट नोट नहीं मिलता।",
    },
  },
  saleTrail: {
    title: "बिक्री का सफ़र",
    titleShort: "सफ़र",
    description:
      "बिक्री के सभी दस्तावेज़ क्रम से दिखाता है: डील, कोटेशन, ऑर्डर, डिलीवरी, इनवॉइस और क्रेडिट नोट।",
    success: {
      title: "बिक्री लोड हुई",
      description: "इस बिक्री के सभी दस्तावेज़ यहाँ हैं।",
    },
    widget: { heading: "यह बिक्री" },
  },
  orderInvoice: {
    title: "ऑर्डर से इनवॉइस बनाएँ",
    titleShort: "इनवॉइस",
    description:
      "डिलीवर की गई मात्रा, एडवांस या चुनी गई मात्रा के लिए ड्राफ़्ट इनवॉइस बनाएँ। एडवांस फ़ाइनल इनवॉइस में घटा दिया जाता है।",
    success: {
      title: "ड्राफ़्ट इनवॉइस बन गया",
      description: "इनवॉइस में जाकर इसे जाँचें और भेजें।",
    },
    widget: {
      submit: "ड्राफ़्ट इनवॉइस बनाएँ",
      openInvoice: "इनवॉइस खोलें",
      open: "बाकी",
      downPaymentDeduction: "एडवांस घटाया गया",
      downPaymentLine: "एडवांस पेमेंट",
      downPaymentHint:
        "प्रतिशत या तय नेट रकम डालें। टैक्स ऑर्डर के टैक्स रेट के हिसाब से जुड़ेगा।",
      nothingOpen: "अभी बिल करने लायक कुछ नहीं है।",
    },
  },
};
