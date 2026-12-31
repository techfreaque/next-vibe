import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  plansPage: {
    other: "भुगतान के दूसरे तरीके",
    benefits:
      "हर महीने ज़्यादा क्रेडिट पाएं, बिना समय सीमा वाले पैक खरीदें और API इस्तेमाल करें। उसी बैलेंस से चैट करें, बिना सेंसर वाले मॉडल भी इस्तेमाल करें, और उपलब्ध इमेज, वीडियो और वॉइस सुविधाओं का उपयोग करें।",
    renews: "{{date}} को {{price}} में रिन्यू होगा।",
    renewsOn: "{{date}} को रिन्यू होगा।",
    ends: "{{date}} को खत्म होगा। इसके बाद कोई पैसा नहीं कटेगा।",
    chatBack: "अपनी चैट पर लौटें",
    chatUnsent: "आपका लिखा मैसेज वहीं है। बस भेजना बाकी है।",
  },
  buyHeading: "प्लान और क्रेडिट पैक",
  subscription: {
    title: "क्रेडिट और सब्सक्रिप्शन",
    description: "अपने क्रेडिट और मंथली सब्सक्रिप्शन मैनेज करें",
    billingInterval: "बिलिंग अवधि",
    currentPeriodStart: "मौजूदा अवधि की शुरुआत",
    nextBillingDate: "अगली बिलिंग तारीख",
    endsOn: "सब्सक्रिप्शन खत्म होगा",
    canceledOn: "रद्द किया गया",
    endedOn: "खत्म हुआ",
    cancellation: {
      title: "सब्सक्रिप्शन रद्द होने वाला है",
      description:
        "आपका सब्सक्रिप्शन {{date}} को खत्म होगा। तब तक आपका एक्सेस बना रहेगा।",
    },
    canceled: {
      title: "सब्सक्रिप्शन रद्द हो गया",
    },
    manage: {
      stripe: {
        button: "सब्सक्रिप्शन मैनेज करें",
      },
      nowpayments: {
        button: "सब्सक्रिप्शन की जानकारी देखें",
        info: "आपका सब्सक्रिप्शन ईमेल से मैनेज होता है। NOWPayments से आए पेमेंट लिंक और सब्सक्रिप्शन की जानकारी के लिए अपना इनबॉक्स देखें।",
      },
      portal: {
        error: "बिलिंग पोर्टल नहीं खुल पाया। दोबारा कोशिश करें।",
      },
    },
    overview: {
      howItWorks: {
        title: "क्रेडिट कैसे काम करते हैं",
        description:
          "सभी मॉडल के लिए एक ही क्रेडिट बैलेंस। मुफ़्त क्रेडिट से शुरू करें या पेड प्लान चुनें।",
        expiring: {
          title: "मंथली प्लान",
          description:
            "{{minPrice}} से {{maxPrice}} प्रति महीना तक के प्लान, {{maxCredits}} क्रेडिट तक। सभी {{modelCount}} मॉडल।",
        },
        permanent: {
          title: "क्रेडिट पैक",
          description:
            "क्रेडिट पैक खरीदने के लिए सक्रिय सब्सक्रिप्शन चाहिए। हर पैक की कीमत {{packPrice}} है और उसमें {{packCredits}} क्रेडिट मिलते हैं, जिनकी अवधि कभी खत्म नहीं होती।",
        },
        free: {
          title: "फ़्री क्रेडिट",
          description:
            "बिना खाते के हर महीने {{guest}} तक मुफ़्त क्रेडिट इस्तेमाल कर सकते हैं। सत्यापित खाते को हर महीने {{signedIn}} तक मुफ़्त क्रेडिट मिल सकते हैं। न्यूज़लेटर बोनस के साथ यह सीमा {{max}} तक है। मुफ़्त क्रेडिट से API कुंजियाँ या क्रेडिट पैक खरीदने की सुविधा नहीं मिलती।",
        },
      },
      plans: {
        title: "सब्सक्रिप्शन प्लान",
        chooseLink: "प्लान तुलना करें और चुनें",
        perMonth: "{{price}} / महीना",
        creditsPerMonth: "{{credits}} क्रेडिट / महीना",
        perYear: "सालाना बिलिंग: {{price}} प्रति वर्ष",
      },
      costs: {
        title: "किस चीज़ की कितनी कीमत",
        features: {
          title: "फ़ीचर",
          braveSearchLabel: "Brave सर्च (प्रति सर्च)",
          mojeekSearchLabel: "Mojeek सर्च (प्रति सर्च)",
          yepSearchLabel: "Yep सर्च (प्रति सर्च)",
          kagiSearchLabel: "Kagi सर्च (प्रति सर्च)",
          fetchUrlLabel: "वेबसाइट को टेक्स्ट में पाएँ (प्रति फ़ेच)",
        },
      },
    },
    tabs: {
      overview: "ओवरव्यू",
      buy: "क्रेडिट खरीदें",
      history: "हिस्ट्री",
      plans: "प्लान",
    },
    purchaseSuccess: {
      planHeadline: "आपका प्लान चालू है",
      packHeadline: "आपके क्रेडिट आ गए",
      plan: "प्लान",
      credits: "क्रेडिट",
      creditsMonthly: "हर महीने {{credits}} क्रेडिट",
      creditsAdded: "आपके बैलेंस में",
      creditsPending: "कुछ सेकंड में आ रहे हैं",
      renewsOn: "रिन्यू होगा",
      activeUntil: "चालू रहेगा",
      balance: "आपका बैलेंस",
      reminder: "हर रिन्यूअल से {{days}} दिन पहले हम आपको ईमेल करेंगे।",
      startChatting: "चैट शुरू करें",
      manage: "सब्सक्रिप्शन मैनेज करें",
    },
    payment: {
      success: {
        title: "पेमेंट सफल रहा",
        subscription: "आपका सब्सक्रिप्शन चालू हो गया! आपके क्रेडिट जल्द ही उपलब्ध होंगे।",
        credits: "आपका क्रेडिट पैक खरीद लिया गया! आपके क्रेडिट जल्द ही उपलब्ध होंगे।",
      },
    },
  },
  meta: {
    category: "प्राइसिंग",
    imageAlt: "{{appName}} प्राइसिंग: हर AI मॉडल के लिए क्रेडिट",
    keywords:
      "AI चैट प्राइसिंग, अनसेंसर्ड AI कीमत, प्रति मैसेज AI, AI क्रेडिट, सस्ता AI चैट, {{appName}}",
    overview: {
      title: "अनसेंसर्ड AI सब्सक्रिप्शन व प्राइसिंग | {{appName}}",
      heading: "अनसेंसर्ड AI सब्सक्रिप्शन और प्राइसिंग",
      description:
        "बिना कार्ड हर महीने {{freeCredits}} तक फ़्री क्रेडिट। {{subPrice}} से प्लान ({{subCredits}} से {{maxCredits}} क्रेडिट) {{modelCount}} अनसेंसर्ड और टॉप AI मॉडल के लिए एक ही बैलेंस।",
    },
    buyCredits: {
      title: "AI प्लान और क्रेडिट पैक | {{appName}}",
      description:
        "प्लान {{subPrice}} से शुरू होते हैं और हर महीने {{subCredits}} क्रेडिट देते हैं। क्रेडिट पैक खरीदने के लिए सक्रिय सब्सक्रिप्शन चाहिए।",
    },
    prices: {
      title: "AI मॉडल की कीमतें | {{appName}}",
      description:
        "{{modelCount}} AI मॉडल में से हर एक का क्रेडिट खर्च: चैट, तस्वीरें, वीडियो, संगीत और आवाज़। हर महीने {{subCredits}} क्रेडिट, {{subPrice}} से।",
    },
    history: {
      title: "क्रेडिट हिस्ट्री | {{appName}}",
      description:
        "हर क्रेडिट का हिसाब: खरीदारी, मंथली ग्रांट, रेफ़रल कमाई और हर चैट की कीमत।",
    },
  },
};
