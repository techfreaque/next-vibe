import { translations as companyTranslations } from "@/companies/i18n/hi";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    companyType: companyTranslations.enums.companyType,
    companyMemberRole: {
      owner: "मालिक",
      admin: "एडमिन",
      member: "सदस्य",
      accountant: "अकाउंटेंट",
      viewer: "दर्शक",
    },
  },
  tags: {
    companies: "कंपनियाँ",
    get: "लाएँ",
  },
  get: {
    title: "कंपनी प्रोफ़ाइल",
    titleShort: "कंपनी प्रोफ़ाइल",
    description: "कंपनी की जानकारी देखें",
    companyId: {
      label: "कंपनी ID",
      description: "जो कंपनी देखनी है",
    },
    errors: {
      validation: {
        title: "वैलिडेशन एरर",
        description: "कंपनी ID गलत है",
      },
      unauthorized: {
        title: "साइन इन नहीं है",
        description: "कंपनी का ब्योरा देखने के लिए साइन इन करें",
      },
      forbidden: {
        title: "एक्सेस नहीं मिला",
        description: "आप इस कंपनी के सदस्य नहीं हैं",
      },
      conflict: {
        title: "टकराव",
        description: "डेटा टकराव",
      },
      server: {
        title: "सर्वर एरर",
        description: "रिक्वेस्ट फ़ेल हुई। फिर कोशिश करें।",
      },
      unknown: {
        title: "अनजान एरर",
        description: "अप्रत्याशित एरर आई",
      },
      network: {
        title: "नेटवर्क एरर",
        description: "अपना कनेक्शन जाँचें और फिर कोशिश करें",
      },
      notFound: {
        title: "कंपनी नहीं मिली",
        description: "यह कंपनी मौजूद नहीं है या आपका एक्सेस चला गया है",
      },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "आपके बदलाव सेव नहीं हुए हैं",
      },
    },
    success: {
      title: "कंपनी लोड हुई",
      description: "कंपनी का ब्योरा मिल गया",
    },
    widget: {
      nextInvoiceSequence: "अगली इनवॉइस का अनुमानित नंबर",
      address: "पता",
      addressMissing: "दर्ज नहीं है। आपके इनवॉइस पर यह होना ज़रूरी है।",
      taxNumberMissing: "दर्ज नहीं है। आपके इनवॉइस पर यह या VAT नंबर होना ज़रूरी है।",
      addTaxNumber: "टैक्स नंबर जोड़ें",
      addAddress: "पता जोड़ें",
      bankAccount: "बैंक खाता",
      bankAccountMissing: "कोई बैंक खाता सेव नहीं है",
      addBankAccount: "बैंक खाता जोड़ें",
      activeMembers: "सक्रिय सदस्य",
      backToList: "कंपनियाँ",
      type: "ग्राहक का प्रकार",
      loadFailed: "यह कंपनी लोड नहीं हो सकी",
      retry: "फिर कोशिश करें",
      related: "इस कंपनी में काम करें",
      setupAccounting: "अकाउंटिंग सेट अप करें",
      back: "वापस",
      loading: "कंपनी लोड हो रही है...",
      edit: "एडिट करें",
      members: "टीम",
      invite: "सदस्य को आमंत्रित करें",
      chartOfAccounts: "चार्ट ऑफ़ अकाउंट्स",
      viewInvoices: "इनवॉइस देखें",
      viewTerminals: "POS टर्मिनल देखें",
      active: "सक्रिय",
      inactive: "निष्क्रिय",
      country: "देश",
      currency: "करेंसी",
      vatNumber: "VAT नंबर",
      taxId: "टैक्स नंबर",
      registrationNumber: "रजिस्ट्रेशन नंबर",
      fiscalYearStart: "वित्तीय वर्ष शुरू",
      email: "ईमेल",
      phone: "फ़ोन",
      website: "वेबसाइट",
      createdAt: "बनाया गया",
      actions: "कार्रवाइयाँ",
      modules: {
        accounting: {
          label: "अकाउंटिंग",
        },
        invoices: {
          label: "इनवॉइस",
        },
        estimates: {
          label: "एस्टिमेट",
        },
        bills: {
          label: "आपूर्तिकर्ताओं के बिल",
        },
        pos: {
          label: "पॉइंट ऑफ़ सेल",
        },
        purchasing: {
          label: "ख़रीद",
        },
        inventory: {
          label: "इन्वेंट्री",
        },
        team: {
          label: "टीम",
        },
        tax: {
          label: "टैक्स और VAT",
        },
        bank: {
          label: "बैंक मिलान",
        },
        paymentSettings: {
          label: "पेमेंट सेटिंग्स",
        },
      },
      change: "बदलें",
      changeAddress: "पता बदलें",
      changeTaxNumber: "टैक्स नंबर बदलें",
      changeBankAccount: "बैंक खाता बदलें",
    },
  },
};
