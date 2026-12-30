import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  group: {
    title: "समूह की कीमतें बदलें",
    category: "उत्पाद समूह",
    percent: "कीमत में बदलाव",
    hint: "कीमतें 5% बढ़ाने के लिए 5 भरें। घटाने के लिए पहले माइनस लगाएँ।",
    apply: "बिक्री की कीमतें बदलें",
    saved: "{{count}} उत्पादों की कीमतें {{change}} बदली गईं।",
    view: "इस समूह के उत्पाद देखें",
    categoryError: "ऐसा समूह चुनें जिसमें इस कंपनी के उत्पाद हों।",
    percentError: "−100 से अधिक और 1000 तक का प्रतिशत भरें। शून्य से कीमत नहीं बदलती।",
    scope:
      "समूह की बिक्री कीमतें बदलेंगी। पुराने बिक्री दस्तावेज़ों की कीमतें और मूल्य सूचियों के नियम बने रहेंगे।",
    preview: "नई कीमतें जाँचें",
    before: "मौजूदा कीमत",
    after: "नई कीमत",
    example: "{{before}} → {{after}}",
  },
  tags: {
    products: "प्रोडक्ट",
  },
  enums: {
    productType: {
      service: "सर्विस",
      physical: "फ़िज़िकल",
      digital: "डिजिटल",
    },
  },
  title: "चुने गए प्रोडक्ट बदलें",
  titleShort: "प्रोडक्ट बदलें",
  description:
    "कई प्रोडक्ट में एक साथ एक फ़ील्ड सेट करें: टाइप, कैटेगरी, एक्टिव, यूनिट, करेंसी या टैक्स रेट।",
  success: {
    title: "प्रोडक्ट अपडेट हो गए",
    description: "हर चुने गए प्रोडक्ट के आगे दिखता है कि वह बदला या नहीं।",
  },
  fields: {
    ids: "प्रोडक्ट",
    type: "टाइप",
    categoryId: "कैटेगरी",
    isActive: "एक्टिव",
    isActiveHint: "इनएक्टिव प्रोडक्ट पुराने डॉक्यूमेंट पर बने रहते हैं, पर नए में नहीं दिखते।",
    unit: "यूनिट",
    unitPlaceholder: "जैसे पीस, घंटा, kg",
    currency: "करेंसी",
    defaultTaxRate: "डिफ़ॉल्ट टैक्स रेट",
    defaultTaxRateHint: "भिन्न के रूप में: 0.2 का मतलब 20 %।",
  },
  response: {
    updated: "बदले गए",
    failed: "नहीं बदले",
    results: "हर प्रोडक्ट का नतीजा",
  },
  errors: {
    noChange: "बदलने के लिए एक फ़ील्ड चुनें।",
    validation: {
      title: "वैल्यू जाँचें",
      description: "वैल्यू नहीं है या उसका फ़ॉर्मैट गलत है।",
    },
    network: {
      title: "कनेक्शन नहीं है",
      description: "सर्वर से कनेक्ट नहीं हो पाया। फिर से कोशिश करें।",
    },
    unauthorized: {
      title: "पहले साइन इन करें",
      description: "प्रोडक्ट किसी अकाउंट के होते हैं।",
    },
    forbidden: {
      title: "अनुमति नहीं है",
      description: "कंपनी के प्रोडक्ट बदलने के लिए एडमिन अधिकार चाहिए।",
    },
    notFound: { title: "नहीं मिला", description: "कुछ प्रोडक्ट मौजूद नहीं हैं।" },
    server: {
      title: "सर्वर एरर",
      description: "हमारी तरफ़ कुछ गड़बड़ हुई। फिर से कोशिश करें।",
    },
    unknown: {
      title: "अनपेक्षित एरर",
      description: "फिर से कोशिश करें या पेज रीलोड करें।",
    },
    unsavedChanges: {
      title: "बिना सेव किए बदलाव",
      description: "पहले अपने बदलाव सेव करें या हटाएँ।",
    },
    conflict: {
      title: "टकराव",
      description: "कोई दूसरा बदलाव पहले हो गया। पेज रीलोड करके फिर कोशिश करें।",
    },
  },
};
