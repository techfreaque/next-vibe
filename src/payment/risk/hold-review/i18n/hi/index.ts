import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Whop के भुगतान नियम",
  description:
    "देखें कि Whop कब भुगतान रोकता है, 3D Secure सत्यापन मांगता है या जांच के लिए भुगतान लंबित रखता है।",
  preAuthorizationOnly: "सिर्फ़ भुगतान की मंज़ूरी से पहले के नियम",
  tag: "भुगतान जोखिम",
  apply: "Whop पर लागू करें",
  applyHelp: "बंद: दिखाएं क्या बदलेगा। चालू: नियम बनाएं या अपडेट करें।",
  submit: "नियम जांचें",
  environment: "Whop एनवायरनमेंट",
  applied: "लागू किया",
  watchedEmails: "निगरानी में खाते (सेव किया कार्ड)",
  rules: "नियम",
  rule: {
    name: "नियम",
    action: "कार्रवाई",
    conditions: "शर्तें",
    change: "बदलाव",
    status: "Whop पर स्थिति",
    ruleId: "नियम ID",
    error: "त्रुटि",
  },
  change: {
    create: "बनाएं",
    replace: "अपडेट करें",
    unchanged: "अप टू डेट",
  },
  yes: "हां",
  no: "नहीं",
  done: "नियम जांच लिए गए।",
  hold: "जांच के लिए रोका गया भुगतान",
  decision: {
    capture: "वसूलें",
    void: "रद्द करें",
    review: "समीक्षा के लिए रोकें",
  },
  reason: {
    highRiskOffer: "भुगतान से पहले अस्वीकृत: उच्च जोखिम",
    score: "जोखिम स्कोर",
    checkoutPolicy: "कार्ड भुगतान नीति",
    scoringFailed: "जोखिम आकलन विफल",
    noCheckout: "चेकआउट नहीं मिला",
  },
  outcome: {
    pending: "Whop का इंतज़ार",
    held: "मैन्युअल समीक्षा की प्रतीक्षा है",
    captured: "वसूला गया",
    voided: "रद्द, कोई शुल्क नहीं",
    capturedBeforeVoid: "हमारे रद्द करने से पहले वसूला गया",
    releasedBeforeCapture: "वसूली से पहले छोड़ा गया",
  },
  errors: {
    decision: "रोके गए भुगतान पर फैसला नहीं हो सका: {{error}}",
    unauthorized: "एडमिन के रूप में साइन इन करें।",
    forbidden: "सिर्फ एडमिन के लिए।",
    notFound: "Whop खाता नहीं मिला।",
    validation: "अनुरोध जांचें।",
    conflict: "नियमों में दूसरा बदलाव चल रहा है। फिर से कोशिश करें।",
    server: "Whop नियम जांचे नहीं जा सके।",
    network: "नेटवर्क त्रुटि। फिर से कोशिश करें।",
    unsaved: "बिना सेव किए बदलाव।",
    unknown: "कुछ गलत हो गया।",
  },
  email: {
    declined:
      "हमने आपके कार्ड से राशि काटने से पहले {{amount}} का भुगतान अस्वीकार कर दिया।",
    paymentOptions: "भुगतान के विकल्प देखें",
    subject: "आपका भुगतान रद्द कर दिया गया। कोई पैसा नहीं कटा।",
    cancelled:
      "हम {{amount}} के कार्ड भुगतान की पुष्टि नहीं कर सके, इसलिए पैसा कटने से पहले ही हमने इसे रद्द कर दिया। आपके कार्ड से कुछ नहीं कटा।",
    free: "आप फ्री प्लान इस्तेमाल करते रह सकते हैं।",
    options:
      "फिर भी सब्सक्रिप्शन पाने के लिए: अभी अपनी ID सत्यापित करें और फिर कार्ड से दोबारा कोशिश करें। या सीधे क्रिप्टो से भुगतान करें।",
    verifyButton: "अभी ID सत्यापित करें",
    cryptoButton: "क्रिप्टो से भुगतान करें",
  },
};
