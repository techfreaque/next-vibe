import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    tax: "टैक्स",
    vat: "VAT",
    advances: "एडवांस टैक्स",
  },
  kind: {
    MOVABLE: "चल संपत्ति (मशीन, वाहन, उपकरण)",
    IMMOVABLE: "इमारत या ज़मीन",
  },
  frequency: {
    NONE: "कोई एडवांस नहीं",
    QUARTERLY: "तिमाही",
    MONTHLY: "मासिक",
  },
  fields: {
    companyId: "कंपनी",
    taxYear: "टैक्स वर्ष",
    baseYear: "आधार वर्ष",
    baseYearHelp:
      "पिछले तय टैक्स का वर्ष, जिस पर एडवांस आधारित हैं। आम तौर पर पिछला वर्ष।",
    baseTax: "आधार वर्ष का टैक्स",
    baseTaxHelp: "आधार वर्ष का तय इनकम टैक्स, चुकाए गए एडवांस घटाने से पहले।",
    taxableSupplies: "टैक्स योग्य टर्नओवर",
    exemptSupplies: "छूट वाला टर्नओवर, बिना क्रेडिट",
    provisionalPercent: "साल भर लगाया गया अनुपात (%)",
    provisionalPercentHelp:
      "इस साल रिटर्न में लगाया गया क्रेडिट हिस्सा, आम तौर पर पिछले साल का अंतिम अनुपात।",
    mixedInputVat: "मिले-जुले उपयोग वाले खर्चों पर इनपुट VAT",
    kind: "संपत्ति का प्रकार",
    acquisitionYear: "पहले उपयोग का वर्ष",
    initialInputVat: "खरीद पर इनपुट VAT",
    initialDeductionPercent: "खरीद पर क्रेडिट हिस्सा (%)",
    adjustmentYear: "जांच का वर्ष",
    currentDeductionPercent: "उस वर्ष क्रेडिट हिस्सा (%)",
    profileId: "देश के नियम",
    legalBasis: "कानूनी आधार",
    currency: "मुद्रा",
    frequency: "भुगतान का क्रम",
    upliftPercent: "बढ़ोतरी (%)",
    annualAdvance: "साल के एडवांस",
    instalments: "भुगतान अनुसूची",
    number: "क्रम",
    dueDate: "देय तिथि",
    amount: "रकम",
    rawPercent: "सटीक हिस्सा (%)",
    finalPercent: "अंतिम अनुपात (%)",
    provisionalDeduction: "साल भर में लिया गया क्रेडिट",
    finalDeduction: "साल के लिए योग्य क्रेडिट",
    adjustment: "सुधार",
    periodYears: "समायोजन अवधि (वर्ष)",
    yearNumber: "अवधि का वर्ष",
    annualShare: "प्रति वर्ष इनपुट VAT",
    changePoints: "बदलाव (प्रतिशत अंक)",
    calculatedAdjustment: "गणना किया गया सुधार",
    belowMateriality: "छोटी रकम की सीमा से नीचे",
    remainingYears: "जांच के लिए बाकी वर्ष",
    year: "वर्ष",
  },
  advances: {
    title: "एडवांस टैक्स अनुसूची",
    titleShort: "एडवांस टैक्स",
    description:
      "पिछले साल के टैक्स से बताता है कि इनकम टैक्स का एडवांस कितनी बार, कितना और कब तक भरना है।",
    success: "अनुसूची तैयार",
    calculate: "अनुसूची निकालें",
    noAdvances: "कोई एडवांस देय नहीं: टैक्स एडवांस की सीमा से नीचे है।",
  },
  coefficient: {
    title: "VAT क्रेडिट अनुपात",
    titleShort: "VAT अनुपात",
    description:
      "टैक्स योग्य और छूट वाली बिक्री, दोनों में लगे खर्चों का इनपुट VAT बांटता है और साल के अंत का सुधार दिखाता है।",
    success: "अनुपात निकाला गया",
    calculate: "अनुपात निकालें",
    deductMore: "साल के आखिरी रिटर्न में {{amount}} इनपुट VAT और क्रेडिट लें।",
    payBack: "साल के आखिरी रिटर्न में {{amount}} इनपुट VAT वापस करें।",
    noChange: "साल के अंत में सुधार की ज़रूरत नहीं।",
  },
  capitalGoods: {
    asset: "स्थायी संपत्ति",
    assetHelp: "संपत्ति के इस्तेमाल की शुरुआत का वर्ष रजिस्टर से लिया जाता है।",
    openAsset: "संपत्ति खोलें",
    removeAsset: "चयन हटाएँ",
    title: "कैपिटल गुड्स पर VAT समायोजन",
    titleShort: "कैपिटल गुड्स VAT",
    description:
      "जांचता है कि मशीन, वाहन या इमारत के इनपुट VAT में सुधार चाहिए या नहीं, क्योंकि उसका टैक्स योग्य उपयोग बदला है।",
    success: "समायोजन निकाला गया",
    calculate: "समायोजन निकालें",
    outsidePeriod: "{{year}} समायोजन अवधि से बाहर है। इस साल कोई सुधार नहीं।",
    belowMateriality:
      "{{amount}} का सुधार छोटी रकम की सीमा से नीचे है और बुक नहीं होता।",
    deductMore: "{{year}} के लिए {{amount}} इनपुट VAT और क्रेडिट लें।",
    payBack: "{{year}} के लिए {{amount}} इनपुट VAT वापस करें।",
    noChange: "उपयोग नहीं बदला। {{year}} के लिए कोई सुधार नहीं।",
  },
  draft: {
    title: "आपके टैक्स सलाहकार के लिए ड्राफ़्ट",
    notice:
      "ये आंकड़े आपके देश के ड्राफ़्ट नियमों पर आधारित हैं। रिटर्न भरने या भुगतान से पहले टैक्स सलाहकार से जांच करवाएं।",
  },
  errors: {
    assetNotFound: "इस कंपनी के रजिस्टर में यह स्थायी संपत्ति नहीं मिली।",
    assetFirstUseRequired:
      "गणना में संपत्ति शामिल करने के लिए उसके इस्तेमाल की शुरुआत की तारीख दर्ज करें।",
    firstUseYearRequired: "पहले इस्तेमाल का वर्ष दर्ज करें या कोई स्थायी संपत्ति चुनें।",
    validation: {
      title: "अमान्य इनपुट",
      description: "फ़ील्ड जांचें और फिर से कोशिश करें।",
    },
    unauthorized: {
      title: "साइन इन नहीं है",
      description: "टैक्स गणना के लिए साइन इन करें।",
    },
    forbidden: {
      title: "पहुंच नहीं",
      description: "इस कंपनी की टैक्स गणना तक आपकी पहुंच नहीं है।",
    },
    notFound: {
      title: "नहीं मिला",
      description: "कंपनी नहीं मिली।",
    },
    conflict: {
      title: "टकराव",
      description: "इस बीच डेटा बदल गया। रीलोड करके फिर से कोशिश करें।",
    },
    network: {
      title: "नेटवर्क त्रुटि",
      description: "सर्वर तक नहीं पहुंच पाए। फिर से कोशिश करें।",
    },
    server: {
      title: "सर्वर त्रुटि",
      description: "गणना अचानक विफल हो गई।",
    },
    unknown: {
      title: "अनपेक्षित त्रुटि",
      description: "एक अनपेक्षित त्रुटि हुई।",
    },
    unsavedChanges: {
      title: "बदलाव सेव नहीं हुए",
      description: "जाने से पहले बदलाव सेव करें या हटाएं।",
    },
    notConfigured: "ये टैक्स गणनाएं इस कंपनी के देश के लिए अभी सेट नहीं हैं।",
    notConfiguredCurrency:
      "ये टैक्स गणनाएं केवल {{currency}} में खाते रखने वाली कंपनियों के लिए हैं।",
    noSupplies: "शून्य से ज़्यादा टैक्स योग्य या छूट वाला टर्नओवर डालें।",
    baseYearAfterTaxYear: "आधार वर्ष टैक्स वर्ष से पहले का होना चाहिए।",
  },
};
