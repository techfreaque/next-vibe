import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "स्टॉक",
    warehouse: "गोदाम",
    bins: "भंडारण स्थान",
  },
  list: {
    title: "स्टोरेज की जगहें",
    titleShort: "स्टोरेज की जगहें",
    description: "आपके वेयरहाउस की शेल्फ़ और जगहें, ताकि माल हर किसी को मिल जाए।",
    success: "जगहें लोड हो गईं",
    empty: "अभी कोई जगह नहीं बनी है",
    back: "वापस",
    createAction: "नई जगह",
    statusInactive: "निष्क्रिय",
    emptyHint: "हर शेल्फ़ को A-01 जैसा छोटा कोड दें। फिर बैच वहाँ रखें और आसानी से ढूँढें।",
  },
  create: {
    title: "नई स्टोरेज जगह",
    titleShort: "नई जगह",
    description: "शेल्फ़ को छोटा कोड दें। ज़ोन, गलियारा और शेल्फ़ उसे ढूँढने में मदद करते हैं।",
    success: "जगह बन गई",
    createdNotice: "बिन {{code}} अब वेयरहाउस {{warehouseName}} में तैयार है।",
    submitAction: "जगह बनाएँ",
    sectionTitle: "यह कहाँ है?",
    backToList: "सभी जगहें",
    createAnother: "एक और बनाएँ",
  },
  fields: {
    id: "बिन ID",
    companyId: "कंपनी",
    warehouseId: "वेयरहाउस",
    warehouseName: "वेयरहाउस",
    warehouseCode: "वेयरहाउस कोड",
    code: "कोड",
    zone: "ज़ोन",
    aisle: "गलियारा",
    shelf: "शेल्फ़",
    isActive: "सक्रिय",
    createdAt: "बनाने का समय",
    updatedAt: "अपडेट समय",
    bins: "जगहें",
    total: "कुल",
    location: "स्थान",
    status: "स्थिति",
    search: "खोजें",
  },
  placeholders: {
    code: "जैसे A-01-S2",
    zone: "जैसे Cold Storage",
    aisle: "जैसे Aisle 01",
    shelf: "जैसे Shelf 2B",
  },
  errors: {
    unauthorized: {
      title: "साइन इन आवश्यक है",
      description: "वेयरहाउस बिन एक्सेस करने के लिए साइन इन करें।",
    },
    validation: {
      title: "अमान्य बिन विवरण",
      description: "वेयरहाउस चयन और बिन कोड की जाँच करें।",
    },
    forbidden: {
      title: "एक्सेस अस्वीकृत",
      description: "आपको इस कंपनी के बिन प्रबंधित करने की अनुमति नहीं है।",
    },
    notFound: {
      title: "नहीं मिला",
      description: "अनुरोधित वेयरहाउस या बिन नहीं मिला।",
    },
    conflict: {
      title: "डुप्लिकेट बिन कोड",
      description: "चुने गए वेयरहाउस में इस कोड वाला बिन पहले से मौजूद है।",
    },
    server: {
      title: "सर्वर त्रुटि",
      description: "अभी वेयरहाउस बिन प्रोसेस नहीं किए जा सके।",
    },
    unknown: {
      title: "अप्रत्याशित त्रुटि",
      description: "बिन प्रोसेस करते समय एक अप्रत्याशित त्रुटि हुई।",
    },
    network: {
      title: "नेटवर्क त्रुटि",
      description: "वेयरहाउस बिन लोड करते समय कनेक्शन बाधित हो गया।",
    },
    unsavedChanges: {
      title: "सहेजे न गए बदलाव",
      description: "इस बिन फ़ॉर्म में आपके बदलाव सहेजे नहीं गए हैं।",
    },
  },
};
