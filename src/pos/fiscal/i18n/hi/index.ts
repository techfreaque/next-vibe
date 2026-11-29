import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { pos: "POS", fiscal: "फ़िस्कल रसीदें" },
  enums: {
    adapter: {
      sandbox: "सैंडबॉक्स (केवल टेस्टिंग के लिए, प्रमाणित नहीं)",
    },
    deviceKind: {
      orp: "ORP (हार्डवेयर स्टोरेज वाला कैश रजिस्टर)",
      sorp: "SORP (सॉफ़्टवेयर कैश रजिस्टर, वेंडर सर्वर पर स्टोरेज)",
      vrp: "VRP (Finančná správa का मुफ़्त वर्चुअल कैश रजिस्टर)",
    },
    receiptStatus: {
      pending: "पंजीकरण की प्रतीक्षा",
      registered: "पंजीकृत",
      offline: "ऑफ़लाइन जारी",
      failed: "विफल",
    },
  },
  block: {
    ekasaRequired:
      "स्लोवाक कानून के अनुसार हर नकद और कार्ड बिक्री को eKasa में पंजीकृत करना अनिवार्य है। बिक्री से पहले POS फ़िस्कल सेटिंग्स में प्रमाणित eKasa कैश रजिस्टर कनेक्ट करें।",
  },
  title: "फ़िस्कल रसीदें",
  description:
    "देखें कि क्या आपके देश में ऑनलाइन फ़िस्कल रसीदें ज़रूरी हैं और कौन सा कैश रजिस्टर आपकी POS बिक्री दर्ज करता है।",
  saveTitle: "फ़िस्कल कैश रजिस्टर",
  saveDescription:
    "टैक्स प्राधिकरण के साथ आपकी POS बिक्री दर्ज करने वाला कैश रजिस्टर कनेक्ट करें।",
  company: "कंपनी",
  adapter: "प्रोवाइडर",
  adapterPlaceholder: "प्रोवाइडर चुनें",
  adapterDescription:
    "केवल प्रमाणित प्रोवाइडर ही असली बिक्री दर्ज कर सकते हैं। सैंडबॉक्स केवल टेस्टिंग के लिए है।",
  deviceKind: "कैश रजिस्टर प्रकार",
  deviceKindDescription:
    "ORP रसीदों को हार्डवेयर CHDÚ में सहेजता है। SORP वेंडर सर्वर पर सुरक्षित स्टोरेज रखता है। VRP Finančná správa की मुफ़्त सेवा है।",
  cashRegisterCode: "कैश रजिस्टर कोड",
  cashRegisterCodeDescription:
    "टैक्स प्राधिकरण द्वारा इस कैश रजिस्टर को दिया गया कोड।",
  cashRegisterCodePlaceholder: "उदा. 88812345678900001",
  isEnabled: "इस प्रोवाइडर के साथ बिक्री दर्ज करें",
  isEnabledDescription:
    "चालू होने पर, हर पूरी हुई POS बिक्री पंजीकरण कतार में जुड़ जाती है।",
  certifiedUntil: "प्रमाणपत्र वैधता तिथि",
  certifiedUntilDescription:
    "कैश रजिस्टर प्रमाणपत्र का अंतिम वैध दिन। इसके बाद बिक्री रुक जाती है।",
  credentialRef: "क्रेडेंशियल संदर्भ",
  credentialRefDescription:
    "सहेजी गई कुंजी या प्रमाणपत्र का नाम। यहाँ कभी भी प्राइवेट की या पासवर्ड न डालें।",
  offlineDeadlineHours: "ऑफ़लाइन भेजने की समयसीमा (घंटे)",
  offlineDeadlineHoursDescription:
    "ऑफ़लाइन जारी रसीदें इस समय के भीतर टैक्स प्राधिकरण तक पहुँचनी चाहिए।",
  response: {
    required: "फ़िस्कल रसीदें अनिवार्य",
    blocked: "बिक्री अवरुद्ध",
    provider: "कैश रजिस्टर",
    counts: "रसीद कतार",
    adapters: "उपलब्ध प्रोवाइडर",
    companyName: "कंपनी",
    country: "देश",
    saved: "सहेजा गया",
  },
  widget: {
    requiredTitle: "इस कंपनी के लिए eKasa अनिवार्य है",
    requiredMessage:
      "हर नकद और कार्ड बिक्री को eKasa में ऑनलाइन दर्ज करना होगा। 5 सेकंड में पुष्टि न होने वाली रसीदें ऑफ़लाइन सहेजी जाती हैं और 96 घंटे के भीतर भेजी जानी चाहिए।",
    notRequiredTitle: "ऑनलाइन फ़िस्कल रसीदें आवश्यक नहीं",
    notRequiredMessage:
      "हमारी लाइब्रेरी में इस कंपनी के देश के लिए कोई ऑनलाइन फ़िस्कल रसीद प्रणाली नहीं है। POS बिक्री सामान्य रूप से चलती है।",
    blockedTitle: "POS बिक्री रुकी हुई है",
    blockedMessage:
      "एक प्रमाणित eKasa कैश रजिस्टर कनेक्ट और चालू करें। तब तक काउंटर बिक्री पूरी नहीं कर सकता।",
    readyTitle: "बिक्री दर्ज की जा रही है",
    readyMessage:
      "पूरी हुई बिक्री कनेक्टेड कैश रजिस्टर के साथ कतार में जुड़ती और दर्ज होती है।",
    noCertifiedProvider:
      "इस इंस्टॉलेशन में अभी कोई प्रमाणित eKasa प्रोवाइडर उपलब्ध नहीं है।",
    noProvider: "कोई कैश रजिस्टर कनेक्ट नहीं है",
    configure: "कैश रजिस्टर कनेक्ट करें",
    edit: "कैश रजिस्टर बदलें",
    certified: "प्रमाणित",
    notCertified: "अप्रमाणित",
    enabled: "चालू",
    disabled: "बंद",
    certifiedUntilValue: "प्रमाणपत्र {{date}} तक वैध",
    pending: "प्रतीक्षारत",
    offline: "ऑफ़लाइन",
    failed: "विफल",
    overdue: "समयसीमा पार",
    queueHint: "रसीदें जिनकी अभी टैक्स प्राधिकरण से पुष्टि नहीं हुई है।",
    disclaimer: "हम टूल प्रदान करते हैं, टैक्स सलाह नहीं।",
    pickCompany: {
      title: "कंपनी चुनें",
      message: "फ़िस्कल नियम कंपनी के देश पर निर्भर करते हैं।",
    },
    savedTitle: "कैश रजिस्टर सहेजा गया",
    savedBlocked:
      "बिक्री अभी भी रुकी हुई है: यह प्रोवाइडर eKasa के लिए प्रमाणित नहीं है।",
    savedReady: "पूरी हुई बिक्री इस कैश रजिस्टर के साथ दर्ज होगी।",
    back: "वापस",
    save: "कैश रजिस्टर सहेजें",
    sectionProvider: "प्रोवाइडर",
    sectionDevice: "कैश रजिस्टर",
  },
  errors: {
    validation: {
      title: "कैश रजिस्टर विवरण जांचें",
      description: "कुछ मान अधूरे या अमान्य हैं।",
    },
    unauthorized: {
      title: "साइन इन आवश्यक",
      description: "फ़िस्कल रसीदें प्रबंधित करने के लिए साइन इन करें।",
    },
    forbidden: {
      title: "पहुँच नहीं",
      description: "केवल कंपनी मालिक और एडमिन फ़िस्कल सेटिंग्स बदल सकते हैं।",
    },
    notFound: {
      title: "कंपनी नहीं मिली",
      description: "कंपनी मौजूद नहीं है या आप इसके सदस्य नहीं हैं।",
    },
    conflict: {
      title: "सेटिंग्स बदल गईं",
      description: "पेज रीलोड करें और फिर से कोशिश करें।",
    },
    server: {
      title: "फ़िस्कल सेटिंग्स अनुपलब्ध",
      description: "थोड़ी देर बाद फिर कोशिश करें।",
    },
    network: {
      title: "कनेक्शन नहीं",
      description: "अपना कनेक्शन जांचें और फिर कोशिश करें।",
    },
    unknown: {
      title: "कुछ गड़बड़ हुई",
      description: "थोड़ी देर बाद फिर कोशिश करें।",
    },
    unsavedChanges: {
      title: "बिना सहेजे बदलाव",
      description: "पहले अपने बदलाव सहेजें या रद्द करें।",
    },
    deviceKindUnsupported:
      "यह प्रोवाइडर चुने गए कैश रजिस्टर प्रकार का समर्थन नहीं करता।",
    adapterUnknown: "यह प्रोवाइडर मौजूद नहीं है।",
    sandboxProduction:
      "प्रोडक्शन में सैंडबॉक्स प्रोवाइडर का उपयोग नहीं किया जा सकता। प्रमाणित प्रोवाइडर चुनें।",
  },
  success: {
    title: "फ़िस्कल सेटिंग्स लोड हुईं",
    description: "कंपनी की फ़िस्कल रसीद स्थिति।",
    savedTitle: "कैश रजिस्टर सहेजा गया",
    savedDescription: "फ़िस्कल कैश रजिस्टर सेटिंग्स सहेजी गईं।",
  },
};
