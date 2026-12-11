import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    planStatus: {
      planned: "प्लान किया गया",
      overdue: "बकाया",
      held: "रोका गया",
      inBatch: "पेमेंट रन में",
    },
    dateSource: {
      dueDate: "ड्यू डेट",
      discount: "डिस्काउंट की आख़िरी तारीख़",
      manual: "हाथ से तय",
      billDate: "बिल की तारीख़",
    },
  },
  tags: {
    bills: "सप्लायर बिल",
    paymentPlan: "पेमेंट प्लान",
  },
  plan: {
    title: "पेमेंट प्लान",
    titleShort: "प्लान",
    description:
      "हर खुले सप्लायर बिल का पेमेंट कब और कितना होगा। डिस्काउंट वाले बिल डिस्काउंट के आख़िरी दिन, बाकी ड्यू डेट पर।",
    success: "पेमेंट प्लान लोड हो गया",
    show: "प्लान देखें",
    release: "पेमेंट रन बनाएँ",
    batches: "पेमेंट रन",
    empty: "कोई पेमेंट बाकी नहीं",
    emptyMessage: "कोई भी मिला हुआ या मंज़ूर सप्लायर बिल खुला नहीं है।",
    notApproved: "अभी मंज़ूर नहीं",
    change: "बदलें",
    hold: "रोकें",
    unhold: "रोक हटाएँ",
  },
  schedule: {
    title: "पेमेंट बदलें",
    titleShort: "पेमेंट",
    description:
      "पेमेंट की तारीख़ बदलें, सिर्फ़ कुछ हिस्सा चुकाएँ या बिल रोकें। खाली फ़ील्ड जैसा है वैसा रहेगा।",
    success: "सहेजा गया",
    submit: "सहेजें",
  },
  release: {
    title: "पेमेंट रन बनाएँ",
    titleShort: "पेमेंट रन",
    description:
      "चुनी गई तारीख़ तक प्लान किए गए सभी मंज़ूर बिल एक पेमेंट रन में जाते हैं। बैंक फ़ाइल एक्सपोर्ट करने से पहले कोई दूसरा व्यक्ति इसे मंज़ूर करता है।",
    success: "पेमेंट रन बन गया",
    submit: "पेमेंट रन बनाएँ",
    created:
      "{{count}} बिल, {{amount}}, भुगतान की तारीख़ {{date}}। अब यह मंज़ूरी का इंतज़ार कर रहा है।",
    openBatch: "पेमेंट रन खोलें",
    skippedTitle: "{{count}} बिल छोड़े गए",
    reasons: {
      held: "रोका गया",
      notApproved: "अभी मंज़ूर नहीं",
      noIban: "बिल पर बैंक खाता (IBAN) नहीं है",
    },
  },
  fields: {
    companyId: "कंपनी",
    until: "प्लान कब तक",
    untilHint:
      "इस दिन तक चुकाने वाले बिल दिखाता है (YYYY-MM-DD)। खाली छोड़ें तो चार हफ़्ते आगे तक।",
    totals: "कुल",
    days: "हर दिन के पेमेंट",
    bills: "बिल",
    billId: "बिल",
    plannedDate: "पेमेंट की तारीख़",
    plannedDateHint: "जिस दिन पेमेंट जाना है (YYYY-MM-DD)।",
    datePlaceholder: "2026-12-31",
    plannedAmount: "चुकाने की रकम",
    plannedAmountHint: "आंशिक पेमेंट के लिए। खाली छोड़ें तो पूरी बकाया रकम।",
    onHold: "रोकें",
    onHoldHint: "रोका गया बिल किसी पेमेंट रन में नहीं जाता, जब तक आप रोक न हटाएँ।",
    holdReason: "रोकने की वजह",
    note: "नोट",
    reset: "फिर से ऑटोमैटिक",
    resetHint: "आपके बदलाव हटाता है; प्लान फिर से ड्यू डेट या डिस्काउंट की तारीख़ लेता है।",
    payDate: "इस तारीख़ तक का सब चुकाएँ",
    payDateHint: "इस दिन या पहले प्लान किए गए सभी मंज़ूर बिल (YYYY-MM-DD)।",
    currency: "मुद्रा",
    currencyHint: "हर मुद्रा का अलग पेमेंट रन। खाली छोड़ें तो कंपनी की मुद्रा।",
    batchNumber: "पेमेंट रन",
    billCount: "बिल",
    executionDate: "भुगतान की तारीख़",
    skipped: "छोड़े गए",
    due: "चुकाना है",
    overdue: "इसमें से बकाया",
    discounts: "अभी मिल सकने वाला डिस्काउंट",
    amount: "रकम",
    supplier: "सप्लायर",
    billNumber: "बिल नंबर",
    dueDate: "ड्यू",
    dateSource: "यह तारीख़ क्यों",
    status: "स्थिति",
  },
  errors: {
    validation: {
      title: "जानकारी जाँचें",
      description: "कुछ फ़ील्ड खाली हैं या सही नहीं हैं।",
    },
    network: {
      title: "नेटवर्क त्रुटि",
      description: "सर्वर से संपर्क नहीं हो सका। दोबारा कोशिश करें।",
    },
    unauthorized: {
      title: "साइन इन ज़रूरी",
      description: "आगे बढ़ने के लिए साइन इन करें।",
    },
    forbidden: {
      title: "पहुँच नहीं",
      description:
        "पेमेंट प्लान बदलने के लिए इस कंपनी में अकाउंटेंट, एडमिन या मालिक की भूमिका चाहिए।",
    },
    notFound: {
      title: "नहीं मिला",
      description: "यह बिल या कंपनी मौजूद नहीं है।",
    },
    server: {
      title: "कुछ गड़बड़ हुई",
      description: "बदलाव सहेजा नहीं गया। दोबारा कोशिश करें।",
    },
    unknown: {
      title: "अनपेक्षित त्रुटि",
      description: "कुछ अनपेक्षित हुआ। दोबारा कोशिश करें।",
    },
    unsavedChanges: {
      title: "बदलाव सहेजे नहीं गए",
      description: "आपके कुछ बदलाव अभी सहेजे नहीं गए हैं।",
    },
    conflict: {
      title: "अभी संभव नहीं",
      description:
        "रिकॉर्ड बदल गया है या सही स्थिति में नहीं है। दोबारा लोड करके कोशिश करें।",
    },
    untilInPast: "प्लान की आख़िरी तारीख़ बीत चुकी है।",
    billNotFound: "यह बिल मौजूद नहीं है।",
    billNotOpen:
      "यह बिल चुकाया जा चुका है, रद्द है या अभी ड्राफ़्ट है, इसलिए प्लान में नहीं है।",
    billInBatch:
      "यह बिल पहले से पेमेंट रन {{batchNumber}} में है। बदलने के लिए रन रद्द करें।",
    dateInPast: "पेमेंट की तारीख़ बीत चुकी है।",
    amountAboveOpen: "रकम बकाया से ज़्यादा है ({{open}})।",
    nothingToPay: "{{date}} तक {{currency}} में कोई मंज़ूर बिल प्लान नहीं है।",
  },
};
