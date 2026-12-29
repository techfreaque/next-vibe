import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "सेल्स",
  tags: {
    sales: "सेल्स",
    pricelist: "मूल्य सूची",
  },
  fields: {
    companyId: {
      label: "कंपनी",
      description: "वह कंपनी जिसकी यह मूल्य सूची है।",
      placeholder: "कंपनी चुनें",
    },
    pricelistId: {
      label: "मूल्य सूची",
      description: "वह मूल्य सूची जिसे खोलना या बदलना है।",
    },
    itemId: {
      label: "प्राइस रूल",
      description: "वह प्राइस रूल जिसे हटाना है।",
    },
    name: {
      label: "नाम",
      description: "जैसे होलसेल या VIP ग्राहक।",
      placeholder: "होलसेल",
    },
    currency: {
      label: "करेंसी",
      description: "सिर्फ इसी करेंसी वाले कोटेशन, ऑर्डर और इनवॉइस पर लागू होती है।",
      placeholder: "INR",
    },
    isDefault: {
      label: "कंपनी की डिफ़ॉल्ट सूची",
      description:
        "जिन ग्राहकों की अपनी मूल्य सूची नहीं है, उन पर यही लागू होती है। हर करेंसी के लिए एक डिफ़ॉल्ट।",
    },
    productId: {
      label: "प्रोडक्ट",
      description: "सभी प्रोडक्ट पर रूल लागू करना हो तो खाली छोड़ें।",
      placeholder: "सभी प्रोडक्ट",
    },
    minQuantity: {
      label: "न्यूनतम मात्रा",
      description: "हर लाइन में इतनी मात्रा होने पर रूल लागू होता है।",
      placeholder: "1",
    },
    fixedPrice: {
      label: "फ़िक्स्ड यूनिट प्राइस",
      description: "प्रति यूनिट नेट कीमत। यह कीमत या डिस्काउंट, दोनों में से एक भरें।",
      placeholder: "80.00",
    },
    discountPercent: {
      label: "लिस्ट प्राइस पर डिस्काउंट (%)",
      description: "प्रोडक्ट की लिस्ट प्राइस पर कितने प्रतिशत की छूट।",
      placeholder: "10",
    },
    validFrom: {
      label: "कब से लागू",
      description: "रूल लागू होने का पहला दिन। तारीख न दें तो तुरंत लागू।",
      placeholder: "तारीख चुनें",
    },
    validTo: {
      label: "कब तक लागू",
      description: "रूल लागू रहने का आखिरी दिन। तारीख न दें तो हमेशा लागू।",
      placeholder: "तारीख चुनें",
    },
    sortOrder: {
      label: "क्रम",
      description: "बराबर रूल में फ़ैसला करता है: छोटा नंबर पहले।",
      placeholder: "0",
    },
  },
  response: {
    id: "ID",
    name: "नाम",
    currency: "करेंसी",
    isDefault: "डिफ़ॉल्ट",
    isActive: "सक्रिय",
    itemCount: "रूल",
    canWrite: "बदल सकते हैं",
    items: "प्राइस रूल",
    product: "प्रोडक्ट",
    allProducts: "सभी प्रोडक्ट",
    minQuantity: "न्यूनतम मात्रा",
    price: "कीमत",
    validity: "वैधता",
    always: "हमेशा",
  },
  prices: {
    title: "ग्राहक कितना चुकाता है",
    titleShort: "कीमत देखें",
    description:
      "कोटेशन, ऑर्डर या इनवॉइस की लाइन को मिलने वाली कीमत, ग्राहक की प्राइस लिस्ट और मात्रा छूट के साथ।",
    customer: "ग्राहक",
    customerHint: "खाली = बिना ग्राहक की कीमत।",
    items: "प्रोडक्ट",
    itemsHint: "हर लाइन का प्रोडक्ट और मात्रा।",
    quantity: "मात्रा",
    none: "कोई कीमत नहीं",
  },
  list: {
    title: "मूल्य सूचियाँ",
    titleShort: "मूल्य सूचियाँ",
    description:
      "ग्राहक के हिसाब से और मात्रा के हिसाब से कीमतें। कोटेशन, ऑर्डर और इनवॉइस की नई लाइनें ग्राहक की मूल्य सूची से कीमत लेती हैं।",
    success: {
      title: "मूल्य सूचियाँ लोड हुईं",
      description: "ये कंपनी की मूल्य सूचियाँ हैं।",
    },
    widget: {
      add: "नई मूल्य सूची",
      empty: "अभी कोई मूल्य सूची नहीं है। लाइनें प्रोडक्ट की लिस्ट प्राइस लेती हैं।",
      defaultBadge: "डिफ़ॉल्ट",
    },
  },
  get: {
    title: "मूल्य सूची",
    titleShort: "मूल्य सूची",
    description: "एक मूल्य सूची के प्राइस रूल।",
    success: {
      title: "मूल्य सूची लोड हुई",
      description: "मूल्य सूची और उसके रूल नीचे हैं।",
    },
    widget: {
      addItem: "प्राइस रूल जोड़ें",
      edit: "बदलें",
      archive: "आर्काइव करें",
      remove: "हटाएँ",
      noItems: "अभी कोई प्राइस रूल नहीं है।",
      discount: "लिस्ट प्राइस पर {{percent}}% छूट",
      fromTo: "{{from}} से {{to}} तक",
      from: "{{date}} से",
      until: "{{date}} तक",
      archived: "आर्काइव की गई",
    },
  },
  create: {
    title: "नई मूल्य सूची",
    titleShort: "नई मूल्य सूची",
    description: "नाम दें और करेंसी चुनें। प्राइस रूल इसके बाद जोड़ें।",
    success: {
      title: "मूल्य सूची बन गई",
      description: "प्राइस रूल जोड़ें, फिर इसे ग्राहकों को असाइन करें।",
    },
    widget: {
      openPricelist: "मूल्य सूची खोलें",
    },
  },
  update: {
    title: "मूल्य सूची बदलें",
    titleShort: "बदलें",
    description: "नाम बदलें या इसे कंपनी की डिफ़ॉल्ट सूची बनाएँ।",
    success: {
      title: "मूल्य सूची सेव हुई",
      description: "नई लाइनें बदली हुई मूल्य सूची इस्तेमाल करेंगी।",
    },
  },
  archive: {
    title: "मूल्य सूची आर्काइव करें",
    titleShort: "आर्काइव करें",
    description: "नई लाइनों में यह मूल्य सूची अब इस्तेमाल नहीं होगी।",
    success: {
      title: "मूल्य सूची आर्काइव हुई",
      description: "नई लाइनें लिस्ट प्राइस या कंपनी की डिफ़ॉल्ट सूची इस्तेमाल करेंगी।",
    },
    widget: {
      consequence:
        "मौजूदा कोटेशन, ऑर्डर और इनवॉइस की कीमतें नहीं बदलेंगी। इस सूची वाले ग्राहक कंपनी की डिफ़ॉल्ट सूची पर आ जाएँगे।",
    },
  },
  itemAdd: {
    title: "प्राइस रूल जोड़ें",
    titleShort: "रूल जोड़ें",
    description:
      "एक प्रोडक्ट या सभी प्रोडक्ट के लिए फ़िक्स्ड कीमत या लिस्ट प्राइस पर डिस्काउंट।",
    success: {
      title: "प्राइस रूल जुड़ गया",
      description: "अब से नई लाइनों पर लागू होगा।",
    },
  },
  itemRemove: {
    title: "प्राइस रूल हटाएँ",
    titleShort: "रूल हटाएँ",
    description: "इस रूल को मूल्य सूची से हटा दें।",
    success: {
      title: "प्राइस रूल हट गया",
      description: "मौजूदा डॉक्यूमेंट की कीमतें नहीं बदलेंगी।",
    },
    widget: {
      consequence: "मौजूदा कोटेशन, ऑर्डर और इनवॉइस की कीमतें नहीं बदलेंगी।",
    },
  },
  widget: {
    back: "वापस",
    cancel: "रद्द करें",
    create: "बनाएँ",
    save: "सेव करें",
  },
  errors: {
    noCompany: "आप अभी किसी कंपनी के सदस्य नहीं हैं।",
    pricelistNotFound: "यह मूल्य सूची इस कंपनी में मौजूद नहीं है।",
    itemNotFound: "यह प्राइस रूल इस मूल्य सूची में मौजूद नहीं है।",
    priceOrDiscount: "फ़िक्स्ड कीमत या डिस्काउंट में से सिर्फ एक भरें, दोनों नहीं।",
    validity: "आखिरी तारीख शुरुआती तारीख से पहले नहीं हो सकती।",
    productNotFound: "यह प्रोडक्ट इस कंपनी में मौजूद नहीं है।",
    archived: "आर्काइव की गई मूल्य सूची बदली नहीं जा सकती।",
    invalidCurrency: "यह करेंसी सपोर्ट नहीं है।",
    validation: {
      title: "अपनी जानकारी जाँचें",
      description: "कुछ वैल्यू छूट गई हैं या तय सीमा से बाहर हैं।",
    },
    network: {
      title: "नेटवर्क एरर",
      description: "सर्वर से कनेक्ट नहीं हो पाया। दोबारा कोशिश करें।",
    },
    unauthorized: {
      title: "लॉग इन ज़रूरी है",
      description: "मूल्य सूचियाँ मैनेज करने के लिए लॉग इन करें।",
    },
    forbidden: {
      title: "एक्सेस नहीं है",
      description: "इस कंपनी में आपके रोल से मूल्य सूचियाँ नहीं बदली जा सकतीं।",
    },
    notFound: {
      title: "नहीं मिला",
      description: "यह मूल्य सूची इस कंपनी में मौजूद नहीं है।",
    },
    server: {
      title: "सर्वर एरर",
      description: "मूल्य सूची प्रोसेस नहीं हो पाई।",
    },
    unknown: {
      title: "अनपेक्षित एरर",
      description: "कुछ गड़बड़ हो गई। दोबारा कोशिश करें।",
    },
    unsavedChanges: {
      title: "बदलाव सेव नहीं हुए",
      description: "पहले अपने बदलाव सेव करें या छोड़ दें।",
    },
    conflict: {
      title: "टकराव",
      description: "इस बीच किसी ने मूल्य सूची बदल दी। पेज रीलोड करके फिर से कोशिश करें।",
    },
  },
};
