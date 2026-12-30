import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    sales: "सेल्स",
    commission: "कमीशन",
  },
  enums: {
    basis: {
      invoiced: "इनवॉइस बनने पर",
      paid: "पेमेंट मिलने पर",
    },
    source: {
      opportunity: "CRM अवसर का ज़िम्मेदार व्यक्ति",
      salesOrder: "सेल्स ऑर्डर बनाने वाला",
      none: "कोई सेल्सपर्सन नहीं",
    },
    action: {
      save: "प्लान सेव करें",
      remove: "प्लान हटाएं",
    },
  },
  report: {
    title: "सेल्स कमीशन",
    titleShort: "कमीशन",
    description:
      "किसी अवधि में हर सेल्सपर्सन ने कितना कमाया: इनवॉइस से नेट बिक्री, रिटर्न के क्रेडिट नोट घटाकर, उसकी कमीशन दर से गुणा।",
    submit: "कमीशन निकालें",
    success: "कमीशन की गणना हो गई",
    howItWorks:
      "सेल्सपर्सन वह है जो CRM अवसर का ज़िम्मेदार है, नहीं तो जिसने सेल्स ऑर्डर बनाया। क्रेडिट नोट जिस महीने जारी होता है, उसी महीने मूल सेल्सपर्सन का कमीशन घटाता है। सभी रकम VAT के बिना हैं।",
    ownOnly: "आपको सिर्फ़ अपना कमीशन दिखता है।",
    unattributedNote:
      "{{count}} इनवॉइस का कोई सेल्सपर्सन नहीं है। सेल्सपर्सन जोड़ने के लिए इन्हें CRM अवसर या सेल्स ऑर्डर से बनाएं।",
    withoutPlanNote:
      "{{count}} सेल्सपर्सन के पास न कमीशन प्लान है, न कंपनी का डिफ़ॉल्ट। उनका कमीशन 0 दिखता है।",
    noSales: "इस अवधि में कोई इनवॉइस या क्रेडिट नोट नहीं है।",
    unattributed: "कोई सेल्सपर्सन नहीं",
    noPlan: "कोई प्लान नहीं",
    creditNote: "क्रेडिट नोट",
  },
  plan: {
    title: "कमीशन प्लान",
    titleShort: "प्लान",
    description:
      "किसी सेल्सपर्सन की कमीशन दर तय करें, या उन सबके लिए कंपनी का डिफ़ॉल्ट जिनका अपना प्लान नहीं है।",
    submit: "सेव करें",
    success: "कमीशन प्लान अपडेट हो गए",
    companyDefault: "कंपनी का डिफ़ॉल्ट",
    noPlans: "अभी कोई कमीशन प्लान नहीं है।",
    everyone: "जिनकी अपनी दर नहीं है, वे सभी",
  },
  fields: {
    currency: "करेंसी",
    invoiceCount: "चालानों की संख्या",
    creditNoteCount: "क्रेडिट नोट की संख्या",
    plan: "कमीशन योजना",
    companyId: "कंपनी",
    from: "से",
    fromHelp: "ख़ाली: इस महीने का पहला दिन।",
    to: "तक",
    reportCompanyName: "कंपनी",
    ownOnly: "सिर्फ़ अपना कमीशन",
    salespeople: "सेल्सपर्सन के हिसाब से कमीशन",
    totals: "कुल",
    unattributedCount: "बिना सेल्सपर्सन वाले इनवॉइस",
    withoutPlanCount: "बिना प्लान वाले सेल्सपर्सन",
    documents: "इनवॉइस और क्रेडिट नोट",
    salesperson: "सेल्सपर्सन",
    salespersonUserId: "सेल्सपर्सन (यूज़र ID)",
    salespersonHelp:
      "इस कंपनी का सदस्य। ख़ाली: उन सबके लिए कंपनी का डिफ़ॉल्ट जिनका अपना प्लान नहीं है।",
    action: "कार्रवाई",
    ratePercent: "दर",
    ratePercentHelp: "नेट बिक्री (VAT के बिना) का प्रतिशत, 0 से 100।",
    basis: "कब मिलता है",
    basisHelp:
      "इनवॉइस बनने पर: इनवॉइस की तारीख़ वाले महीने में गिना जाता है। पेमेंट मिलने पर: उस महीने में गिना जाता है जब इनवॉइस का पूरा भुगतान हो जाता है।",
    plans: "कमीशन प्लान",
    updatedAt: "आख़िरी बदलाव",
    invoicedNet: "इनवॉइस किया गया (नेट)",
    creditedNet: "क्रेडिट नोट (नेट)",
    commissionBase: "कमीशन का आधार",
    commission: "कमीशन",
    invoiceNumber: "नंबर",
    invoiceDate: "तारीख़",
    paidDate: "भुगतान",
    source: "किसके आधार पर तय",
    net: "नेट",
  },
  errors: {
    validation: {
      title: "इनपुट जांचें",
      description: "कुछ वैल्यू छूटी हैं या गलत हैं।",
    },
    network: {
      title: "कनेक्शन की समस्या",
      description: "रिक्वेस्ट सर्वर तक नहीं पहुंची। फिर से कोशिश करें।",
    },
    unauthorized: {
      title: "साइन इन ज़रूरी है",
      description: "कमीशन देखने के लिए साइन इन करें।",
    },
    forbidden: {
      title: "एक्सेस नहीं है",
      description: "इस कंपनी में आपकी भूमिका इसकी अनुमति नहीं देती।",
    },
    notFound: {
      title: "नहीं मिला",
      description: "यह कंपनी यहां मौजूद नहीं है।",
    },
    server: {
      title: "सर्वर त्रुटि",
      description: "गणना नहीं हो पाई। बाद में फिर कोशिश करें।",
    },
    unknown: {
      title: "अनपेक्षित त्रुटि",
      description: "कुछ गड़बड़ हो गई। फिर से कोशिश करें।",
    },
    unsavedChanges: {
      title: "बदलाव सेव नहीं हुए",
      description: "पहले अपने बदलाव सेव करें या हटा दें।",
    },
    conflict: {
      title: "टकराव",
      description: "किसी और ने इसे उसी समय बदल दिया। पेज रीलोड करके फिर कोशिश करें।",
    },
    invalidRange: "आख़िरी तारीख़ शुरुआती तारीख़ से पहले है।",
    rateRequired: "प्लान सेव करने के लिए दर डालें।",
    notMember: "यह व्यक्ति कंपनी का सक्रिय सदस्य नहीं है।",
  },
};
