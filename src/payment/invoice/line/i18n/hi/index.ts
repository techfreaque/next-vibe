import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  errors: {
    noCompany: "राजस्व खाता और विश्लेषण आयाम केवल किसी कंपनी के बिल पर लग सकते हैं।",
    revenueAccount:
      "इस कंपनी का कोई सक्रिय राजस्व खाता चुनें जिसमें पोस्टिंग हो सकती हो।",
    dimension: "इस कंपनी का कोई सक्रिय कॉस्ट सेंटर या प्रोजेक्ट चुनें।",
    product: "इस कंपनी की प्रोडक्ट लिस्ट से कोई प्रोडक्ट चुनें।",
    noPrice: "“{{item}}” की अभी कोई कीमत नहीं है। कीमत लिखें।",
    amount: "इस लाइन की मात्रा और कीमत जाँचें।",
  },
};
