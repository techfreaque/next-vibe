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
    update: "अपडेट",
    management: "प्रबंधन",
  },
  patch: {
    logo: {
      label: "लोगो",
      description:
        "आपके इनवॉइस, क्रेडिट नोट और कोटेशन पर दिखता है। PNG, JPG, WebP या SVG।",
      remove: "लोगो हटाएँ",
      removed: "सेव करने पर लोगो हट जाएगा।",
      notReadable:
        "यह फ़ाइल तस्वीर के रूप में नहीं पढ़ी जा सकी। PNG, JPG, WebP या SVG चुनें।",
    },
    title: "कंपनी अपडेट करें",
    titleShort: "कंपनी अपडेट करें",
    description:
      "आपकी कंपनी का नाम, पता, टैक्स नंबर और लोगो। इन्हें मालिक और एडमिन बदल सकते हैं।",
    companyId: {
      label: "कंपनी ID",
      description: "जिस कंपनी को अपडेट करना है",
    },
    name: {
      label: "कंपनी का नाम",
      description: "कंपनी का कानूनी नाम",
      placeholder: "उदाहरण कंपनी प्रा. लि.",
    },
    type: {
      label: "आप किसे बेचते हैं?",
      description: "बिज़नेस मॉडल",
      placeholder: "किस्म चुनें",
    },
    vatNumber: {
      label: "VAT नंबर",
      description: "VAT पहचान संख्या",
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
      placeholder: "",
    },
    addressLine2: {
      label: "पते की दूसरी पंक्ति",
      description: "मंज़िल, सूट या अतिरिक्त जानकारी",
      placeholder: "",
    },
    postalCode: {
      label: "पिन / पोस्टल कोड",
      description: "पोस्टल या पिन कोड",
      placeholder: "",
    },
    city: {
      label: "शहर",
      description: "शहर या कस्बा",
      placeholder: "",
    },
    region: {
      label: "राज्य या क्षेत्र",
      description: "वैकल्पिक राज्य या क्षेत्र",
      placeholder: "",
    },
    country: {
      label: "देश",
      description: "पंजीकरण का देश",
      placeholder: "देश चुनें",
    },
    currency: {
      label: "डिफ़ॉल्ट करेंसी",
      description: "मुख्य इनवॉइसिंग करेंसी",
      placeholder: "EUR",
    },
    email: {
      label: "कंपनी का ईमेल",
      description: "मुख्य बिज़नेस ईमेल",
      placeholder: "contact@company.com",
    },
    phone: {
      label: "कंपनी का फ़ोन",
      description: "मुख्य बिज़नेस फ़ोन",
      placeholder: "+43 1 234 5678",
    },
    website: {
      label: "वेबसाइट",
      description: "कंपनी की वेबसाइट URL",
      placeholder: "https://company.com",
    },
    errors: {
      unauthorized: {
        title: "साइन इन नहीं है",
        description: "कंपनी का ब्योरा अपडेट करने के लिए साइन इन करें",
      },
      validation: {
        title: "वैलिडेशन एरर",
        description: "फ़ॉर्म जाँचें और फिर कोशिश करें",
      },
      forbidden: {
        title: "एक्सेस नहीं मिला",
        description: "कंपनी का ब्योरा अपडेट करने के लिए एडमिन या मालिक रोल ज़रूरी है",
      },
      server: {
        title: "सर्वर एरर",
        description: "कुछ गड़बड़ हुई। फिर कोशिश करें।",
      },
      unknown: {
        title: "अज्ञात एरर",
        description: "कुछ अनपेक्षित हुआ",
      },
      conflict: {
        title: "टकराव",
        description: "डेटा टकराव",
      },
      network: {
        title: "नेटवर्क एरर",
        description: "कनेक्शन जाँचें और फिर कोशिश करें",
      },
      notFound: {
        title: "कंपनी नहीं मिली",
        description: "यह कंपनी मौजूद नहीं है",
      },
      unsavedChanges: {
        title: "बिना सेव बदलाव",
        description: "आपके बदलाव सेव नहीं हुए हैं",
      },
    },
    success: {
      title: "कंपनी अपडेट हुई",
      description: "कंपनी का ब्योरा सफलतापूर्वक सेव हुआ",
    },
    response: {
      id: "कंपनी ID",
      name: "कंपनी का नाम",
    },
    widget: {
      next: "{{name}} में किए गए बदलाव सहेज लिए गए हैं। आप उन्हें देख सकते हैं या नया बिल बना सकते हैं।",
      back: "वापस",
      successLabel: "कंपनी अपडेट हुई",
      viewCompany: "कंपनी देखें",
    },
  },
};
