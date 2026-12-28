import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "लेखांकन",
    reports: "रिपोर्ट",
    costs: "लागत",
  },
  enums: {
    costBehavior: {
      variable: "परिवर्तनशील लागत",
      fixed: "स्थिर लागत",
      excluded: "शामिल नहीं",
    },
    costClass: {
      direct: "प्रत्यक्ष लागत",
      indirect: "अप्रत्यक्ष लागत",
    },
    choice: {
      automatic: "स्वचालित (खाते के प्रकार से)",
    },
    role: {
      revenue: "राजस्व",
    },
    status: {
      reached: "ब्रेक-ईवन पार",
      notReached: "ब्रेक-ईवन से नीचे",
      noContribution: "परिवर्तनशील लागत पूरा राजस्व खा जाती है",
      noRevenue: "इस अवधि में कोई राजस्व नहीं",
    },
  },
  report: {
    title: "ब्रेक-ईवन और योगदान मार्जिन",
    titleShort: "ब्रेक-ईवन",
    description:
      "कितना राजस्व आपकी स्थिर लागत निकालता है, हर बिक्री कितना जोड़ती है और आप उस रेखा से कितने ऊपर या नीचे हैं।",
    submit: "गणना करें",
    success: "ब्रेक-ईवन की गणना हो गई",
    suggestedNote:
      "{{count}} खाते स्वचालित वर्गीकरण पर हैं। इन्हें जांचें ताकि आंकड़े आपकी असली लागत से मेल खाएं।",
    noMovements: "इस अवधि में राजस्व या खर्च की कोई प्रविष्टि नहीं।",
    accountsTitle: "इस अवधि के खाते",
    automatic: "स्वचालित",
  },
  classify: {
    title: "लागत खाते का वर्गीकरण",
    titleShort: "लागत वर्गीकरण",
    description:
      "तय करें कि खाता परिवर्तनशील, स्थिर या ब्रेक-ईवन से बाहर है, और प्रत्यक्ष लागत है या अप्रत्यक्ष।",
    submit: "वर्गीकरण सहेजें",
    success: "वर्गीकरण सहेजा गया",
    revenueRule:
      "राजस्व खाते या तो गिने जाते हैं या छोड़े जाते हैं, उनका कोई लागत वर्ग नहीं होता।",
  },
  fields: {
    currencyPlaceholder: "कंपनी की मुद्रा",
    moreOptions: "और विकल्प",
    companyId: "कंपनी",
    from: "से",
    to: "तक",
    currency: "मुद्रा",
    currencyHelp: "कंपनी की मुद्रा के लिए खाली छोड़ें।",
    dimensionId: "लागत केंद्र या प्रोजेक्ट",
    dimensionHelp: "केवल इस आयाम को दी गई प्रविष्टियां, उनके हिस्से के अनुसार।",
    unitsSold: "बेची गई इकाइयां",
    unitsSoldHelp:
      "वैकल्पिक। प्रति इकाई राजस्व, परिवर्तनशील लागत और योगदान, और इकाइयों में ब्रेक-ईवन जोड़ता है।",
    accountId: "खाता",
    costBehavior: "लागत का व्यवहार",
    costBehaviorHelp:
      "परिवर्तनशील लागत बिक्री के साथ बढ़ती है (माल, शिपिंग, भुगतान शुल्क)। स्थिर लागत बनी रहती है (किराया, वेतन, सॉफ्टवेयर)। शामिल नहीं: संचालन का हिस्सा नहीं, जैसे आयकर।",
    costClass: "लागत वर्ग",
    costClassHelp:
      "प्रत्यक्ष लागत किसी उत्पाद या काम से जुड़ी होती है। अप्रत्यक्ष लागत कंपनी को चलाती है।",
    reportCompanyName: "कंपनी",
    reportCurrency: "मुद्रा",
    fromResponse: "से",
    toResponse: "तक",
    revenue: "राजस्व",
    variableCosts: "परिवर्तनशील लागत",
    contributionMargin: "योगदान मार्जिन",
    contributionMarginPercent: "योगदान मार्जिन अनुपात",
    fixedCosts: "स्थिर लागत",
    operatingResult: "परिचालन परिणाम",
    breakEvenRevenue: "ब्रेक-ईवन राजस्व",
    marginOfSafety: "सुरक्षा मार्जिन",
    marginOfSafetyPercent: "राजस्व के % में सुरक्षा मार्जिन",
    status: "स्थिति",
    directCosts: "प्रत्यक्ष लागत",
    indirectCosts: "अप्रत्यक्ष लागत",
    excludedNet: "शामिल नहीं (शुद्ध)",
    unclassifiedAccounts: "स्वचालित पर खाते",
    perUnit: "प्रति इकाई",
    revenuePerUnit: "प्रति इकाई राजस्व",
    variableCostPerUnit: "प्रति इकाई परिवर्तनशील लागत",
    contributionPerUnit: "प्रति इकाई योगदान",
    breakEvenUnits: "इकाइयों में ब्रेक-ईवन",
    accounts: "खाते",
    code: "कोड",
    name: "खाता",
    role: "माना गया",
    amount: "राशि",
    account: "खाता",
  },
  errors: {
    validation: {
      title: "इनपुट जांचें",
      description: "कुछ मान गायब हैं या गलत हैं।",
    },
    network: {
      title: "कनेक्शन समस्या",
      description: "अनुरोध सर्वर तक नहीं पहुंचा। फिर से कोशिश करें।",
    },
    unauthorized: {
      title: "साइन इन ज़रूरी",
      description: "लेखांकन टूल के लिए साइन इन करें।",
    },
    forbidden: {
      title: "पहुंच नहीं",
      description: "इस कंपनी में आपकी भूमिका इसकी अनुमति नहीं देती।",
    },
    notFound: {
      title: "नहीं मिला",
      description: "यहां ऐसी कंपनी, खाता या आयाम नहीं है।",
    },
    server: {
      title: "सर्वर त्रुटि",
      description: "गणना विफल रही। बाद में फिर कोशिश करें।",
    },
    unknown: {
      title: "अनपेक्षित त्रुटि",
      description: "कुछ गलत हो गया। फिर से कोशिश करें।",
    },
    unsavedChanges: {
      title: "बिना सहेजे बदलाव",
      description: "पहले अपने बदलाव सहेजें या छोड़ें।",
    },
    conflict: {
      title: "मिली-जुली मुद्राएं",
      description: "कई मुद्राओं में प्रविष्टियां, कंपनी मुद्रा में मूल्य नहीं। एक मुद्रा चुनें।",
    },
    invalidRange: "अंतिम तारीख शुरुआती तारीख से पहले है।",
    selectCompany: "कंपनी चुनें।",
  },
};
