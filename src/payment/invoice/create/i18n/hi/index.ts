import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "बिलिंग",
  tags: {
    payment: "पेमेंट",
    invoice: "इनवॉइस",
    ar: "प्राप्य खाते",
  },
  post: {
    title: "नया इनवॉइस",
    titleShort: "नया इनवॉइस",
    description: "अपने ग्राहक के लिए इनवॉइस तैयार करें।",
    form: {
      title: "नया इनवॉइस",
      description: "इनवॉइस का ब्योरा भरें",
    },
    response: {
      success: "इनवॉइस बन गया",
      message: "स्थिति का संदेश",
      invoice: {
        title: "इनवॉइस",
        subtitle: "बना हुआ इनवॉइस",
        id: "इनवॉइस ID",
        companyId: "कंपनी ID",
        customerId: "ग्राहक ID",
        invoiceSequenceNumber: "इनवॉइस नंबर",
        currency: "करेंसी",
        status: "स्थिति",
        dueDate: "देय तारीख़",
        notes: "नोट्स",
        amount: "रकम",
        createdAt: "बनाया गया",
        updatedAt: "अपडेट किया गया",
      },
    },
    errors: {
      unauthorized: {
        title: "अनधिकृत",
        description: "ऑथेंटिकेशन ज़रूरी है",
      },
      validation: {
        title: "वैलिडेशन एरर",
        description: "इनवॉइस के पैरामीटर गलत हैं",
      },
      server: {
        title: "सर्वर एरर",
        description: "आंतरिक सर्वर एरर हुई",
      },
      unknown: {
        title: "अनजान एरर",
        description: "कोई अनजान एरर आई",
      },
      network: {
        title: "नेटवर्क एरर",
        description: "नेटवर्क एरर हुई",
      },
      forbidden: {
        title: "मना है",
        description: "इस कंपनी का एडमिन या अकाउंटेंट होना ज़रूरी है",
      },
      notFound: {
        title: "नहीं मिला",
        description: "कंपनी नहीं मिली",
      },
      conflict: {
        title: "टकराव",
        description: "टकराव हो गया",
      },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "बिना सेव किए बदलाव हैं",
      },
    },
    success: {
      title: "इनवॉइस बन गया",
      description: "इनवॉइस ड्राफ़्ट स्थिति में बना",
    },
    widget: {
      issueOnly: "ईमेल भेजे बिना जारी करें",
      issuedNumber: "बिल {{number}} जारी हो गया",
      issuedWithoutEmail: "{{amount}} का भुगतान बाकी है। कोई ईमेल नहीं भेजा गया।",
      taxHelp: "कीमत में वैट जोड़े बिना दर्ज करें। कुल रकम में वैट शामिल है।",
      sendNow: "बिल जारी करें",
      customerMissing: "चुनें कि यह बिल किसे मिलेगा।",
      closeDefaults: "हो गया",
      changeDefaults: "बदलें",
      suppliedOn: "{{date}} को दिया गया",
      suppliedToday: "आज दिया गया",
      ownDate: "अपनी तारीख",
      termsCustomerNamed: "ग्राहक के साथ तय: {{name}}",
      termsCustomer: "ग्राहक के साथ तय: {{days}} दिन",
      termsStandard: "{{days}} दिन",
      draftNext:
        "कुल रकम {{amount}} है। अब आप बिल देख सकते हैं, जारी कर सकते हैं या भेज सकते हैं।",
      draftSaved: "ड्राफ़्ट इनवॉइस सेव हुआ",
      draftSavedNumber: "ड्राफ़्ट इनवॉइस #{{number}} सेव हुआ",
      draftHint: "जारी करने से पहले देखने के लिए ड्राफ़्ट सेव करें।",
      items: "लाइन आइटम",
      itemsDescription: "वैकल्पिक ड्राफ़्ट लाइनें। VAT दर 0 से 1 के बीच दशमलव में दें।",
      itemsTotalError: "कुल एक इनवॉइस के लिए बहुत बड़ा है।",
      customerSelected: "ग्राहक चुना गया",
      clearCustomer: "ग्राहक हटाएँ",
      back: "वापस",
      submit: "ड्राफ़्ट सेव करें",
      saving: "ड्राफ़्ट सेव हो रहा है…",
      retrySave: "ड्राफ़्ट फिर सेव करें",
      saveFailed: "इनवॉइस ड्राफ़्ट सेव नहीं हो सका",
      saveFailedHint: "आपकी एंट्री अब भी यहीं हैं। उन्हें देखें, फिर ड्राफ़्ट दोबारा सेव करें।",
      viewButton: "इनवॉइस देखें",
    },
  },
  update: {
    title: "ड्राफ़्ट बदलें",
    titleShort: "बदलें",
    description: "इनवॉइस भेजने से पहले ग्राहक, तारीखें, आइटम या नोट बदलें।",
    submit: "बदलाव सेव करें",
    notFound: "यह इनवॉइस मौजूद नहीं है।",
    onlyDrafts:
      "यह इनवॉइस जारी हो चुका है। सुधार के लिए इसे रद्द करें या क्रेडिट नोट बनाएँ।",
    invoiceId: { label: "इनवॉइस", description: "जिस ड्राफ़्ट को बदलना है" },
    linesDescription:
      "सभी लाइनों की पूरी सूची। ID वाली लाइन बदलेगी, बिना ID वाली जुड़ेगी और जो नहीं है वह हटेगी।",
    success: {
      title: "ड्राफ़्ट सेव हुआ",
      description: "इनवॉइस में आपके बदलाव दिख रहे हैं।",
    },
  },
  companyId: {
    label: "कंपनी",
    description: "इनवॉइस जारी करने वाली कंपनी",
    placeholder: "कंपनी ID दर्ज करें",
  },
  partnerId: {
    label: "ग्राहक",
    description: "अपने संपर्कों से ग्राहक चुनें। नाम, ईमेल और पेमेंट टर्म्स उसी से आते हैं।",
  },
  paymentTermsId: {
    label: "भुगतान शर्तें",
    description: "किस्तें और जल्दी भुगतान पर छूट। खाली छोड़ें तो ग्राहक की शर्तें लागू होंगी।",
  },
  customerId: {
    label: "ग्राहक खाता (ऑनलाइन साइन अप)",
    description: "नाम से ग्राहक खोजें।",
    placeholder: "ग्राहक ID दर्ज करें",
  },
  dueDate: {
    label: "देय तारीख़",
    description: "खाली छोड़ें तो ग्राहक की भुगतान शर्तें लागू होंगी, नहीं तो 30 दिन।",
    placeholder: "देय तारीख़ चुनें",
  },
  currency: {
    code: "{{code}}",
    label: "करेंसी",
    description: "इनवॉइस की करेंसी",
    placeholder: "कंपनी की करेंसी",
  },
  notes: {
    label: "नोट्स",
    description: "इनवॉइस पर दिखने वाले वैकल्पिक नोट्स",
    placeholder: "जैसे पेमेंट शर्तें: 30 दिन",
  },
  supplyDate: {
    label: "आपूर्ति की तारीख़",
    description: "वह दिन जब सामान या सेवाएँ दी गईं। डिफ़ॉल्ट जारी करने की तारीख़।",
  },
  vatTreatment: {
    label: "VAT ट्रीटमेंट",
    description:
      "घरेलू VAT, रिवर्स चार्ज या छूट। रिवर्स चार्ज और EU आपूर्ति के लिए ग्राहक की VAT ID चाहिए।",
    options: {
      DOMESTIC: "VAT के साथ घरेलू बिक्री",
      REVERSE_CHARGE_DOMESTIC: "घरेलू रिवर्स चार्ज",
      EU_SERVICES_REVERSE_CHARGE: "EU के व्यवसाय को सेवाएँ (रिवर्स चार्ज)",
      EU_GOODS_EXEMPT: "EU के व्यवसाय को सामान (छूट)",
      EU_TRIANGULAR: "त्रिकोणीय ईयू लेन-देन (मध्यस्थ खरीदार)",
      EXPORT_EXEMPT: "EU के बाहर निर्यात (छूट)",
      SERVICES_OUTSIDE_EU: "EU के बाहर के ग्राहकों को सेवाएँ (यहाँ VAT नहीं)",
      EXEMPT: "VAT से छूट प्राप्त आपूर्ति",
    },
  },
};
