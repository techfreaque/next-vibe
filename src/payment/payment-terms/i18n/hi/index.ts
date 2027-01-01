import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "भुगतान",
  subCategory: "भुगतान शर्तें",
  tags: {
    paymentTerms: "भुगतान शर्तें",
  },
  defaults: {
    immediate: "तुरंत देय",
    days14: "14 दिन नेट",
    days30: "30 दिन नेट",
    days30Discount2: "30 दिन नेट, 10 दिन में भुगतान पर 2% छूट",
    half30: "50% अभी, 50% 30 दिन में",
  },
  describe: {
    now: "{{percent}}% अभी",
    days: "{{percent}}% {{days}} दिन में",
    endOfMonth: "{{days}} दिन बाद महीने के अंत में {{percent}}%",
    discount: "{{days}} दिन में भुगतान पर {{discount}}% छूट",
  },
  schedule: {
    heading: "भुगतान शर्तें: {{name}}",
    instalment: "{{amount}} की नियत तारीख {{date}}",
    discount: "{{date}} तक {{amount}} चुकाएं (जल्दी भुगतान पर {{percent}}% छूट)",
  },
  fields: {
    companyId: {
      label: "कंपनी",
      description: "वह कंपनी जिसकी ये भुगतान शर्तें हैं।",
      placeholder: "कंपनी चुनें",
    },
    termId: {
      label: "भुगतान शर्तें",
      description: "जिन भुगतान शर्तों को बदलना है।",
    },
    name: {
      label: "नाम",
      description: "इनवॉइस और चुनने की सूची में दिखता है, जैसे 30 दिन नेट।",
      placeholder: "30 दिन नेट",
    },
    note: {
      label: "दस्तावेज़ों पर टेक्स्ट",
      description: "इनवॉइस पर छपता है। खाली छोड़ें तो किस्तें छपेंगी।",
      placeholder: "30 दिन के भीतर बिना किसी कटौती के देय।",
    },
    lines: {
      label: "किस्तें",
      description:
        "हर किस्त कुल राशि का एक हिस्सा है, जो तय दिनों के बाद देय होता है। सभी हिस्से मिलाकर 100% होने चाहिए।",
    },
    percent: { label: "हिस्सा (%)" },
    days: { label: "दिन" },
    endOfMonth: { label: "महीने के अंत में" },
    discountPercent: { label: "छूट (%)" },
    discountDays: { label: "छूट के दिन" },
  },
  response: {
    id: "ID",
    name: "नाम",
    summary: "किस्तें",
    note: "दस्तावेज़ों पर टेक्स्ट",
    isActive: "सक्रिय",
    isDefault: "डिफ़ॉल्ट",
    canWrite: "बदल सकते हैं",
    lineCount: "किस्तें",
  },
  list: {
    title: "भुगतान शर्तें",
    titleShort: "भुगतान शर्तें",
    description:
      "आपके इनवॉइस में इस्तेमाल होने वाली नियत तारीखें, किस्तें और जल्दी भुगतान की छूट।",
    success: {
      title: "भुगतान शर्तें लोड हो गईं",
      description: "कंपनी की भुगतान शर्तें दिख रही हैं।",
    },
    widget: {
      add: "नई भुगतान शर्तें",
      edit: "बदलें",
      archive: "आर्काइव करें",
      empty: "अभी कोई भुगतान शर्त नहीं है।",
      standardBadge: "डिफ़ॉल्ट",
    },
  },
  create: {
    title: "नई भुगतान शर्तें",
    titleShort: "नई शर्तें",
    description: "किस्तें तय करें और चाहें तो जल्दी भुगतान पर छूट जोड़ें।",
    success: {
      title: "भुगतान शर्तें बन गईं",
      description: "अब इन्हें किसी कॉन्टैक्ट या इनवॉइस पर चुनें।",
    },
  },
  update: {
    title: "भुगतान शर्तें बदलें",
    titleShort: "शर्तें बदलें",
    description:
      "बदलाव नए इनवॉइस पर लागू होंगे। जारी हो चुके इनवॉइस का भुगतान शेड्यूल वही रहेगा।",
    success: {
      title: "भुगतान शर्तें सेव हो गईं",
      description: "नए इनवॉइस बदली हुई शर्तों से बनेंगे।",
    },
  },
  archive: {
    title: "भुगतान शर्तें आर्काइव करें",
    titleShort: "आर्काइव करें",
    description: "इन शर्तों को चुनने की सूची से छिपाएं।",
    success: {
      title: "भुगतान शर्तें आर्काइव हो गईं",
      description: "अब ये चुनने की सूची में नहीं दिखेंगी।",
    },
    widget: {
      consequence:
        "जिन कॉन्टैक्ट पर ये शर्तें लगी हैं, उन पर ये तब तक रहेंगी जब तक आप दूसरी न चुनें। जारी हो चुके इनवॉइस नहीं बदलेंगे।",
    },
  },
  lineEditor: {
    add: "किस्त जोड़ें",
    remove: "हटाएं",
    total: "कुल: {{percent}}%",
  },
  widget: {
    back: "वापस",
    cancel: "रद्द करें",
    create: "बनाएं",
    save: "सेव करें",
  },
  errors: {
    sumNot100: "सभी किस्तों के हिस्से मिलाकर ठीक 100% होने चाहिए।",
    discountDays: "छूट के दिन किस्त के देय दिनों से ज़्यादा नहीं हो सकते।",
    termNotFound: "ये भुगतान शर्तें इस कंपनी में मौजूद नहीं हैं।",
    noCompany: "आप अभी किसी कंपनी के सदस्य नहीं हैं।",
    validation: {
      title: "अपनी जानकारी जांचें",
      description: "कुछ वैल्यू खाली हैं या तय सीमा से बाहर हैं।",
    },
    network: {
      title: "नेटवर्क एरर",
      description: "सर्वर से कनेक्ट नहीं हो पाया। फिर से कोशिश करें।",
    },
    unauthorized: {
      title: "साइन इन ज़रूरी है",
      description: "भुगतान शर्तें मैनेज करने के लिए साइन इन करें।",
    },
    forbidden: {
      title: "एक्सेस नहीं है",
      description: "इस कंपनी में आपकी भूमिका से भुगतान शर्तें नहीं बदली जा सकतीं।",
    },
    notFound: {
      title: "नहीं मिला",
      description: "ये भुगतान शर्तें इस कंपनी में मौजूद नहीं हैं।",
    },
    server: {
      title: "सर्वर एरर",
      description: "भुगतान शर्तें प्रोसेस नहीं हो पाईं।",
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
      title: "टकराव",
      description: "इस बीच भुगतान शर्तें बदल दी गईं। पेज रीलोड करके फिर से कोशिश करें।",
    },
  },
  missedDiscount: {
    late: "जल्दी भुगतान की छूट {{date}} तक थी और भुगतान बाद में हुआ। बाकी रकम अब भी देनी है।",
    short: "जल्दी भुगतान की छूट के लिए रकम कम थी। बाकी रकम अब भी देनी है।",
  },
};
