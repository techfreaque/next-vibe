import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    tax: "टैक्स",
    vat: "VAT",
    oss: "OSS",
    withholding: "विदहोल्डिंग टैक्स",
  },
  enums: {
    scheme: {
      union: "यूनियन स्कीम (OSS)",
      nonUnion: "नॉन-यूनियन स्कीम (OSS)",
      import: "इंपोर्ट स्कीम (IOSS)",
    },
    incomeType: {
      dividends: "डिविडेंड",
      interest: "ब्याज",
      royalties: "रॉयल्टी और लाइसेंस",
      services: "अनिवासियों की सेवाएं",
      other: "अन्य आय",
    },
    direction: {
      withheld: "हमने टैक्स काटा",
      suffered: "हमारा टैक्स काटा गया",
    },
    basis: {
      statutory: "कानूनी दर",
      treaty: "संधि दर",
      exempt: "छूट प्राप्त",
      manual: "हाथ से भरी दर",
    },
    status: {
      open: "बाकी",
      remitted: "टैक्स ऑफिस में जमा",
      credited: "हमारे रिटर्न में क्रेडिट लिया",
      cancelled: "रद्द",
    },
    exclusion: {
      domestic: "घरेलू बिक्री",
      b2b: "VAT ID वाला बिज़नेस ग्राहक",
      outsideScheme: "इस स्कीम में शामिल नहीं",
      notTaxed: "VAT नहीं लगा",
      noCountry: "ग्राहक का देश नहीं भरा",
    },
  },
  fields: {
    companyId: "कंपनी",
    scheme: "स्कीम",
    period: "अवधि",
    periodHelp: "तिमाही, जैसे 2026-Q3। इंपोर्ट स्कीम में महीना, जैसे 2026-10।",
    country: "सदस्य देश",
    rate: "VAT दर",
    standardRate: "वहां की मानक दर",
    documents: "दस्तावेज़",
    net: "टैक्स योग्य राशि",
    vat: "VAT",
    rows: "बिक्री",
    corrections: "पिछली अवधियों के सुधार",
    correctedPeriod: "सुधार करता है",
    excluded: "शामिल नहीं",
    threshold: "EU सीमा",
    thresholdExceeded: "EUR 10,000 की सीमा से ऊपर",
    csv: "एक्सपोर्ट (CSV)",
    legalBasis: "कानूनी आधार",
    totalVat: "देय VAT",
    direction: "प्रकार",
    counterparty: "पाने वाला या भुगतान करने वाला",
    payeeName: "किसे भुगतान किया, या किसने आपको किया",
    counterpartyCountry: "निवास का देश",
    counterpartyCountryHelp:
      "दूसरा पक्ष कर के लिए किस देश का निवासी है, जैसे US या CZ।",
    incomeType: "आय का प्रकार",
    paymentDate: "भुगतान की तारीख",
    currency: "मुद्रा",
    gross: "कुल राशि",
    treatyRatePercent: "संधि दर (%)",
    treatyRateHelp: "सिर्फ़ तब, जब पाने वाले के पास वैध टैक्स रेज़िडेंसी सर्टिफ़िकेट हो।",
    exempt: "छूट प्राप्त (EU निर्देश या आदेश)",
    nonCooperative: "पाने वाला असहयोगी क्षेत्राधिकार में",
    manualRatePercent: "काटी गई दर (%)",
    manualRateHelp:
      "आपसे काटे गए टैक्स के लिए, या जब आपके देश में इस आय की कोई कानूनी दर न हो।",
    certificateRef: "सर्टिफ़िकेट या आदेश का रेफ़रेंस",
    sourceDocumentId: "बिल या इनवॉइस",
    basis: "आधार",
    appliedRate: "दर",
    withheld: "काटा गया टैक्स",
    netPaid: "भुगतान की गई राशि",
    dueDate: "देय तारीख",
    status: "स्थिति",
    settledOn: "भुगतान या क्रेडिट की तारीख",
    settlementRef: "भुगतान या रिटर्न का रेफ़रेंस",
    correctsRecordId: "सुधारी जाने वाली प्रविष्टि",
    correctsRecordIdHelp: "वह गलत प्रविष्टि जिसकी जगह यह लेती है।",
    correctionReason: "क्या गलत था?",
    correctionReasonHelp: "प्रविष्टि के साथ रहता है, ताकि जाँच में कारण दिखे।",
    year: "साल",
    records: "रिकॉर्ड",
    toRemit: "टैक्स ऑफिस में अभी जमा करना है",
    remitted: "टैक्स ऑफिस में जमा",
    creditable: "हमसे काटा गया, क्रेडिट योग्य टैक्स",
    profileId: "देश के नियम",
  },
  oss: {
    title: "OSS और IOSS रिटर्न",
    titleShort: "OSS / IOSS",
    description:
      "दूसरे EU देशों के उपभोक्ताओं को हुई बिक्री पर VAT, देश और दर के हिसाब से, पिछली अवधियों के सुधार और रिटर्न के लिए CSV के साथ।",
    success: "OSS आंकड़े तैयार",
    currentPeriod: "मौजूदा अवधि",
    missingCountry:
      "{{count}} बिक्री में ग्राहक का देश नहीं है। इन ग्राहकों में देश जोड़ें, वरना यहां VAT छूट सकता है।",
    noSupplies: "इस अवधि में दूसरे EU देशों के उपभोक्ताओं को कोई बिक्री नहीं।",
    rateMismatch: "दर मानक दर से अलग है। जांचें कि घटी हुई दर लागू होती है या नहीं।",
  },
  withholdingList: {
    title: "विदहोल्डिंग टैक्स रजिस्टर",
    titleShort: "विदहोल्डिंग टैक्स",
    description:
      "विदेश भेजे भुगतानों से काटा गया टैक्स जो अभी जमा करना है, और आपसे काटा गया टैक्स जिसका आप क्रेडिट ले सकते हैं।",
    success: "रजिस्टर लोड हुआ",
    empty: "अभी कोई विदहोल्डिंग टैक्स दर्ज नहीं है।",
    emptyHint:
      "विदेश भुगतान पर काटा जाने वाला टैक्स। भुगतान दर्ज करें और दर, टैक्स और आखिरी तारीख देखें।",
    add: "भुगतान दर्ज करें",
  },
  withholdingGet: {
    title: "विदहोल्डिंग टैक्स की एंट्री",
    titleShort: "एंट्री",
    description: "एक भुगतान, उस पर काटा गया टैक्स, आखिरी तारीख और निपटा या नहीं।",
    success: "एंट्री लोड हुई",
    markPaid: "भुगतान हो गया",
    markCredited: "क्रेडिट ले लिया",
    markOffset: "समायोजित मार्क करें",
    correct: "सुधारें",
    reverse: "प्रविष्टि रद्द करें",
    reversedOn: "{{date}} को रद्द",
    counterEntry: "उलट प्रविष्टि",
    counterEntryHelp:
      "पहले निपटाई जा चुकी प्रविष्टि को वापस लेती है। टैक्स ऑफिस यह रकम लौटाएगा या समायोजित करेगा।",
    originalEntry: "मूल प्रविष्टि खोलें",
    replacedEntry: "बदली गई प्रविष्टि खोलें",
    correctedEntry: "सुधारी गई प्रविष्टि खोलें",
  },
  withholdingCreate: {
    title: "विदहोल्डिंग टैक्स दर्ज करें",
    titleShort: "दर्ज करें",
    description:
      "भुगतान भरें। दर आपके देश के नियमों, टैक्स संधि या छूट से तय होती है; टैक्स और देय तारीख अपने आप निकल आती है।",
    success: "विदहोल्डिंग टैक्स दर्ज हुआ",
    submit: "दर्ज करें",
  },
  withholdingCorrect: {
    title: "प्रविष्टि सुधारें",
    description:
      "जो गलत था उसे बदलें और सेव करें। पुरानी प्रविष्टि रद्द के रूप में दिखती रहेगी। अगर उसका टैक्स जमा या क्रेडिट हो चुका था, तो उलट प्रविष्टि उसे वापस लेती है और केवल अंतर बाकी रहता है।",
    submit: "सुधार सेव करें",
  },
  withholdingReverse: {
    title: "यह प्रविष्टि रद्द करें",
    titleShort: "रद्द करें",
    description:
      "टैक्स अभी बाकी है तो प्रविष्टि रद्द मानी जाएगी। जमा या क्रेडिट हो चुका है तो प्रविष्टि बनी रहेगी और उलट प्रविष्टि रकम वापस लेगी। कुछ भी डिलीट नहीं होता।",
    success: "प्रविष्टि रद्द हुई",
    submit: "प्रविष्टि रद्द करें",
  },
  withholdingRemit: {
    title: "जमा या क्रेडिट के रूप में चिह्नित करें",
    titleShort: "निपटाएं",
    description:
      "दर्ज करें कि काटा गया टैक्स कब टैक्स ऑफिस पहुंचा, या आपसे काटे गए टैक्स का क्रेडिट किस रिटर्न में लिया।",
    success: "रिकॉर्ड निपटाया गया",
    submit: "सेव करें",
  },
  draft: {
    title: "आपके टैक्स सलाहकार के लिए ड्राफ़्ट",
    notice:
      "दरें और नियम ड्राफ़्ट हैं। फ़ाइल या भुगतान करने से पहले अपने टैक्स सलाहकार से जंचवा लें।",
  },
  errors: {
    validation: {
      title: "गलत इनपुट",
      description: "फ़ील्ड जांचें और फिर से कोशिश करें।",
    },
    unauthorized: {
      title: "साइन इन नहीं है",
      description: "टैक्स रजिस्टर इस्तेमाल करने के लिए साइन इन करें।",
    },
    forbidden: {
      title: "पहुंच नहीं",
      description: "इस कंपनी में आपकी भूमिका इसकी अनुमति नहीं देती।",
    },
    notFound: {
      title: "नहीं मिला",
      description: "कंपनी या रिकॉर्ड नहीं मिला।",
    },
    conflict: {
      title: "टकराव",
      description: "इस बीच डेटा बदल गया। रीलोड करके फिर से कोशिश करें।",
    },
    network: {
      title: "नेटवर्क त्रुटि",
      description: "सर्वर तक पहुंच नहीं हो पा रही। फिर से कोशिश करें।",
    },
    server: {
      title: "सर्वर त्रुटि",
      description: "हमारी तरफ़ कुछ गड़बड़ हुई। थोड़ी देर में फिर कोशिश करें।",
    },
    unknown: {
      title: "अनपेक्षित त्रुटि",
      description: "एक अनपेक्षित त्रुटि हुई।",
    },
    unsavedChanges: {
      title: "बिना सेव किए बदलाव",
      description: "जाने से पहले अपने बदलाव सेव करें या हटा दें।",
    },
    noCountry: "पहले कंपनी का देश सेट करें।",
    periodFormat:
      "2026-Q3 जैसी तिमाही दें, या इंपोर्ट स्कीम के लिए 2026-10 जैसा महीना।",
    schemeNotApplicable: "यह स्कीम {{country}} में स्थापित कंपनी पर लागू नहीं होती।",
    tooMany: "इस अवधि में बहुत ज़्यादा दस्तावेज़ हैं। छोटी अवधि चुनें।",
    noRate: "{{country}} में इस आय की कोई कानूनी दर नहीं है। काटी गई दर भरें।",
    treatyAboveStatutory: "संधि दर कानूनी दर से ज़्यादा नहीं हो सकती।",
    certificateRequired:
      "संधि दर या छूट के लिए टैक्स रेज़िडेंसी सर्टिफ़िकेट या आदेश का रेफ़रेंस ज़रूरी है।",
    manualRateRequired: "वह दर भरें जो भुगतान करने वाले ने आपसे काटी।",
    notConfigured:
      "{{country}} के विदहोल्डिंग नियम अभी सेट नहीं हैं। काटी गई दर हाथ से भरें।",
    alreadySettled: "यह रिकॉर्ड पहले ही निपटाया जा चुका है।",
    reasonRequired: "बताएँ कि पुरानी प्रविष्टि में क्या गलत था।",
    alreadyReversed: "यह प्रविष्टि पहले ही रद्द है या खुद एक उलट प्रविष्टि है।",
  },
};
