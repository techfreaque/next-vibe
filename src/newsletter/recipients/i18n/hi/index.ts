import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "समाचार पत्र के प्राप्तकर्ता",
  description:
    "यह प्लेटफ़ॉर्म की साझा सूची है। इसमें सत्यापित पते हैं जिन्होंने समाचार पत्र पाने की सहमति दी है।",
  search: "ईमेल पते से खोजें",
  loading: "प्राप्तकर्ता लोड हो रहे हैं…",
  total: "सहमति वाले पते: {{total}}",
  matches: "सहमति वाले {{total}} पतों में से {{matches}} मिले",
  empty: "अभी किसी पते के लिए सहमति नहीं है।",
  noMatches: "इस खोज से कोई ईमेल पता नहीं मिला",
  failed: "प्राप्तकर्ता लोड नहीं हो सके। फिर से कोशिश करें।",
};
