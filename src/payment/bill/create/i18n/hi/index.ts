import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "पेमेंट",
    bill: "बिल",
    ap: "देय खाते",
  },
  post: {
    title: "नया सप्लायर बिल",
    titleShort: "नया सप्लायर बिल",
    description: "बिल की फ़ाइल जोड़ें, सप्लायर चुनें और कुल रकम जाँचें।",
    form: {
      title: "नया सप्लायर बिल",
      description: "आपको मिले बिल का ब्योरा भरें",
    },
    errors: {
      purchaseOrder:
        "यह खरीद ऑर्डर किसी दूसरी कंपनी, सप्लायर या मुद्रा का है, या अभी कन्फ़र्म नहीं हुआ है।",
      purchaseOrderLine: "बिल की एक लाइन किसी दूसरे खरीद ऑर्डर की लाइन से जुड़ी है।",
      vendor: "इस कंपनी का कोई एक्टिव सप्लायर चुनें।",
      supplier: "सप्लायर का नाम लिखें या सप्लायर चुनें।",
      dates: "सही बिल तारीख और देय तारीख डालें।",
      amounts: "लाइन की वैल्यू जाँचें और बिल का कुल योग समर्थित रकम के अंदर रखें।",
      expenseAccount: "इस कंपनी का कोई एक्टिव ख़र्च अकाउंट चुनें।",

      validation: {
        title: "वैलिडेशन एरर",
        description: "सभी फ़ील्ड जाँचें और दोबारा कोशिश करें",
      },
      unauthorized: {
        title: "साइन इन नहीं हैं",
        description: "बिल बनाने के लिए साइन इन करें",
      },
      forbidden: {
        title: "एक्सेस नहीं मिला",
        description: "आपके पास Accountant या Admin रोल होना चाहिए",
      },
      conflict: {
        title: "टकराव",
        description:
          "इस सप्लायर और इनवॉइस नंबर का बिल पहले से है। नया बनाने से पहले मौजूदा बिल देखिए।",
      },
      server: {
        title: "सर्वर एरर",
        description: "बिल नहीं बन सका। दोबारा कोशिश करें।",
      },
      unknown: {
        title: "अज्ञात एरर",
        description: "कोई अनपेक्षित एरर आया",
      },
      network: {
        title: "नेटवर्क एरर",
        description: "अपना कनेक्शन जाँचें और दोबारा कोशिश करें",
      },
      notFound: { title: "नहीं मिला", description: "रिसोर्स नहीं मिला" },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "आपके बदलाव सेव नहीं हुए हैं",
      },
    },
    success: {
      title: "बिल बन गया",
      description: "सप्लायर बिल दर्ज हो गया",
    },
    widget: {
      more: "और विकल्प",
      original: "बिल की फ़ाइल (ज़रूरी नहीं)",
      chooseOriginal: "फ़ाइल या फ़ोटो चुनें",
      replaceOriginal: "दूसरी फ़ाइल चुनें",
      viewOriginal: "बिल की फ़ाइल देखें",
      originalHint:
        "{{size}} एमबी तक की PDF, XML, JPG या PNG यहाँ छोड़ें या नीचे बिल भरें।",
      originalError:
        "सही नाम वाली, {{size}} एमबी तक की PDF, XML, JPG या PNG चुनें।",
      removeOriginal: "फ़ाइल हटाएँ",
      originalNumber: "फ़ाइल को बिल के साथ सहेजने के लिए बिल नंबर भरें।",
      linePlaceholder: "आपने क्या खरीदा?",
      supplierMissing: "चुनें कि यह बिल किसने भेजा।",
      supplier: "सप्लायर",
      dates: "तारीखें और करेंसी",
      items: "बिल लाइनें",
      itemsDescription: "वैकल्पिक लाइनें। VAT दर 0 से 1 के बीच दशमलव में डालें।",
      itemsHint: "इस बिल की वस्तुएँ या सेवाएँ जोड़ें।",
      item: "विवरण",
      quantity: "मात्रा",
      unitPrice: "कर से पहले प्रति इकाई कीमत",
      category: "यह खर्च किस लिए था?",
      categoryPlaceholder: "श्रेणी चुनें (वैकल्पिक)",
      manualTaxRate: "दूसरी दर",
      taxRate: "VAT %",
      lineTotal: "लाइन का योग",
      addItem: "लाइन जोड़ें",
      removeItem: "लाइन हटाएँ",
      supplierTotalReview:
        "इस योग को सप्लायर के इनवॉइस से मिलाइए। अलग हो तो सेव करने से पहले मूल दस्तावेज़ देख लें।",
      summary: "बिल का सारांश",
      net: "नेट",
      tax: "VAT",
      total: "कुल",
      chooseVendor: "सप्लायर चुनें",
      vendorSource: "सप्लायर डायरेक्टरी से",
      terms: "सप्लायर की शर्तें इस्तेमाल करें",
      manualVendor: "सप्लायर हाथ से भरें",
      selectCompanyFirst: "डायरेक्टरी सप्लायर चुनने से पहले कंपनी चुनें।",

      back: "वापस",
      submit: "ड्राफ़्ट सेव करें",
      viewButton: "बिल देखें",
      addAnotherButton: "एक और जोड़ें",
    },
    response: {
      id: "बिल ID",
      companyId: "कंपनी ID",
      supplierName: "सप्लायर",
      billNumber: "बिल नंबर",
      billDate: "बिल तारीख",
      dueDate: "देय तारीख",
      currency: "करेंसी",
      subtotal: "सबटोटल",
      taxAmount: "टैक्स",
      total: "कुल",
      status: "स्टेटस",
      createdAt: "बनाया गया",
      updatedAt: "अपडेट किया गया",
    },
  },
  enums: {
    billStatus: {
      DRAFT: "ड्राफ़्ट",
      RECEIVED: "प्राप्त",
      APPROVED: "मंज़ूर",
      PAID: "चुकाया गया",
      DISPUTED: "विवादित",
      VOIDED: "रद्द",
    },
  },
  companyId: {
    label: "कंपनी",
    description: "वो कंपनी जिसे ये बिल मिल रहा है",
    placeholder: "कंपनी UUID",
  },
  purchaseOrderId: {
    label: "खरीद ऑर्डर",
    description: "बिल को ऑर्डर से जोड़ें ताकि मिले हुए माल से उसका मिलान हो सके।",
  },
  vendorId: {
    label: "सप्लायर चुनें",
    description: "सप्लायर डायरेक्टरी से",
  },
  supplierName: {
    label: "सप्लायर का नाम",
    description: "उस सप्लायर का नाम जिसने ये बिल भेजा",
    placeholder: "उदाहरण कंपनी प्रा. लि.",
  },
  supplierVatNumber: {
    label: "सप्लायर का VAT नंबर",
    description: "सप्लायर का VAT/टैक्स पहचान नंबर",
    placeholder: "DE123456789",
  },
  billNumber: {
    label: "बिल नंबर",
    description: "सप्लायर के इनवॉइस/बिल का रेफ़रेंस नंबर",
    placeholder: "INV-2024-001",
  },
  billDate: {
    label: "बिल तारीख",
    description: "बिल जारी होने की तारीख",
    placeholder: "बिल तारीख चुनें",
  },
  dueDate: {
    label: "देय तारीख",
    description: "भुगतान की देय तारीख",
    placeholder: "तारीख चुनें",
  },
  currency: {
    code: "{{code}}",
    label: "करेंसी",
    description: "बिल की करेंसी",
    placeholder: "EUR",
  },
  notes: {
    label: "नोट्स",
    description: "इस बिल के बारे में आंतरिक नोट्स",
    placeholder: "वैकल्पिक नोट्स",
  },
};
