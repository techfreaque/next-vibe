import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "सप्लायर का बिल अपलोड करें",
  titleShort: "बिल अपलोड करें",
  description: "बिल की PDF या फ़ोटो चुनें। ड्राफ़्ट सहेजने से पहले जानकारी जाँचें।",
  tags: {
    finance: "फ़ाइनेंस",
    suppliers: "सप्लायर",
  },
  success: {
    title: "बिल पढ़ लिया गया",
    description: "फ़ील्ड और मिलता हुआ भुगतान जाँचें।",
  },
  fields: {
    companyId: {
      label: "कंपनी",
      description: "वह कंपनी जिसे बिल मिला।",
    },
    vendorId: {
      label: "सप्लायर",
      description: "वह सप्लायर जिसने बिल भेजा।",
    },
    file: {
      label: "बिल की फ़ाइल",
      description:
        "PDF, JPG या PNG। टेक्स्ट वाली PDF से कुछ फ़ील्ड भर सकते हैं। फ़ोटो की जानकारी खुद दर्ज करें।",
    },
    filename: {
      label: "फ़ाइल का नाम",
      description: "इसी नाम से मूल फ़ाइल रखी जाएगी।",
    },
    debitAccountId: {
      label: "किस खाते में दर्ज करें",
      description:
        "इस बिल का खर्च खाता, या टॉप-अप के लिए प्रीपेड बैलेंस खाता। खाली छोड़ें तो सप्लायर के मेल पते वाला खाता लिया जाएगा।",
    },
    dryRun: {
      label: "सिर्फ़ पढ़ें, सेव न करें",
      description: "बिल सेव किए बिना पढ़ी गई जानकारी और मिलता हुआ भुगतान दिखाता है।",
    },
    reference: {
      label: "बिल नंबर",
      description: "अगर गलत पढ़ा गया हो तो ठीक करें।",
    },
    date: {
      label: "बिल की तारीख",
      description: "बिल पर छपी तारीख।",
    },
    currency: {
      label: "मुद्रा",
      description: "बिल की मुद्रा।",
    },
    grossAmount: {
      label: "टैक्स सहित कुल",
      description: "टैक्स सहित बिल की रकम, दशमलव के लिए बिंदु, जैसे 118.00।",
    },
    taxAmount: {
      label: "टैक्स",
      description: "बिल पर दिखाया गया टैक्स। न हो तो 0।",
    },
    bankDraftBillId: {
      label: "भुगतान पहले से दर्ज",
      description: "बैंक भुगतान से बना बिल जो अभी इसी दस्तावेज़ का इंतज़ार कर रहा है।",
    },
  },
  response: {
    extracted: "PDF से पढ़ा गया",
    outcome: "नतीजा",
    issue: "पढ़ने में दिक्कत",
    missing: "अभी बाकी",
    billId: "बिल",
    archivedOriginalId: "रखी गई मूल फ़ाइल",
    bankMatches: "मिलते हुए बैंक भुगतान",
  },
  enums: {
    outcome: {
      preview: "प्रीव्यू",
      created: "ड्राफ़्ट बिल सेव हुआ",
      linked: "बैंक भुगतान से जुड़ा",
      existing: "पहले से दर्ज",
      needsFields: "जानकारी अधूरी",
    },
    issue: {
      missingFields: "सब कुछ पढ़ा नहीं जा सका। बाकी भरें।",
      conflictingDocuments: "PDF में आपस में टकराती रकमें या एक से ज़्यादा दस्तावेज़ हैं।",
      unreadable: "मूल दस्तावेज़ देखकर जानकारी दर्ज करें या जाँचें।",
      incomplete: "PDF में पाँच से ज़्यादा पेज हैं। रकमें जाँचें।",
    },
    missing: {
      reference: "बिल नंबर",
      date: "बिल की तारीख",
      currency: "मुद्रा",
      grossAmount: "कुल",
      taxAmount: "टैक्स",
      debitAccountId: "खाता",
    },
    matchKind: {
      exact: "वही रकम",
      fx: "मुद्रा बदलने के बाद वही रकम",
      bankDraft: "बैंक से दर्ज, इसी बिल का इंतज़ार",
    },
  },
  widget: {
    dropHint:
      "PDF, JPG या PNG यहाँ छोड़ें। टेक्स्ट वाले PDF से तारीख और राशि पढ़ी जाती है, फ़ोटो के लिए आप खुद लिखें।",
    otherFile: "दूसरी फ़ाइल चुनें",
    choose: "बिल चुनें",
    submitPreview: "बिल पढ़ें",
    submitSave: "ड्राफ़्ट बिल सेव करें",
    noMatches: "इस सप्लायर का कोई खुला बैंक भुगतान अभी रकम और तारीख से मेल नहीं खाता।",
    openBill: "बिल खोलें",
    openBankLine: "भुगतान मिलाएँ",
    daysAfter: "बिल के {{days}} दिन बाद",
    daysBefore: "बिल से {{days}} दिन पहले",
    sameDay: "बिल वाले दिन",
    back: "वापस",
    missingHint: "बाकी फ़ील्ड भरें और फिर से पढ़ें।",
    readTitle: "बिल में क्या लिखा है",
    paymentTitle: "बैंक भुगतान",
  },
  errors: {
    validation: {
      title: "बिल जाँचें",
      description: "कोई फ़ील्ड खाली है या सही नहीं है।",
    },
    network: {
      title: "कनेक्शन की समस्या",
      description: "सर्वर तक नहीं पहुँच सके। फिर कोशिश करें।",
    },
    unauthorized: {
      title: "लॉगिन ज़रूरी",
      description: "सप्लायर बिल अपलोड करने के लिए लॉगिन करें।",
    },
    forbidden: {
      title: "पहुँच नहीं",
      description: "इसके लिए आपको इस कंपनी के दस्तावेज़ संभालने का अधिकार चाहिए।",
    },
    notFound: {
      title: "नहीं मिला",
      description: "यह सप्लायर, खाता या बिल इस कंपनी में नहीं है।",
    },
    server: {
      title: "सर्वर की गड़बड़ी",
      description: "बिल प्रोसेस नहीं हो सका। फिर कोशिश करें।",
    },
    unknown: {
      title: "अनचाही गड़बड़ी",
      description: "कुछ गलत हुआ। फिर कोशिश करें।",
    },
    unsavedChanges: {
      title: "बदलाव सेव नहीं हुए",
      description: "पहले बदलाव सेव करें या छोड़ दें।",
    },
    conflict: {
      title: "किसी बिल से टकराव",
      description:
        "इस नंबर का बिल अलग रकम के साथ पहले से है, या कोई बैंक भुगतान इसका इंतज़ार कर रहा है। वही भुगतान चुनें।",
    },
    notPdf: "बिल की PDF, JPG या PNG फ़ाइल चुनें।",
    tooLarge: "PDF 2 MB से बड़ा है।",
    vendorNotFound: "यह सप्लायर मौजूद नहीं है या किसी दूसरी कंपनी का है।",
    accountUnusable: "कोई सक्रिय खर्च खाता चुनें, या टॉप-अप के लिए प्रीपेड बैलेंस खाता।",
  },
  billDescription: "PDF के रूप में अपलोड किया गया सप्लायर बिल",
};
