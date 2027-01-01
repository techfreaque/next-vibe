import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  localCheckout: {
    waiting: "आपके भुगतान का इंतज़ार है",
    description: "Whop टैब में भुगतान पूरा करें। नतीजा यहाँ अपने-आप दिखेगा।",
    open: "Whop चेकआउट खोलें",
    failed: "भुगतान अस्वीकार हुआ",
    closed: "यह चेकआउट बंद है",
  },
  errors: {
    notConfigured: "Whop से कार्ड भुगतान अभी सेट नहीं है।",
    productNotFound: "यह प्रोडक्ट अभी कार्ड से नहीं खरीदा जा सकता।",
    userNotFound: "अकाउंट नहीं मिला।",
    checkoutFailed:
      "कार्ड पेमेंट अभी नहीं खुल सका और कोई पैसा नहीं कटा। एक मिनट बाद फिर कोशिश करें या हमें लिखें।",
    webhookInvalidSignature: "Whop वेबहुक का सिग्नेचर गलत है।",
    webhookInvalidPayload: "Whop वेबहुक पढ़ा नहीं जा सका: {{error}}",
    membershipFailed: "आपका प्लान अभी लोड नहीं हो सका। एक मिनट बाद फिर कोशिश करें।",
    cancelFailed:
      "आपका प्लान अभी रद्द नहीं हो सका, इसलिए वह चालू है। एक मिनट बाद फिर कोशिश करें या हमें लिखें, हम उसे रद्द कर देंगे।",
  },
};
