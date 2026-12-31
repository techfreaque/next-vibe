import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/hi";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  category: "रेफ़रल",
  tags: {
    referral: "रेफ़रल",
    admin: "एडमिन",
    analytics: "एनालिटिक्स",
  },
  get: {
    title: "रेफ़रल कोड रिपोर्ट",
    titleShort: "कोड रिपोर्ट",
    description:
      "एक रेफ़रल कोड शुरू से अंत तक: किसका है, क्लिक कैसे लीड, साइन अप और भुगतान करने वाले यूज़र बनते हैं, उसने कितना पैसा लाया, कितना कमीशन बना और मालिक के पेआउट।",
    fields: {
      code: {
        label: "रेफ़रल कोड",
        description: "जिस कोड की रिपोर्ट चाहिए (अक्षरों का केस मायने नहीं रखता)",
        placeholder: "रेफ़रल कोड डालें",
      },
    },
    response: {
      window: "अवधि",
      header: "कोड",
      kpis: "मुख्य आँकड़े",
      funnel: "फ़नल",
      trend: "ट्रेंड",
      balance: "मालिक का बैलेंस",
      earningsByLevel: "लेवल के हिसाब से कमीशन",
      referredUsers: "रेफ़र किए यूज़र",
      referredTotal: "कुल रेफ़र किए यूज़र",
      payouts: "मालिक के पेआउट",
    },
    widget: {
      owner: "मालिक",
      ownerEmail: "मालिक का ईमेल",
      label: "लेबल",
      noLabel: "लेबल नहीं",
      bonus: "साइन-अप बोनस",
      bonusValue: "पहले प्लान के साथ +{{credits}} क्रेडिट",
      noBonus: "कोई नहीं",
      status: "स्टेटस",
      active: "सक्रिय",
      inactive: "निष्क्रिय",
      created: "बनाया गया",
      uses: "क्रेडिट मिले साइन अप",
      editBonus: "बोनस बदलें",
      reassign: "कोड दूसरे को सौंपें",
      balance: {
        pending: "होल्ड पर (रिफ़ंड अवधि)",
        available: "कतार से पहले उपलब्ध",
        overCommitted: "खुली रिक्वेस्ट कन्फ़र्म बैलेंस से ज़्यादा हैं। सबको मंज़ूर न करें।",
        low: "खुले अनुरोधों के बाद कम राशि बचती है। मंज़ूरी से पहले जाँच लें।",
        covered: "शेष राशि खुले अनुरोधों के लिए काफ़ी है।",
      },
      levels: {
        subtitle: "इस कोड के यूज़र से, इस अवधि में",
        dimension: "लेवल",
        direct: "सीधा (कोड का मालिक)",
        upline: "अपलाइन {{level}}",
        count: "भुगतान",
        total: "कमाए",
        pending: "होल्ड पर",
        confirmed: "कन्फ़र्म",
        canceled: "रद्द",
      },
      users: {
        subtitle:
          "अब तक, सबसे ज़्यादा भुगतान करने वाले पहले। {{total}} में से {{shown}}।",
        dimension: "यूज़र",
        payments: "भुगतान",
        revenue: "राजस्व",
        commission: "कमीशन",
        signedUpAt: "साइन अप",
      },
      payouts: {
        subtitle: "इस पार्टनर की हर रिक्वेस्ट",
        amount: "राशि",
        openAll: "पेआउट में खोलें",
        requestedAt: "अनुरोध किया",
        processedAt: "निपटाया",
        paidIn: "भुगतान मुद्रा",
      },
      pickCode: "ओवरव्यू टेबल से कोड चुनें, या ऊपर लिखें।",
      pickTitle: "कोई कोड नहीं चुना",
      browseCodes: "कोड ब्राउज़ करें",
      subtitle: "एक कोड के क्लिक, साइन अप, राजस्व, कमीशन और पार्टनर का बैलेंस।",
      loading: "कोड रिपोर्ट लोड हो रही है",
    },
  },
  errors: {
    validation: {
      title: "इनपुट गलत है",
      description: "कोड और अवधि जाँचें",
    },
    unauthorized: {
      title: "साइन इन नहीं है",
      description: "रेफ़रल एनालिटिक्स देखने के लिए एडमिन के रूप में साइन इन करें",
    },
    forbidden: {
      title: "सिर्फ़ एडमिन",
      description: "रेफ़रल एनालिटिक्स सिर्फ़ एडमिन देख सकते हैं",
    },
    notFound: {
      title: "कोड नहीं मिला",
      description: "कोई रेफ़रल कोड नहीं मिला",
    },
    conflict: {
      title: "टकराव",
      description: "लोड होते समय डेटा बदल गया, दोबारा कोशिश करें",
    },
    server: {
      title: "सर्वर एरर",
      description: "कोड रिपोर्ट बन नहीं सकी",
    },
    network: {
      title: "नेटवर्क एरर",
      description: "रिक्वेस्ट सर्वर तक नहीं पहुँची",
    },
    unknown: {
      title: "अज्ञात एरर",
      description: "कुछ अनपेक्षित फ़ेल हुआ",
    },
    unsavedChanges: {
      title: "बिना सेव किए बदलाव",
      description: "पहले अपने बदलाव सेव करें या छोड़ें",
    },
    codeNotFound: "रेफ़रल कोड {{code}} मौजूद नहीं है",
  },
  success: {
    title: "लोड हुआ",
    description: "कोड रिपोर्ट लोड हुई",
  },
};
