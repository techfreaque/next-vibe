import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  savePreference: "पाठक की पसंद सहेजें",
  email: "ईमेल पता",
  consent: "इस व्यक्ति ने आपका न्यूज़लेटर पाने की सहमति दी है",
  preferenceHelp:
    "सहमति मिलने पर ही बॉक्स चुनें। इस पते पर न्यूज़लेटर रोकने के लिए बॉक्स खाली छोड़ें।",
  preferenceSaved: "{{email}} की पसंद सहेज दी गई है।",
  companyRequired: "पहले कोई कंपनी चुनें।",
  companyReadersUnavailable:
    "न्यूज़लेटर का अपडेट पूरा होने के बाद आप अपनी कंपनी के पाठकों की पसंद सहेज सकेंगे।",
  companyDescription: "इन लोगों ने आपकी कंपनी का न्यूज़लेटर पाने की सहमति दी है।",
  title: "समाचार पत्र के प्राप्तकर्ता",
  description: "देखें कि न्यूज़लेटर पाने के लिए किसने सहमति दी है।",
  search: "ईमेल पते से खोजें",
  loading: "प्राप्तकर्ता लोड हो रहे हैं…",
  total: "सहमति वाले पते: {{total}}",
  matches: "सहमति वाले {{total}} पतों में से {{matches}} मिले",
  empty: "अभी किसी पते के लिए सहमति नहीं है।",
  noMatches: "इस खोज से कोई ईमेल पता नहीं मिला",
  failed: "प्राप्तकर्ता लोड नहीं हो सके। फिर से कोशिश करें।",
};
