import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "inventory",
    warehouse: "warehouse",
    bins: "bins",
  },
  list: {
    title: "वेयरहाउस बिन",
    titleShort: "बिन",
    description: "प्रत्येक वेयरहाउस के लिए भौतिक स्टोरेज बिन, ज़ोन, गलियारे और शेल्फ़ देखें।",
    success: "वेयरहाउस बिन लोड हो गए",
    empty: "इस दायरे के लिए अभी तक कोई स्टोरेज बिन नहीं बनाया गया है।",
    createAction: "नया बिन",
    back: "वापस",
    allStatuses: "सभी स्थितियाँ",
    activeOnly: "केवल सक्रिय",
    inactiveOnly: "केवल निष्क्रिय",
    pickCompany: "वेयरहाउस बिन देखने के लिए कोई कंपनी चुनें।",
    totalLabel: "कुल बिन",
    activeLabel: "सक्रिय बिन",
    zonesLabel: "अलग ज़ोन",
    statusActive: "सक्रिय",
    statusInactive: "निष्क्रिय",
  },
  create: {
    title: "वेयरहाउस बिन बनाएँ",
    titleShort: "नया बिन",
    description:
      "वैकल्पिक ज़ोन, गलियारा और शेल्फ़ विवरण के साथ स्टोरेज बिन कोड परिभाषित करें।",
    success: "वेयरहाउस बिन बनाया गया",
    createdNotice: "बिन {{code}} अब वेयरहाउस {{warehouseName}} में तैयार है।",
    submitAction: "बिन बनाएँ",
    sectionTitle: "बिन स्थान",
    backToList: "सभी बिन",
    createAnother: "एक और बनाएँ",
  },
  fields: {
    id: "बिन ID",
    companyId: "कंपनी",
    warehouseId: "वेयरहाउस",
    warehouseName: "वेयरहाउस",
    warehouseCode: "वेयरहाउस कोड",
    code: "बिन कोड",
    zone: "ज़ोन",
    aisle: "गलियारा",
    shelf: "शेल्फ़",
    isActive: "सक्रिय",
    createdAt: "बनाने का समय",
    updatedAt: "अपडेट समय",
    bins: "बिन",
    total: "कुल",
    location: "स्थान",
    status: "स्थिति",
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
