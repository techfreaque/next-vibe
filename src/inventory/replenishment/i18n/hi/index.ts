import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "इन्वेंटरी",
    replenishment: "रीप्लेनिशमेंट",
    reorderRule: "रीऑर्डर रूल",
  },
  fields: {
    companyId: {
      label: "कंपनी",
      description: "वह कंपनी जिसका स्टॉक आप भरते हैं।",
      placeholder: "कंपनी चुनें",
    },
    warehouseId: {
      label: "वेयरहाउस",
      description: "वह वेयरहाउस जिसके लिए माल ऑर्डर होता है।",
      placeholder: "वेयरहाउस चुनें",
    },
    productId: {
      label: "प्रोडक्ट",
      description: "वह प्रोडक्ट जिस पर यह रूल लागू है।",
      placeholder: "प्रोडक्ट चुनें",
    },
    vendorId: {
      label: "वेंडर",
      description: "सिर्फ़ वे प्रोडक्ट दिखाएँ जो इस वेंडर से ऑर्डर होते हैं।",
      placeholder: "वेंडर चुनें",
    },
    noVendor: {
      label: "बिना वेंडर",
      description: "सिर्फ़ वे प्रोडक्ट दिखाएँ जिनका कोई मान्य वेंडर प्राइस नहीं है।",
    },
    search: {
      label: "खोजें",
      description: "प्रोडक्ट का नाम, SKU या वेयरहाउस।",
      placeholder: "प्रोडक्ट खोजें",
    },
    reorderPoint: {
      label: "मिनिमम स्टॉक",
      description:
        "जब अनुमानित स्टॉक (स्टॉक में माइनस रिज़र्व्ड प्लस ऑर्डर पर) इससे नीचे जाए, तब दोबारा ऑर्डर करें। खाली छोड़ने पर रूल हट जाता है।",
      placeholder: "20",
    },
    reorderQuantity: {
      label: "ऑर्डर क्वांटिटी",
      description:
        "कम से कम इतना ऑर्डर होगा। मिनिमम तक का गैप ज़्यादा हो, तो रीप्लेनिशमेंट ज़्यादा ऑर्डर करता है।",
      placeholder: "50",
    },
    stockLevelIds: {
      label: "ऑर्डर करने वाली रो",
      description:
        "रिपोर्ट की वे रो जिन्हें ऑर्डर करना है। खाली छोड़ें तो हर वह रो ऑर्डर होगी जिसका वेंडर है।",
    },
  },
  response: {
    id: "ID",
    productName: "प्रोडक्ट",
    sku: "SKU",
    warehouseName: "वेयरहाउस",
    onHand: "स्टॉक में",
    reserved: "रिज़र्व्ड",
    onOrder: "मँगाया गया या रास्ते में",
    projected: "आपूर्ति आने के बाद",
    reorderPoint: "मिनिमम",
    reorderQuantity: "ऑर्डर क्वांटिटी",
    suggestedQuantity: "ऑर्डर करना है",
    vendorName: "वेंडर",
    unitPrice: "यूनिट प्राइस",
    currency: "करेंसी",
    leadTimeDays: "लीड टाइम (दिन)",
    expectedDate: "अनुमानित डिलीवरी",
    noVendor: "कोई वेंडर नहीं",
    canWrite: "एडिट कर सकते हैं",
    hasRule: "रूल सेट है",
  },
  report: {
    title: "क्या मँगाना है",
    titleShort: "क्या मँगाना है",
    description: "न्यूनतम से कम हो चुके उत्पाद, कितना और किससे मँगाना है।",
    success: {
      title: "रीप्लेनिशमेंट लोड हो गया",
      description: "इन प्रोडक्ट को ऑर्डर करना है।",
    },
    widget: {
      configuredQuantity: "तय ऑर्डर मात्रा: {{quantity}}",
      orderAll: "सब ऑर्डर करें",
      order: "ऑर्डर करें",
      empty:
        "दोबारा ऑर्डर करने को कुछ नहीं है। रूल वाला हर प्रोडक्ट अपने मिनिमम से ऊपर है।",
      noVendor: "कोई वेंडर नहीं",
      noCompany: "आप अभी किसी कंपनी के मेंबर नहीं हैं।",
      onOrderNote:
        '"ऑर्डर पर" में ड्राफ़्ट समेत सभी खुले परचेज़ ऑर्डर गिने जाते हैं, इसलिए दो बार ऑर्डर करने से क्वांटिटी दोगुनी नहीं होती।',
      presetNoVendor: "बिना वेंडर",
      rules: "रीऑर्डर रूल",
      vendorPrices: "वेंडर प्राइस",
      leadTime: "{{days}} दिन",
      addPrice: "आपूर्तिकर्ता मूल्य जोड़ें",
    },
  },
  order: {
    title: "ये उत्पाद मँगाएँ",
    titleShort: "मँगाएँ",
    description: "हर आपूर्तिकर्ता और गोदाम के लिए एक मसौदा ऑर्डर बनेगा।",
    consequence: "ड्राफ़्ट ऑर्डर भेजे नहीं जाते। इन्हें परचेज़ में जाँचकर भेजें।",
    success: {
      title: "ड्राफ़्ट परचेज़ ऑर्डर बन गए",
      description: "अगला कदम: परचेज़ में जाँचें और भेजें।",
    },
    response: {
      orders: "ड्राफ़्ट परचेज़ ऑर्डर",
      poId: "परचेज़ ऑर्डर",
      poNumber: "ऑर्डर नंबर",
      vendorName: "वेंडर",
      warehouseName: "वेयरहाउस",
      lineCount: "उत्पाद",
      total: "कुल",
      currency: "करेंसी",
      withoutVendor: "ऑर्डर नहीं हुआ: कोई वेंडर नहीं",
    },
    widget: {
      net: "टैक्स के बिना {{amount}}",
      gross: "टैक्स के साथ {{amount}}",
      createdOne: "एक मसौदा ऑर्डर तैयार है",
      created: "मसौदा ऑर्डर बने: {{count}}",
      none: "ऑर्डर करने को कुछ नहीं है। रूल वाला हर प्रोडक्ट कवर है।",
      open: "खोलें",
      skipped: "छोड़े गए, पहले वेंडर प्राइस जोड़ें:",
      submit: "मसौदा ऑर्डर बनाएँ",
      submitOne: "मसौदा ऑर्डर बनाएँ",
      products: {
        one: "{{count}} उत्पाद",
        few: "{{count}} उत्पाद",
        many: "{{count}} उत्पाद",
        other: "{{count}} उत्पाद",
      },
    },
  },
  reorderRuleList: {
    title: "रीऑर्डर रूल",
    titleShort: "रीऑर्डर रूल",
    description:
      "हर प्रोडक्ट और वेयरहाउस के लिए मिनिमम स्टॉक और ऑर्डर क्वांटिटी। रीप्लेनिशमेंट इन्हीं रूल से ऑर्डर सुझाता है।",
    success: {
      title: "रीऑर्डर रूल लोड हो गए",
      description: "रीऑर्डर रूल अप टू डेट हैं।",
    },
    widget: {
      add: "रूल जोड़ें",
      edit: "एडिट करें",
      remove: "हटाएँ",
      empty:
        "अभी कोई रीऑर्डर रूल नहीं है। एक जोड़ें, ताकि रीप्लेनिशमेंट को पता रहे कि कब ऑर्डर करना है।",
      noCompany: "आप अभी किसी कंपनी के मेंबर नहीं हैं।",
      below: "मिनिमम से कम",
    },
  },
  reorderRuleSet: {
    title: "रीऑर्डर रूल सेट करें",
    titleShort: "रीऑर्डर रूल",
    description: "किसी वेयरहाउस में प्रोडक्ट का मिनिमम स्टॉक और ऑर्डर क्वांटिटी सेट करें।",
    success: {
      title: "रीऑर्डर रूल सेव हो गया",
      description: "रीप्लेनिशमेंट अब नया मिनिमम और नई ऑर्डर क्वांटिटी इस्तेमाल करेगा।",
    },
  },
  widget: {
    back: "वापस",
    cancel: "कैंसल",
    save: "रूल सेव करें",
  },
  errors: {
    validation: {
      title: "इनपुट जाँचें",
      description: "एक या ज़्यादा फ़ील्ड खाली हैं या गलत हैं।",
    },
    network: {
      title: "कनेक्शन की समस्या",
      description: "सर्वर तक नहीं पहुँच पाए। फिर से कोशिश करें।",
    },
    unauthorized: {
      title: "साइन इन ज़रूरी है",
      description: "रीप्लेनिशमेंट मैनेज करने के लिए साइन इन करें।",
    },
    forbidden: {
      title: "एक्सेस नहीं है",
      description: "इसके लिए इस कंपनी की इन्वेंटरी में राइट एक्सेस चाहिए।",
    },
    notFound: {
      title: "नहीं मिला",
      description: "यह रिकॉर्ड मौजूद नहीं है या किसी दूसरी कंपनी का है।",
    },
    server: {
      title: "सर्वर एरर",
      description: "रिक्वेस्ट फ़ेल हो गई। फिर से कोशिश करें।",
    },
    unknown: {
      title: "अनपेक्षित एरर",
      description: "कुछ गड़बड़ हो गई। फिर से कोशिश करें।",
    },
    unsavedChanges: {
      title: "बदलाव सेव नहीं हुए",
      description: "पहले अपने बदलाव सेव करें या हटा दें।",
    },
    conflict: {
      title: "कॉन्फ़्लिक्ट",
      description: "इस बीच डेटा बदल गया है। रीलोड करके फिर से कोशिश करें।",
    },
    noVendor:
      "इनका कोई वेंडर प्राइस नहीं है: {{products}}। पहले वेंडर प्राइस जोड़ें, फिर दोबारा ऑर्डर करें।",
    warehouseNotFound:
      "यह वेयरहाउस मौजूद नहीं है, इनएक्टिव है या किसी दूसरी कंपनी का है।",
    productNotFound: "यह प्रोडक्ट मौजूद नहीं है या किसी दूसरी कंपनी का है।",
    invalidRule: "ऑर्डर क्वांटिटी के लिए मिनिमम स्टॉक सेट होना चाहिए।",
    noCompany: "आप अभी किसी कंपनी के मेंबर नहीं हैं।",
    orderFailed: "{{vendor}} के लिए ड्राफ़्ट ऑर्डर नहीं बन पाया: {{reason}}",
  },
};
