import { translations as companyTranslations } from "@/companies/i18n/hi";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    companyType: companyTranslations.enums.companyType,
    companyMemberRole: {
      owner: "ओनर",
      admin: "एडमिन",
      member: "मेंबर",
      accountant: "अकाउंटेंट",
      viewer: "व्यूअर",
    },
  },
  tags: {
    companies: "कंपनियाँ",
    create: "बनाएँ",
  },
  post: {
    title: "कंपनी बनाएँ",
    titleShort: "नई कंपनी",
    description: "नई कंपनी रजिस्टर करें। आप अपने आप उसके ओनर बन जाते हैं।",
    name: {
      label: "कंपनी का नाम",
      description: "कंपनी का कानूनी नाम",
      placeholder: "उदाहरण कंपनी प्रा. लि.",
    },
    type: {
      label: "आप किसे बेचते हैं?",
      description: "बिज़नेस मॉडल (B2B, B2C या व्यक्तिगत)",
      placeholder: "टाइप चुनें",
    },
    vatNumber: {
      label: "VAT नंबर",
      description: "टैक्स के लिए VAT पहचान नंबर",
      placeholder: "DE123456789",
    },
    sections: {
      additional: "कंपनी की अन्य जानकारी",
      identity: "कानूनी और टैक्स पहचान",
      address: "कंपनी का पता",
      contact: "संपर्क जानकारी",
    },
    taxId: {
      label: "टैक्स आईडी",
      description: "राष्ट्रीय कर पहचान संख्या",
      placeholder: "123/456/78901",
    },
    registrationNumber: {
      label: "रजिस्ट्रेशन नंबर",
      description: "कंपनी रजिस्टर या पंजीकरण संख्या",
      placeholder: "HRB 12345",
    },
    fiscalYearStart: {
      label: "वित्तीय वर्ष की शुरुआत",
      description: "अकाउंटिंग वर्ष का पहला महीना",
      placeholder: "जनवरी",
    },
    addressLine1: {
      label: "सड़क और मकान नंबर",
      description: "इनवॉइस और रिपोर्ट के लिए कंपनी का पता",
      placeholder: "12 एमजी रोड",
    },
    addressLine2: {
      label: "पते की दूसरी पंक्ति",
      description: "मंज़िल, सूट या अतिरिक्त जानकारी",
      placeholder: "मंज़िल 4B",
    },
    postalCode: {
      label: "पिन / पोस्टल कोड",
      description: "पोस्टल या पिन कोड",
      placeholder: "10115",
    },
    city: {
      label: "शहर",
      description: "शहर या कस्बा",
      placeholder: "बर्लिन",
    },
    region: {
      label: "राज्य या क्षेत्र",
      description: "वैकल्पिक राज्य या क्षेत्र",
      placeholder: "बवेरिया",
    },
    country: {
      label: "देश",
      description: "वो देश जहाँ कंपनी रजिस्टर है",
      placeholder: "देश चुनें",
    },
    currency: {
      label: "डिफ़ॉल्ट करेंसी",
      description: "इनवॉइसिंग की मुख्य करेंसी",
      placeholder: "EUR",
    },
    email: {
      label: "कंपनी का ईमेल",
      description: "मुख्य बिज़नेस ईमेल पता",
      placeholder: "contact@company.com",
    },
    phone: {
      label: "कंपनी का फ़ोन",
      description: "मुख्य बिज़नेस फ़ोन नंबर",
      placeholder: "+43 1 234 5678",
    },
    website: {
      label: "वेबसाइट",
      description: "कंपनी की वेबसाइट URL",
      placeholder: "https://company.com",
    },
    errors: {
      validation: {
        title: "वैलिडेशन एरर",
        description: "फ़ॉर्म की फ़ील्ड जाँचें और दोबारा कोशिश करें",
      },
      unauthorized: {
        title: "साइन इन नहीं हैं",
        description: "कंपनी बनाने के लिए साइन इन करें",
      },
      forbidden: {
        title: "अनुमति नहीं",
        description: "आपके पास कंपनी बनाने की अनुमति नहीं है",
      },
      conflict: {
        title: "पहले से मौजूद",
        description: "इस नाम की कंपनी पहले से मौजूद है",
      },
      server: {
        title: "सर्वर एरर",
        description: "रिक्वेस्ट फ़ेल हुई। दोबारा कोशिश करें।",
      },
      unknown: {
        title: "अज्ञात एरर",
        description: "कोई अनपेक्षित एरर आया",
      },
      network: {
        title: "नेटवर्क एरर",
        description: "अपना कनेक्शन जाँचें और दोबारा कोशिश करें",
      },
      notFound: {
        title: "नहीं मिला",
        description: "रिसोर्स नहीं मिला",
      },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "आपके बदलाव सेव नहीं हुए हैं",
      },
    },
    success: {
      title: "कंपनी बन गई",
      description: "आपकी कंपनी तैयार है। शुरू करने के लिए मेंबर जोड़ें।",
    },
    response: {
      id: "कंपनी ID",
      name: "कंपनी का नाम",
    },
    widget: {
      next: "{{name}} सहेज ली गई है। बैंक में मौजूद रकम दर्ज करने और बिल बनाने के लिए बहीखाता तैयार करें।",
      setupAccounting: "अकाउंटिंग सेट अप करें",
      viewCompany: "कंपनी देखें",
      back: "लिस्ट पर वापस",
    },
  },
};
