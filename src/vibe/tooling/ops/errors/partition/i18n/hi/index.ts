import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  displayValue: "{{label}} · {{value}}",
  title: "त्रुटि विभाजनों की स्थिति",
  description:
    "हर विभाजन में अनसुलझे लॉग समूहों की संख्या और रजिस्टरों में दर्ज परिनियोजन के लिए तैयार कमिट दिखाता है।",
  error: "त्रुटि विभाजनों की स्थिति पढ़ी नहीं जा सकी।",
  infra: "बुनियादी ढाँचा",
  ai: "एआई, सेवा प्रदाता और बिलिंग",
  client: "क्लाइंट",
  rest: "अन्य",
  open: "खुले समूह",
  recent: "पिछले घंटे में दर्ज",
  partitions: "विभाजन",
  registers: "परिनियोजन के लिए तैयार कमिट",
  unavailable: "रजिस्टर उपलब्ध नहीं हैं",
  empty: "रजिस्टरों में परिनियोजन के लिए तैयार कोई कमिट नहीं मिला।",
  baseline: "पिछला दर्ज परिनियोजन",
  declared: "रजिस्टरों में READY चिह्नित प्रविष्टियाँ",
};
