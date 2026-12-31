import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "जगह और एग्रीमेंट",
  description:
    "लिखें कि प्रोवाइडर डेटा कहाँ प्रोसेस करता है और डेटा प्रोसेसिंग एग्रीमेंट साइन हुआ है या नहीं। यह आपकी अपनी जानकारी है।",
  hint: "वही लिखें जो प्रोवाइडर ने आपको लिखकर बताया है। यहाँ कुछ भी जाँचा या अपने आप भरा नहीं जाता।",
  submit: "सेव करें",
  saved: "सेव हो गया।",
  provider: "प्रोवाइडर",
  providerHint: "Key की सेटिंग, जैसे OPENROUTER_API_KEY, या अपने सर्वर की id।",
  country: "वह देश जहाँ डेटा प्रोसेस होता है",
  notEntered: "नहीं भरा गया",
  agreement: "डेटा प्रोसेसिंग एग्रीमेंट",
  agreementStates: {
    none: "नहीं है",
    requested: "माँगा गया",
    signed: "साइन हो गया",
  },
  agreementShort: {
    none: "डेटा प्रोसेसिंग एग्रीमेंट नहीं है",
    requested: "डेटा प्रोसेसिंग एग्रीमेंट माँगा गया",
    signed: "डेटा प्रोसेसिंग एग्रीमेंट साइन हो गया",
    signedOn: "डेटा प्रोसेसिंग एग्रीमेंट {{date}} को साइन हुआ",
  },
  agreementDate: "साइन की तारीख",
  agreementUrl: "एग्रीमेंट का लिंक",
  agreementUrlHint: "जहाँ आपका संगठन इसे रखता है।",
  note: "नोट",
  noteHint: "जैसे संपर्क व्यक्ति या कॉन्ट्रैक्ट ख़त्म होने की तारीख।",
  openAgreement: "एग्रीमेंट खोलें",
  edit: "जगह और एग्रीमेंट",
  back: "वापस",
  errors: {
    invalid: "जो लिखा है, उसे जाँचें।",
    failed: "जानकारी सेव नहीं हो सकी। फिर से कोशिश करें।",
    adminsOnly: "इसे सिर्फ़ एडमिन बदल सकते हैं।",
    unknownProvider: "यह प्रोवाइडर यहाँ नहीं है।",
    unsaved: "आपके बदलाव अभी सेव नहीं हुए हैं।",
  },
};
