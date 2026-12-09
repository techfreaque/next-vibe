import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "बैंक जोड़ें",
  description:
    "सिर्फ़ पढ़ने की अनुमति। बैंक चुनें, लेजर खाता पक्का करें, बैंक में अनुमति दें। लौटते ही इंपोर्ट शुरू होगा।",
  company: "कंपनी",
  ledgerAccount: "लेजर बैंक अकाउंट",
  bankCountry: "बैंक का देश",
  bankName: "बैंक का नाम",
  psu: "बैंक लॉगिन किस्म",
  personal: "निजी बैंक अकाउंट",
  business: "बिज़नेस",
  start: "बैंक ऑथराइज़ेशन शुरू करें",
  ready: "ऑथराइज़ेशन तैयार",
  continueDescription: "आगे बढ़ने से पहले चुना हुआ बैंक और लेजर अकाउंट देखें।",
  starting: "ऑथराइज़ेशन शुरू हो रहा है…",
  authorize: "अपने बैंक पर जाएँ",
  unavailable: "बैंक ऑथराइज़ेशन शुरू नहीं हो सका। थोड़ी देर में फिर कोशिश करें।",
  bankUnavailable:
    "यह बैंक चुने गए देश या लॉगिन के प्रकार के लिए उपलब्ध नहीं है। पीछे जाकर अपना चयन जाँचें।",
  invalidAuthorizationResponse:
    "Enable Banking से सही ऑथराइज़ेशन लिंक नहीं मिला। फिर कोशिश करें या अपने एडमिन से संपर्क करें।",
  redirectNotRegistered:
    "वापसी का URL Enable Banking में रजिस्टर नहीं है। अपने एडमिन से इसे कंट्रोल पैनल में जोड़ने को कहें।",
  applicationAccessDenied:
    "Enable Banking ने ऐप को एक्सेस नहीं दिया। अपने एडमिन से कंट्रोल पैनल में ऐप का एक्टिवेशन और उसकी अनुमतियाँ जाँचने को कहें।",
  noLinkedAccounts:
    "Enable Banking के लिए बैंक अकाउंट लिंक करना ज़रूरी है। कंट्रोल पैनल में अपना बैंक अकाउंट ऐप से लिंक करें और फिर कोशिश करें।",
  authorizationRequestRejected:
    "Enable Banking ने ऑथराइज़ेशन अनुरोध अस्वीकार कर दिया। अपने एडमिन से कंट्रोल पैनल में अनुरोध की जानकारी जाँचने को कहें।",
  forbidden: "आपके पास इस कंपनी और बैंक अकाउंट का एक्सेस नहीं है।",
  invalidAccount: "यह बैंक सहमति उपलब्ध नहीं है या एक्सपायर हो चुकी है।",
  expiryTitle: "बैंक सहमति जल्द एक्सपायर होगी",
  bankStep: "4 में से 1 · अपना बैंक चुनें",
  ledgerStep: "4 में से 2 · लेजर अकाउंट चुनें",
  authorizeStep: "4 में से 3 · पढ़ने का एक्सेस दें",
  next: "लेजर अकाउंट चुनें",
  back: "बैंक पर वापस",
  createAccount: "लेजर में नया बैंक खाता बनाएँ",
  noLedger: "इस कंपनी के लेजर में अभी कोई बैंक खाता नहीं है। हमने एक तैयार कर दिया है।",
  search: "अपना बैंक खोजें",
  noBanks: "कोई बैंक मेल नहीं खाता। दूसरा नाम, देश या लॉगिन किस्म आज़माएँ।",
  loading: "बैंक डायरेक्टरी लोड हो रही है…",
  unconfigured:
    "सर्वर एडमिन से Enable Banking एप्लिकेशन ID और साइनिंग key कॉन्फ़िगर करवाएँ।",
  directoryUnavailable: "बैंक डायरेक्टरी उपलब्ध नहीं। फिर लोड करके देखें।",
  retry: "फिर कोशिश करें",
  newLedgerName: "बैंक {{bank}}",
  ledgerHint: "इस बैंक का हर लेन-देन लेजर के इसी खाते में बुक होगा।",
  ledgerSuggested: "सुझाया गया, क्योंकि नाम आपके बैंक से मिलता है।",
  ledgerCode: "खाता कोड",
  ledgerName: "खाते का नाम",
  creatingLedger: "बन रहा है…",
  createLedgerAction: "बनाएँ और इस्तेमाल करें",
  cancel: "रद्द करें",
  authorizeHint:
    "आपका बैंक इसी टैब में खुलेगा। पढ़ने की अनुमति देने के बाद आप यहाँ लौटेंगे और इंपोर्ट अपने आप शुरू हो जाएगा।",
  accountNumber: "खाता {{ordinal}}",
  accountTypes: {
    current: "चालू खाता",
    savings: "बचत खाता",
    card: "कार्ड खाता",
    loan: "ऋण खाता",
  },
};
