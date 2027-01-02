import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  guardianConsent:
    "अगर आपकी उम्र 18 साल से कम है, तो खरीदारी या सदस्यता के लिए माता-पिता या कानूनी अभिभावक की सहमति चाहिए।",
  title: "सब्सक्रिप्शन चेकआउट बनाएँ",
  titleShort: "चेकआउट",
  description: "सब्सक्रिप्शन के लिए Stripe चेकआउट सेशन बनाएँ",
  category: "सब्सक्रिप्शन",

  tags: {
    subscription: "सब्सक्रिप्शन",
    checkout: "चेकआउट",
    stripe: "stripe",
  },

  form: {
    title: "चेकआउट कॉन्फ़िगरेशन",
    description: "चेकआउट सेशन के पैरामीटर सेट करें",
    fields: {
      planId: {
        label: "सब्सक्रिप्शन प्लान",
        description: "सब्सक्रिप्शन प्लान चुनें",
        placeholder: "प्लान चुनें",
      },
      billingInterval: {
        label: "बिलिंग अवधि",
        description: "बिलिंग की आवृत्ति चुनें",
        placeholder: "बिलिंग अवधि चुनें",
      },
      payOnce: {
        label: "30 दिनों के लिए एक बार पेमेंट",
        description:
          "सिर्फ़ भारत में UPI से। एक पेमेंट में मासिक प्लान के 30 दिन, यह कभी रिन्यू नहीं होता।",
      },
      prefillPaymentEmail: {
        label: "पेमेंट पेज पर मेरा ईमेल भर दें",
        description:
          "सिर्फ़ क्रिप्टो और NOWPayments से कार्ड पेमेंट के लिए। हम आपका कन्फ़र्म ईमेल ChangeNOW को भेजते हैं, जो यह पेमेंट पेज चलाता है, ताकि आपको उसे टाइप न करना पड़े। बंद करने पर फ़ील्ड खाली रहेगा।",
      },
      provider: {
        label: "पेमेंट प्रोवाइडर",
        description: "चुनें कि आप कैसे पेमेंट करना चाहते हैं",
        placeholder: "पेमेंट प्रोवाइडर चुनें",
      },
      metadata: {
        label: "मेटाडेटा",
        description: "चेकआउट सेशन के लिए अतिरिक्त मेटाडेटा",
        placeholder: "मेटाडेटा JSON में लिखें",
      },
    },
  },

  response: {
    success: "चेकआउट सेशन बन गया",
    sessionId: "Stripe सेशन ID",
    checkoutUrl: "चेकआउट URL",
    message: "स्टेटस मैसेज",
  },

  errors: {
    validation: {
      title: "वैलिडेशन एरर",
      description: "रिक्वेस्ट के पैरामीटर ग़लत हैं",
    },
    network: {
      title: "नेटवर्क एरर",
      description: "नेटवर्क कनेक्शन एरर",
    },
    unauthorized: {
      title: "अनधिकृत",
      description: "ऑथेंटिकेशन ज़रूरी है",
    },
    forbidden: {
      title: "प्रतिबंधित",
      description: "एक्सेस प्रतिबंधित है",
    },
    notFound: {
      title: "नहीं मिला",
      description: "रिसोर्स नहीं मिला",
    },
    serverError: {
      title: "सर्वर एरर",
      description: "सर्वर में आंतरिक एरर हुआ",
    },
    unknown: {
      title: "अज्ञात एरर",
      description: "कोई अज्ञात एरर हुआ",
    },
    unsavedChanges: {
      title: "बिना सेव किए बदलाव",
      description: "आपके बदलाव सेव नहीं हुए हैं",
    },
    conflict: {
      title: "टकराव",
      description: "डेटा में टकराव हुआ",
    },
  },

  success: {
    title: "सफल",
    description: "चेकआउट सेशन बन गया",
  },

  post: {
    title: "चेकआउट सेशन बनाएँ",
    description: "नया सब्सक्रिप्शन चेकआउट सेशन बनाएँ",
    form: {
      title: "चेकआउट सेशन की कॉन्फ़िगरेशन",
      description: "चेकआउट सेशन के पैरामीटर सेट करें",
    },
    response: {
      title: "चेकआउट रिस्पॉन्स",
      description: "चेकआउट सेशन का रिस्पॉन्स डेटा",
    },
    errors: {
      planUnknown:
        "हम आपका मौजूदा प्लान नहीं पढ़ पाए, इसलिए पेमेंट नहीं खोला। कोई पैसा नहीं कटा। थोड़ी देर में फिर से कोशिश करें।",
      alreadySubscribed: {
        detail: "आपके पास पहले से एक एक्टिव सब्सक्रिप्शन है (यूज़र {{userId}})",
        title: "पहले से सब्सक्राइब्ड",
        description: "आपके पास पहले से एक एक्टिव सब्सक्रिप्शन है",
      },
      validation: {
        title: "वैलिडेशन एरर",
        description: "चेकआउट के पैरामीटर ग़लत हैं",
        reason: {
          yearlyNotAvailable:
            "सालाना बिलिंग सिर्फ़ {{plan}} प्लान के लिए उपलब्ध है। मासिक चुनें।",
        },
      },
      network: {
        title: "नेटवर्क एरर",
        description: "नेटवर्क कनेक्शन एरर",
      },
      unauthorized: {
        title: "अनधिकृत",
        description: "ऑथेंटिकेशन ज़रूरी है",
      },
      forbidden: {
        title: "प्रतिबंधित",
        description: "एक्सेस प्रतिबंधित है",
      },
      notFound: {
        detail: "यूज़र {{userId}} के लिए कोई अकाउंट नहीं मिला",
        title: "नहीं मिला",
        description: "चेकआउट सेशन नहीं मिला",
      },
      server: {
        detail: "चेकआउट शुरू नहीं हो सका: {{error}}",
        title: "सर्वर एरर",
        description: "सर्वर में आंतरिक एरर हुआ",
      },
      unknown: {
        title: "अज्ञात एरर",
        description: "कोई अज्ञात एरर हुआ",
      },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "आपके बदलाव सेव नहीं हुए हैं",
      },
      conflict: {
        title: "टकराव",
        description: "डेटा में टकराव हुआ",
      },
    },
    success: {
      title: "सफल",
      description: "चेकआउट सेशन बन गया",
    },
  },

  error: "चेकआउट के दौरान एरर हुआ",
  errorDetail: "चेकआउट विफल रहा: {{error}}",

  plans: {
    starter: {
      title: "Starter",
    },
    plus: {
      title: "Plus",
    },
    pro: {
      title: "Pro",
    },
    ultra: {
      title: "Ultra",
    },
  },

  enums: {
    paymentProvider: {
      stripe: "Stripe",
      nowpayments: "NowPayments",
      whop: "Whop",
    },
  },

  billing: {
    monthly: "मासिक",
    yearly: "सालाना",
  },
  partialCrypto: {
    shortfall: "{{shortfall}} {{currency}} कम मिले।",
    proportional: "{{fullCredits}} में से {{credits}} क्रेडिट दिए गए।",
    scheduled:
      "भुगतान की गई अवधि शुरू होने पर {{fullCredits}} में से {{credits}} क्रेडिट दिए जाएँगे।",
    active:
      "आपका प्लान अपनी सामान्य बिलिंग अवधि के लिए सक्रिय हो गया है। अगले नवीनीकरण पर पूरी कीमत लागू होगी।",
    remainderHelp: "बाकी राशि के भुगतान के लिए सहायता टीम से संपर्क करें",
    credited: "आपके बैलेंस में {{credits}} क्रेडिट जोड़े गए।",
    title: "क्रिप्टो भुगतान की राशि कम है",
    checkTitle: "अपना क्रिप्टो भुगतान देखें",
    reference: "NOWPayments संदर्भ {{paymentId}}।",
    amounts: "{{expected}} {{currency}} में से {{received}} {{currency}} मिले।",
    body: "इन भुगतानों के लिए अभी क्रेडिट नहीं जुड़े हैं। और राशि भेजने से पहले सहायता टीम से संपर्क करें।",
    checkBody:
      "भुगतान की स्थिति अपडेट होने में थोड़ा समय लग सकता है। स्थिति देखने के लिए यह पेज रीफ़्रेश करें या और राशि भेजने से पहले सहायता टीम से संपर्क करें।",
    support: "सहायता टीम से संपर्क करें",
    sendExact:
      "क्रिप्टो से भुगतान करते समय पक्का करें कि चेकआउट पर दिखाई गई पूरी राशि NOWPayments को मिले। अगर आपका वॉलेट या एक्सचेंज निकासी शुल्क काटता है, तो उसे भेजी जाने वाली राशि में जोड़ें।",
  },
  availability: {
    purchaseDeclined:
      "इस खरीदारी के लिए कार्ड से भुगतान उपलब्ध नहीं है। मदद के लिए अपने खाते से सहायता टीम से संपर्क करें।",
    purchaseDeclinedCrypto:
      "इस खरीदारी के लिए कार्ड से भुगतान उपलब्ध नहीं है। भुगतान के समय क्रिप्टो का विकल्प दिखे तो उसे चुनें। मदद के लिए आप अपने खाते से सहायता टीम से संपर्क कर सकते हैं।",
    purchaseDeclinedForNow:
      "अभी कार्ड से भुगतान नहीं हो सकता। कोई पैसा नहीं कटा है। {{minutes}} मिनट बाद कार्ड से दोबारा कोशिश करें।",
    upiLabel: "UPI",
    upiDescription:
      "{{days}} दिनों के लिए एक बार पेमेंट। अपने आप रिन्यू नहीं होता। पेमेंट रुपये में, Whop के एक्सचेंज रेट पर।",
    upiUnavailable:
      "UPI सिर्फ़ भारत में और मासिक प्लान के लिए चलता है। पेमेंट का दूसरा तरीका चुनें।",
    cardRenewsDescription:
      "Visa, Mastercard और भी कई। हर महीने रिन्यू होता है, जब तक आप रद्द न करें।",
    whopCardLabel: "कार्ड",
    whopCardDescription: "Visa, Mastercard और भी कई। Whop से सुरक्षित चेकआउट।",
    cardPaused: "कार्ड पेमेंट अभी कुछ समय के लिए बंद है। क्रिप्टो से तुरंत पेमेंट करें।",
    cardPausedError:
      "कार्ड पेमेंट अभी कुछ समय के लिए बंद है। खरीदारी पूरी करने के लिए क्रिप्टो चुनें।",
    cardBlocked:
      "चोरी हुए कार्ड से होने वाली धोखाधड़ी से बचाव के लिए इस खाते पर कार्ड पेमेंट बंद है। आप अभी भी क्रिप्टो से पेमेंट कर सकते हैं।",
    cardBlockedNoCrypto:
      "चोरी हुए कार्ड से होने वाली धोखाधड़ी से बचाव के लिए इस खाते पर कार्ड पेमेंट बंद है।",
    cardBlockedAppeal: "इस निर्णय के खिलाफ अपील करें",
    prefillEmail: "पेमेंट पेज पर मेरा ईमेल भर दें (ChangeNOW को भेजा जाएगा)",
    continueToPayment: "पेमेंट के लिए आगे बढ़ें",
    nowpaymentsCardLabel: "कार्ड या क्रिप्टो (NOWPayments)",
    nowpaymentsCardDescription:
      "Visa, Mastercard, Apple Pay, Google Pay या Bitcoin, Ethereum और दूसरे",
    cryptoAmountBelowMinimum:
      "यह राशि क्रिप्टो की न्यूनतम सीमा से कम है। एक पैक और जोड़ें या बड़ा प्लान चुनें।",
    providerFailedError:
      "कार्ड पेमेंट अभी जवाब नहीं दे रहा। एक मिनट बाद फिर कोशिश करें या क्रिप्टो से पे करें।",
    cryptoFailedError:
      "क्रिप्टो पेमेंट अभी जवाब नहीं दे रहा। एक मिनट बाद फिर कोशिश करें।",
  },
  processing: {
    bankAlreadyPending:
      "इस खरीदारी के लिए बैंक खाते से भुगतान पहले से लंबित है। दोबारा कोशिश करने से पहले भुगतान पूरा होने का इंतज़ार करें।",
    failed: "भुगतान पूरा नहीं हुआ। आप किसी दूसरे तरीके से भुगतान कर सकते हैं।",
    title: "भुगतान की प्रक्रिया जारी है",
    bank: "बैंक खाते से सीधे भुगतान में आम तौर पर 2 से 5 कामकाजी दिन लगते हैं। कुछ बैंकों में इससे ज़्यादा समय लगता है।",
    delayed:
      "भुगतान सेवा अभी आपके भुगतान की पुष्टि कर रही है। इसमें कुछ कामकाजी दिन लग सकते हैं।",
    plan: "भुगतान की पुष्टि होते ही आपका प्लान अपने आप चालू हो जाएगा।",
    credits: "भुगतान की पुष्टि होते ही क्रेडिट अपने आप जुड़ जाएँगे।",
    switchCard: "अभी कार्ड से भुगतान करें",
    switchHelp: "अगर दोनों भुगतान पूरे हो गए, तो हम एक का पैसा लौटा देंगे।",
    switchError:
      "कार्ड से भुगतान का पेज नहीं खुला। फिर से कोशिश करें या भुगतान की पुष्टि का इंतज़ार करें।",
  },
  retry: {
    pendingItem: "{{item}}: अभी पेमेंट बाकी है",
    failedItem: "{{item}}: पेमेंट नहीं हो पाया",
    failedTitle: "आपका पेमेंट नहीं हो पाया",
    pendingTitle: "आपका चेकआउट पूरा नहीं हुआ",
    nothingCharged: "कोई पैसा नहीं कटा।",
    confirmingTitle: "आपका पेमेंट कन्फ़र्म हो रहा है",
    confirmingBody: "बस कुछ सेकंड लगेंगे।",
    confirmingSlow:
      "कन्फ़र्मेशन में थोड़ा और समय लग रहा है। पूरा होते ही हम आपको ईमेल करेंगे।",
    idCheck: "ID जांच के लिए कहें",
    pendingBody: "जहां छोड़ा था वहीं से जारी रखें, या किसी और तरीके से पे करें।",
    reason: {
      funds: "आपका बैंक कह रहा है कि कार्ड में पर्याप्त बैलेंस नहीं है।",
      bankDeclined: "आपके बैंक ने पेमेंट रिजेक्ट कर दिया।",
      notAllowed:
        "आपका कार्ड इस तरह की खरीदारी रोकता है। ऑनलाइन या इंटरनेशनल पेमेंट अक्सर बैंक ऐप में बंद रहते हैं।",
      security:
        "आपके बैंक ने सुरक्षा जांच के लिए इसे रोक दिया। बैंक ऐप में इसे अप्रूव करें या दूसरा कार्ड इस्तेमाल करें।",
      cardDetails:
        "कार्ड की जानकारी स्वीकार नहीं हुई। नंबर, एक्सपायरी डेट और CVC जांचें।",
      other: "पेमेंट रिजेक्ट हो गया।",
      verificationFailed: "आपके बैंक में भुगतान की पुष्टि पूरी नहीं हुई।",
      verificationExpired: "आपके बैंक में भुगतान की पुष्टि करने का समय खत्म हो गया।",
      reviewVoided: "हमारी सुरक्षा जांच ने यह पेमेंट रोक दिया।",
    },
    resumeCheckout: "चेकआउट पर वापस जाएँ",
    resumeCheckoutHint: "आपकी पसंद बनी रहेगी। चेकआउट पर पेमेंट के उपलब्ध तरीके देखें।",
    retryCard: "कार्ड से फिर कोशिश करें",
    retryCardHint: "उसी पेज पर दूसरा कार्ड भी चलता है।",
    payCrypto: "क्रिप्टो से पे करें",
    payCryptoHint: "Bitcoin, USDT, Ethereum और 100+ कॉइन। बीच में कोई बैंक नहीं।",
    packMethods:
      "कार्ड बार-बार फेल हो रहा है? उसी पेमेंट पेज पर Apple Pay, Google Pay और कुछ देशों में SEPA डायरेक्ट डेबिट से भी पेमेंट कर सकते हैं।",
    planMethods:
      "प्लान हर पीरियड रिन्यू होते हैं, इसलिए इनके लिए कार्ड या क्रिप्टो चाहिए।",
    seePlans: "प्लान देखें",
    seePacks: "क्रेडिट खरीदें",
    dismiss: "अभी नहीं",
    opening: "चेकआउट खुल रहा है",
  },
};
