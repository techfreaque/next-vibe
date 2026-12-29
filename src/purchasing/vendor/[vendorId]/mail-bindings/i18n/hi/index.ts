import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    purchasing: "खरीदारी",
    mailBindings: "मेल से बिल",
  },
  list: {
    title: "बिल भेजने वाले मेल पते",
    titleShort: "मेल पते",
    description: "इस सप्लायर के बिल किन पतों से आते हैं और किस खाते में दर्ज होते हैं।",
    success: {
      title: "मेल पते लोड हो गए",
      description: "सूची अपडेट है।",
    },
  },
  add: {
    title: "मेल पता जोड़ें",
    titleShort: "नया मेल पता",
    description: "बताएँ कि किस पते से आए बिल इस सप्लायर के हैं और उन्हें कहाँ दर्ज करना है।",
    success: {
      title: "मेल पता सेव हुआ",
      description: "अगली बार मेलबॉक्स पढ़ने पर इस पते के बिल लिए जाएँगे।",
    },
  },
  edit: {
    title: "मेल पता बदलें",
    titleShort: "बदलें",
    description: "पता, खाता या ड्राफ़्ट बनाने का तरीका बदलें।",
    success: {
      title: "मेल पता अपडेट हुआ",
      description: "अगली बार मेलबॉक्स नई सेटिंग से पढ़ा जाएगा।",
    },
  },
  remove: {
    title: "मेल पता हटाएँ",
    titleShort: "हटाएँ",
    description: "इस सप्लायर के लिए इस पते के बिल पढ़ना बंद करें।",
    consequence:
      "पहले बने ड्राफ़्ट बिल बने रहेंगे। इस पते की नई मेल इस सप्लायर के लिए नहीं पढ़ी जाएँगी।",
    success: {
      title: "मेल पता हटाया गया",
      description: "इस पते की नई मेल इस सप्लायर के लिए छोड़ दी जाएँगी।",
    },
  },
  fields: {
    vendorId: {
      label: "सप्लायर",
      description: "वह सप्लायर जिसके बिल मेल से आते हैं।",
    },
    bindingId: {
      label: "मेल पता",
      description: "जिस मेल पते को बदलना है।",
    },
    sender: {
      label: "भेजने वाले का पता",
      description:
        "जिस पते से बिल वाली मेल आती है। फ़ॉरवर्ड की गई मेल में आपका अपना फ़ॉरवर्डिंग पता।",
      placeholder: "billing@supplier.example",
    },
    recipient: {
      label: "किस पते पर आती है",
      description:
        "सिर्फ़ इस पते पर भेजी गई मेल गिनी जाएगी। खाली छोड़ें तो मेलबॉक्स का कोई भी पता।",
      placeholder: "bills@yourcompany.example",
    },
    debitAccountId: {
      label: "किस खाते में दर्ज करें",
      description: "इन बिलों का खर्च खाता, या टॉप-अप के लिए प्रीपेड बैलेंस खाता।",
      placeholder: "खाता चुनें",
    },
    nativeCurrency: {
      label: "बिल की मुद्रा",
      description:
        "अगर दस्तावेज़ में मुद्रा न लिखी हो तो सप्लायर की मुद्रा। खाली छोड़ें तो दस्तावेज़ से पढ़ी जाएगी।",
      placeholder: "दस्तावेज़ से",
    },
    costDocument: {
      label: "दस्तावेज़ का प्रकार",
      description:
        "टॉप-अप की रसीद प्रीपेड बैलेंस बढ़ाती है, सप्लायर का खर्च लागत में जाता है। सप्लायर लागत रन के लिए ज़रूरी।",
      placeholder: "तय नहीं",
    },
    autoDraft: {
      label: "बिल अपने-आप ड्राफ़्ट करें",
      description:
        "तय समय वाले रन पूरे बिल ड्राफ़्ट के रूप में सेव करते हैं। इसके लिए आने वाला पता, मूल भेजने वाला और विषय की शुरुआत चाहिए।",
    },
    providerSender: {
      label: "मूल भेजने वाला",
      description: "फ़ॉरवर्ड की गई मेल में सप्लायर का अपना पता।",
      placeholder: "receipts@supplier.example",
    },
    providerSubjectPrefix: {
      label: "विषय इससे शुरू होता है",
      description:
        "सिर्फ़ वही मेल अपने-आप ड्राफ़्ट बनती हैं जिनका मूल विषय इस टेक्स्ट से शुरू हो।",
      placeholder: "Your receipt from",
    },
    allowAiReview: {
      label: "सहायता वाली जाँच की अनुमति",
      description:
        "अधूरे दस्तावेज़ आपका इंतज़ार करने की बजाय सहायता वाली जाँच में जा सकते हैं।",
    },
    isActive: {
      label: "सक्रिय",
      description: "निष्क्रिय पते सेव रहते हैं, पर पढ़े नहीं जाते।",
    },
    bindings: {
      label: "मेल पते",
    },
    binding: {
      label: "मेल पता",
    },
    vendorName: {
      label: "सप्लायर",
    },
    companyId: {
      label: "कंपनी",
    },
    canWrite: {
      label: "बदल सकते हैं",
    },
    accounts: {
      label: "दर्ज करने लायक खाते",
    },
  },
  enums: {
    costDocument: {
      prepaidFunding: "प्रीपेड टॉप-अप",
      supplierExpense: "सप्लायर खर्च",
    },
  },
  widget: {
    matchingSection: "ईमेल की पहचान",
    bookingSection: "लेखा प्रविष्टि",
    chooseAccount: "खाता चुनें",
    panelTitle: "मेल से आने वाले बिल",
    panelHint:
      "इन पतों की मेल बिल मेलबॉक्स से पढ़ी जाती है और इस सप्लायर के लिए ड्राफ़्ट बनती है।",
    empty: "अभी कोई मेल पता नहीं है। वह पता जोड़ें जिससे यह सप्लायर बिल भेजता है।",
    add: "मेल पता जोड़ें",
    edit: "बदलें",
    remove: "हटाएँ",
    active: "सक्रिय",
    inactive: "निष्क्रिय",
    anyRecipient: "कोई भी पता",
    automatic: "अपने-आप ड्राफ़्ट",
    reviewFirst: "पहले जाँच",
    back: "वापस",
    cancel: "रद्द करें",
    save: "पता सेव करें",
    saveChanges: "बदलाव सेव करें",
    loading: "मेल पते लोड हो रहे हैं",
    loadFailed: "मेल पते लोड नहीं हो सके",
    retry: "फिर कोशिश करें",
    account: "खाता",
    arrivesAt: "आने का पता",
    mode: "ड्राफ़्ट",
  },
  errors: {
    validation: {
      title: "मेल पता जाँचें",
      description: "कोई फ़ील्ड खाली है या सही नहीं है।",
    },
    network: {
      title: "कनेक्शन की समस्या",
      description: "सर्वर तक नहीं पहुँच सके। फिर कोशिश करें।",
    },
    unauthorized: {
      title: "लॉगिन ज़रूरी",
      description: "मेल पते संभालने के लिए लॉगिन करें।",
    },
    forbidden: {
      title: "पहुँच नहीं",
      description: "इसके लिए आपको इस कंपनी के दस्तावेज़ संभालने का अधिकार चाहिए।",
    },
    notFound: {
      title: "मेल पता नहीं मिला",
      description: "यह मेल पता मौजूद नहीं है या किसी दूसरी कंपनी का है।",
    },
    server: {
      title: "सर्वर की गड़बड़ी",
      description: "मेल पता सेव नहीं हो सका। फिर कोशिश करें।",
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
      title: "पहले से सेट है",
      description: "इस सप्लायर के लिए यही पता इन्हीं सेटिंग के साथ पहले से है।",
    },
    autoDraftIncomplete:
      "अपने-आप ड्राफ़्ट के लिए आने वाला पता, मूल भेजने वाला और विषय की शुरुआत चाहिए।",
    accountUnusable: "कोई सक्रिय खर्च खाता चुनें, या टॉप-अप के लिए प्रीपेड बैलेंस खाता।",
    vendorNotFound: "यह सप्लायर मौजूद नहीं है या किसी दूसरी कंपनी का है।",
  },
};
