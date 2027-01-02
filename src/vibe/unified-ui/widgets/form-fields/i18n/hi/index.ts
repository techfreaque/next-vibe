import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  month: "महीना",
  year: "साल",
  numberFormat: "इस फ़ॉर्मैट में संख्या दर्ज करें: {{example}}।",
  choosePercent: "आप कौन-सा प्रतिशत डालना चाहते हैं?",
  percentEntry: "19% के लिए 19 लिखें।",
  jsonSyntax: "मान्य JSON दर्ज करें।",
  companyCurrency: "कंपनी की मुद्रा",
  ibanWrong:
    "इस IBAN में टाइपिंग की गलती है। इसे बैंक स्टेटमेंट या इनवॉइस से लिखें, जैसे {{example}}।",
  emailWrong: "ईमेल पता ऐसा होता है: {{example}}।",
  phoneNoNumber: "फ़ोन नंबर में अंक होते हैं, जैसे {{example}}।",
  phoneOdd: "नंबर जाँचें। फ़ोन नंबर ऐसा होता है: {{example}}।",
  postcodeOdd:
    "{{country}} में पिन कोड ऐसा होता है: {{example}}। जाँच लें, सहेज फिर भी सकते हैं।",
  vatWrong: "यह VAT आईडी नहीं है। वह ऐसी होती है: {{example}}।",
  vatOdd: "{{country}} की VAT आईडी ऐसी होती है: {{example}}। जाँच लें।",
  vatNoPrefix:
    "VAT आईडी देश के अक्षरों से शुरू होती है, जैसे {{example}}। टैक्स नंबर अलग चीज़ है।",
  taxIdName: "टैक्स आईडी (Tax ID)",
  taxIdHelp: "जैसा कागज़ों में लिखा है, जैसे EIN.",
  secondTaxIdHelp: "दूसरा टैक्स नंबर, अगर हो।",
  zipCode: "ज़िप कोड",
  stateName: "राज्य",
};
