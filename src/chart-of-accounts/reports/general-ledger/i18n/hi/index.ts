import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "जनरल लेजर",
  titleShort: "जनरल लेजर",
  description:
    "हर खाता उसके प्रारंभिक शेष, हर प्रविष्टि और उसके स्रोत दस्तावेज़ तथा अंतिम शेष के साथ।",
  tag: "जनरल लेजर",
  company: {
    label: "कंपनी",
    description: "वह कंपनी जिसकी बही आप देखना चाहते हैं।",
    placeholder: "कंपनी चुनें",
  },
  currency: {
    label: "मुद्रा",
    description:
      "कंपनी की मुद्रा के लिए खाली छोड़ें। मुद्रा कोड देने पर सिर्फ़ उसी मुद्रा की प्रविष्टियाँ दिखेंगी।",
  },
  dateFrom: {
    label: "से",
    description: "अवधि का पहला दिन।",
  },
  dateTo: {
    label: "तक",
    description: "अवधि का आख़िरी दिन।",
  },
  accountCodeFrom: {
    label: "खाता संख्या से",
    description: "रिपोर्ट में सबसे छोटी खाता संख्या।",
  },
  accountCodeTo: {
    label: "खाता संख्या तक",
    description: "रिपोर्ट में सबसे बड़ी खाता संख्या।",
  },
  accountType: {
    label: "खाते का प्रकार",
    description: "सिर्फ़ परिसंपत्ति, देयता, पूँजी, आय या व्यय दिखाएँ।",
  },
  accountTypes: {
    ASSET: "परिसंपत्तियाँ",
    LIABILITY: "देयताएँ",
    EQUITY: "पूँजी",
    REVENUE: "आय",
    EXPENSE: "व्यय",
  },
  page: {
    label: "पेज",
  },
  pageSize: {
    label: "हर पेज पर खाते",
    description: "एक पेज पर कितने खाते, हर खाता अपनी सभी प्रविष्टियों के साथ।",
  },
  columns: {
    code: "खाता सं.",
    account: "खाता",
    opening: "प्रारंभिक शेष",
    debit: "नामे",
    credit: "जमा",
    closing: "अंतिम शेष",
    date: "तारीख़",
    entry: "प्रविष्टि",
    source: "स्रोत दस्तावेज़",
    partner: "पार्टी",
    description: "विवरण",
    balance: "शेष",
  },
  totals: {
    accounts: "खाते",
    debits: "कुल नामे",
    credits: "कुल जमा",
    balanced: "नामे और जमा बराबर",
  },
  widget: {
    back: "वापस",
    selectCompany: "जनरल लेजर खोलने के लिए कंपनी चुनें।",
    loading: "जनरल लेजर लोड हो रहा है",
    empty: "इस अवधि में न कोई प्रविष्टि है, न कोई शेष।",
    noLines: "इस अवधि में कोई प्रविष्टि नहीं",
    openingRow: "प्रारंभिक शेष",
    closingRow: "अंतिम शेष",
    periodTotal: "अवधि का योग",
    balanced: "इस अवधि में नामे और जमा बराबर हैं।",
    unbalanced: "नामे और जमा में {{amount}} का अंतर है।",
    pageInfo: "{{total}} में से खाते {{from}} से {{to}}",
    previous: "पिछले खाते",
    next: "अगले खाते",
    openEntry: "प्रविष्टि {{entry}} खोलें",
    openSource: "स्रोत दस्तावेज़ खोलें",
    downloadCsv: "CSV डाउनलोड करें",
    copyCsv: "CSV कॉपी करें",
    copiedCsv: "CSV कॉपी हो गया",
    copyFailed: "कॉपी नहीं हो सका",
    mixedCurrency:
      "कुछ प्रविष्टियाँ कई मुद्राओं में हैं और कंपनी की मुद्रा में उनका मूल्य नहीं है। एक मुद्रा चुनें।",
  },
  success: {
    title: "जनरल लेजर तैयार है",
    description: "चुनी गई अवधि की प्रविष्टियाँ और शेष लोड हो गए।",
  },
  errors: {
    validation: {
      title: "फ़िल्टर जाँचें",
      description: "कंपनी और सही अवधि चुनें।",
    },
    unauthorized: {
      title: "साइन इन करें",
      description: "जनरल लेजर देखने के लिए साइन इन करें।",
    },
    forbidden: {
      title: "पहुँच नहीं",
      description: "आपके पास इस कंपनी की बही की पहुँच नहीं है।",
    },
    notFound: {
      title: "नहीं मिला",
      description: "कंपनी या खाता नहीं मिला।",
    },
    server: {
      title: "जनरल लेजर लोड नहीं हुआ",
      description: "रिपोर्ट फिर से लोड करें।",
    },
    network: {
      title: "कनेक्शन नहीं",
      description: "कनेक्शन जाँचें और फिर कोशिश करें।",
    },
    conflict: {
      title: "कई मुद्राएँ",
      description: "कुछ प्रविष्टियों का कंपनी की मुद्रा में मूल्य नहीं है। एक मुद्रा चुनें।",
    },
    unknown: {
      title: "अनपेक्षित त्रुटि",
      description: "फिर कोशिश करें या सपोर्ट से संपर्क करें।",
    },
    unsavedChanges: {
      title: "बदलाव सेव नहीं हुए",
      description: "जाने से पहले बदलाव सेव करें या छोड़ दें।",
    },
  },
};
