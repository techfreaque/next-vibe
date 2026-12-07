import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  grantRange: "1 से 10,000 तक की पूर्ण संख्या दर्ज करें।",
  invalidSelection: "चुना गया रिकॉर्ड बदल गया है। फिर से जाँचें।",
  unavailable: "इस कार्रवाई की जाँच नहीं हो सकी। फिर कोशिश करें।",
  reviewAmountLabel: "राशि",
  reviewAmountValue: "+{{amount}} क्रेडिट",
  reviewBalanceLabel: "बैलेंस",
  reviewBalanceTransition:
    "{{before}} → {{after}} क्रेडिट · बोनस क्रेडिट की समय सीमा नहीं होती",
  reviewBalanceNoExpiry: "बोनस क्रेडिट की समय सीमा नहीं होती",
};
