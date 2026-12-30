import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  churnMail: {
    canceled: "रद्द हुई",
    scheduled: "बिलिंग अवधि के अंत में समाप्त होगी",
    protectiveIntro:
      "कार्ड धोखाधड़ी से बचाव के लिए सदस्यता समाप्त की गई। इसे सामान्य रद्दीकरण की गणना में न जोड़ें और प्रतिक्रिया या वापसी का ईमेल न भेजें।",
    disputedIntro:
      "कार्ड जारीकर्ता ने भुगतान की सूचना दी या उस पर आपत्ति की। राशि लौटा दी गई और योजना समाप्त हो गई। प्रतिक्रिया या वापसी का ईमेल न भेजें। यह सूचना उस पिछली सूचना की जगह लेती है जिसमें कारण नहीं था।",
    plan: "योजना",
    provider: "प्रदाता",
    status: "स्थिति",
    accessEnds: "पहुँच समाप्त होगी",
    subscribed: "सदस्यता की तारीख",
    gross: "कुल भुगतान",
    refunded: "लौटाई गई राशि",
    net: "शुद्ध आय",
    trigger: "कारण बना",
    reason: "कारण",
    feedback: "प्रतिक्रिया",
    comment: "टिप्पणी",
    source: "सूचना का माध्यम",
    case: "मामले की आईडी",
    refund: "कार्ड जारीकर्ता की आपत्ति के बाद लौटाई गई राशि",
    user: "उपयोगकर्ता आईडी",
    subscription: "सदस्यता आईडी",
    unknown: "कोई कारण नहीं दिया गया",
    days: "{{count}} दिन",
    active: "पहुँच समाप्त होने तक",
    protective: "कार्ड धोखाधड़ी से बचाव के लिए राशि वापस",
    actorAdmin: "प्रशासक ने किया",
    actorCard: "अवरुद्ध कार्ड के कारण अपने आप",
    actorRule: "नई और अप्रयुक्त योजना पर क्रेडिट पैक खरीदने के जोखिम नियम के तहत अपने आप",
  },
  checkout: {
    title: "सब्सक्रिप्शन चेकआउट बनाएँ",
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
        title: "चेकआउट सेशन कॉन्फ़िगरेशन",
        description: "चेकआउट सेशन के पैरामीटर सेट करें",
      },
      response: {
        title: "चेकआउट रिस्पॉन्स",
        description: "चेकआउट सेशन का रिस्पॉन्स डेटा",
      },
      errors: {
        alreadySubscribed: {
          title: "पहले से सब्सक्राइब्ड",
          description: "आपके पास पहले से एक एक्टिव सब्सक्रिप्शन है",
        },
        validation: {
          title: "वैलिडेशन एरर",
          description: "चेकआउट के पैरामीटर ग़लत हैं",
          reason: {
            enterpriseCustomPricing: "ENTERPRISE प्लान के लिए कस्टम प्राइसिंग चाहिए",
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
          title: "नहीं मिला",
          description: "चेकआउट सेशन नहीं मिला",
        },
        server: {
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

    plans: {
      starter: {
        title: "Starter",
      },
    },

    billing: {
      monthly: "मासिक",
      yearly: "सालाना",
    },
  },

  category: "बिलिंग",

  tags: {
    subscription: "सब्सक्रिप्शन",
    billing: "बिलिंग",
    get: "देखें",
    create: "बनाएँ",
    update: "अपडेट करें",
    cancel: "रद्द करें",
  },

  plans: {
    starter: {
      title: "Starter प्लान",
    },
    professional: {
      title: "Professional प्लान",
    },
    premium: {
      title: "Premium प्लान",
    },
    enterprise: {
      title: "Enterprise प्लान",
    },
  },

  billing: {
    monthly: "मासिक",
    yearly: "सालाना",
  },

  get: {
    title: "सब्सक्रिप्शन पाएँ",
    titleShort: "मेरा सब्सक्रिप्शन",
    description: "मौजूदा सब्सक्रिप्शन की जानकारी पाएँ",
    form: {
      title: "सब्सक्रिप्शन की जानकारी",
      description: "अपने मौजूदा सब्सक्रिप्शन की जानकारी देखें",
    },
  },

  post: {
    title: "सब्सक्रिप्शन बनाएँ",
    titleShort: "सेशन बनाएँ",
    description: "नया सब्सक्रिप्शन बनाएँ",
    form: {
      title: "सब्सक्रिप्शन बनाना",
      description: "चुने हुए प्लान के साथ नया सब्सक्रिप्शन बनाएँ",
    },
    errors: {
      validation: {
        title: "अमान्य इनपुट",
        description: "अपने सब्सक्रिप्शन की जानकारी जाँचें और दोबारा कोशिश करें",
      },
      network: {
        title: "कनेक्शन एरर",
        description: "कनेक्ट नहीं हो सका। अपना इंटरनेट कनेक्शन जाँचें",
      },
      unauthorized: {
        title: "साइन इन ज़रूरी है",
        description: "सब्सक्रिप्शन बनाने के लिए साइन इन करें",
      },
      forbidden: {
        title: "एक्सेस नहीं मिला",
        description: "आपको सब्सक्रिप्शन बनाने की अनुमति नहीं है",
      },
      notFound: {
        title: "प्लान नहीं मिला",
        description: "आपका चुना हुआ सब्सक्रिप्शन प्लान नहीं मिला",
      },
      server: {
        title: "कुछ गड़बड़ हुई",
        description: "हम आपका सब्सक्रिप्शन नहीं बना सके। दोबारा कोशिश करें",
      },
      unknown: {
        title: "अनपेक्षित एरर",
        description: "कुछ अनपेक्षित हुआ। दोबारा कोशिश करें",
      },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "आपके कुछ बदलाव सेव नहीं हुए हैं",
      },
      conflict: {
        title: "सब्सक्रिप्शन मौजूद है",
        description: "आपके पास पहले से एक एक्टिव सब्सक्रिप्शन है",
      },
    },
    success: {
      title: "सब्सक्रिप्शन बन गया",
      description: "आपका सब्सक्रिप्शन सफलतापूर्वक एक्टिवेट हो गया है",
    },
  },

  put: {
    title: "सब्सक्रिप्शन अपडेट करें",
    titleShort: "सब्सक्रिप्शन अपडेट करें",
    description: "मौजूदा सब्सक्रिप्शन अपडेट करें",
    form: {
      title: "सब्सक्रिप्शन अपडेट",
      description: "अपना सब्सक्रिप्शन प्लान या बिलिंग अवधि बदलें",
    },
    errors: {
      validation: {
        title: "अमान्य अपडेट",
        description: "अपने बदलाव जाँचें और दोबारा कोशिश करें",
      },
      network: {
        title: "कनेक्शन एरर",
        description: "आपके बदलाव सेव नहीं हो सके। दोबारा कोशिश करें",
      },
      unauthorized: {
        title: "साइन इन ज़रूरी है",
        description: "सब्सक्रिप्शन अपडेट करने के लिए साइन इन करें",
      },
      forbidden: {
        title: "एक्सेस नहीं मिला",
        description: "आपको इस सब्सक्रिप्शन को अपडेट करने की अनुमति नहीं है",
      },
      notFound: {
        title: "सब्सक्रिप्शन नहीं मिला",
        description: "अपडेट करने के लिए आपका सब्सक्रिप्शन नहीं मिला",
      },
      server: {
        title: "अपडेट विफल रहा",
        description: "हम आपके बदलाव सेव नहीं कर सके। दोबारा कोशिश करें",
      },
      unknown: {
        title: "अनपेक्षित एरर",
        description: "कुछ अनपेक्षित हुआ। दोबारा कोशिश करें",
      },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "आपके कुछ बदलाव सेव नहीं हुए हैं",
      },
      conflict: {
        title: "अपडेट में टकराव",
        description: "आपका सब्सक्रिप्शन बदल गया है। रिफ़्रेश करके दोबारा कोशिश करें",
      },
    },
    submit: {
      label: "सब्सक्रिप्शन अपडेट करें",
      loading: "अपडेट हो रहा है...",
    },
    success: {
      title: "सब्सक्रिप्शन अपडेट हो गया",
      description: "आपका सब्सक्रिप्शन सफलतापूर्वक अपडेट हो गया है",
    },
  },

  delete: {
    title: "सब्सक्रिप्शन रद्द करें",
    titleShort: "सब्सक्रिप्शन रद्द करें",
    description: "अपना सब्सक्रिप्शन रद्द करें",
    warning: "सब्सक्रिप्शन रद्द करने पर बिलिंग अवधि के अंत में आपका एक्सेस ख़त्म हो जाएगा।",
    form: {
      title: "सब्सक्रिप्शन रद्द करना",
      description: "वैकल्पिक सेटिंग्स के साथ अपना सब्सक्रिप्शन रद्द करें",
    },
    errors: {
      validation: {
        title: "अमान्य रिक्वेस्ट",
        description: "अपने रद्दीकरण की जानकारी जाँचें और दोबारा कोशिश करें",
      },
      network: {
        title: "कनेक्शन एरर",
        description: "रद्दीकरण प्रोसेस नहीं हो सका। दोबारा कोशिश करें",
      },
      unauthorized: {
        title: "साइन इन ज़रूरी है",
        description: "सब्सक्रिप्शन रद्द करने के लिए साइन इन करें",
      },
      forbidden: {
        title: "एक्सेस नहीं मिला",
        description: "आपको इस सब्सक्रिप्शन को रद्द करने की अनुमति नहीं है",
      },
      notFound: {
        title: "सब्सक्रिप्शन नहीं मिला",
        description: "रद्द करने के लिए आपका सब्सक्रिप्शन नहीं मिला",
      },
      server: {
        title: "रद्दीकरण विफल रहा",
        description: "हम आपका सब्सक्रिप्शन रद्द नहीं कर सके। दोबारा कोशिश करें",
      },
      unknown: {
        title: "अनपेक्षित एरर",
        description: "कुछ अनपेक्षित हुआ। दोबारा कोशिश करें",
      },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "आपके कुछ बदलाव सेव नहीं हुए हैं",
      },
      conflict: {
        title: "रद्दीकरण में टकराव",
        description:
          "आपके सब्सक्रिप्शन का स्टेटस बदल गया है। रिफ़्रेश करके दोबारा कोशिश करें",
      },
    },
    submit: {
      label: "सब्सक्रिप्शन रद्द करें",
      loading: "रद्द हो रहा है...",
    },
    success: {
      title: "सब्सक्रिप्शन रद्द हो गया",
      description: "आपका सब्सक्रिप्शन सफलतापूर्वक रद्द हो गया है",
    },
  },

  form: {
    fields: {
      planId: {
        label: "सब्सक्रिप्शन प्लान",
        description: "अपना सब्सक्रिप्शन प्लान चुनें",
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
        description: "अपना पेमेंट प्रोवाइडर चुनें",
      },
      catalogProductId: {
        label: "कैटलॉग प्रोडक्ट",
        description: "इस सब्सक्रिप्शन के लिए कैटलॉग प्रोडक्ट से जोड़ें",
      },
      cancelAtPeriodEnd: {
        label: "अवधि के अंत में रद्द करें",
        description: "मौजूदा अवधि के अंत में सब्सक्रिप्शन रद्द करें",
      },
      reason: {
        label: "आप क्यों रद्द कर रहे हैं?",
        description: "वैकल्पिक। सबसे करीबी वजह चुनें।",
        placeholder: "वजह चुनें",
      },
      comment: {
        label: "हमें क्या ठीक करना चाहिए?",
        description: "वैकल्पिक। आपकी बात सीधे टीम तक पहुँचती है।",
        placeholder: "किस बात से आप रुक जाते?",
      },
    },
  },

  response: {
    checkoutUrl: "चेकआउट URL",
    sessionId: "सेशन ID",
    hasSubscription: "सब्सक्रिप्शन है",
    id: "सब्सक्रिप्शन ID",
    userId: "यूज़र ID",
    status: "सब्सक्रिप्शन स्टेटस",
    planId: "प्लान ID",
    billingInterval: "बिलिंग अवधि",
    currentPeriodStart: "मौजूदा अवधि की शुरुआत",
    currentPeriodEnd: "मौजूदा अवधि का अंत",
    renewalCharge: "अगला पेमेंट",
    accountCurrency: "खाते की मुद्रा",
    cancelAtPeriodEnd: "अवधि के अंत में रद्द करें",
    cancelAt: "रद्द होने की तारीख़",
    canceledAt: "रद्द किया गया",
    endedAt: "समाप्त हुआ",
    gracePeriodEndsAt: "ग्रेस पीरियड खत्म होने की तारीख",
    retryPaymentUrl: "पेमेंट दोबारा करने का लिंक",
    cardCountry: "कार्ड का देश",
    recentCardAuthFailure: "हाल में कार्ड ऑथेंटिकेशन फेल हुआ",
    oneTime: "एक बार का पेमेंट",
    canPayAgain: "दोबारा पेमेंट हो सकता है",
    canKeep: "जारी रखा जा सकता है",
    upiAvailable: "UPI उपलब्ध",
    checkoutProviders: "उपलब्ध पेमेंट तरीके",
    nowPaymentsAcceptsCards: "क्रिप्टो चेकआउट में कार्ड चलता है",
    cardPaymentsBlocked: "कार्ड पेमेंट बंद है",
    cryptoMinUsd: "क्रिप्टो न्यूनतम राशि (USD)",
    unpaidCheckout: "अधूरा चेकआउट",
    trialStart: "ट्रायल शुरू होने की तारीख़",
    trialEnd: "ट्रायल ख़त्म होने की तारीख़",
    success: "ऑपरेशन सफल रहा",
    message: "स्टेटस मैसेज",
    subscriptionId: "सब्सक्रिप्शन ID",
    stripeCustomerId: "Stripe कस्टमर ID",
    updatedFields: "अपडेट किए गए फ़ील्ड",
    endsAt: "समाप्ति तिथि",
    createdAt: "बनाने का समय",
    updatedAt: "अपडेट का समय",
    provider: "पेमेंट प्रोवाइडर",
    providerSubscriptionId: "प्रोवाइडर सब्सक्रिप्शन ID",
  },

  errors: {
    tierChange: {
      pastDue: "आपका पिछला रिन्यूअल अभी बाकी है। पहले अपना प्लान रिन्यू करें, फिर बदलें।",
      notActive: "आपका प्लान एक्टिव नहीं है। इसके बजाय नया प्लान शुरू करें।",
      oneTime: "इस प्लान का पेमेंट एक बार हुआ है। इसके ख़त्म होने पर नया प्लान चुनें।",
      cryptoNotSupported:
        "क्रिप्टो प्लान अवधि के बीच में नहीं बदले जा सकते। यह प्लान ख़त्म होने पर नया प्लान चुनें।",
      paymentRequired:
        "आपका बैंक अपग्रेड के लिए कन्फ़र्मेशन माँग रहा है। पूरा करने के लिए इनवॉइस खोलें: {{url}}",
      failed: "प्लान बदलना विफल रहा: {{error}}",
      upgraded:
        "{{plan}} पर अपग्रेड हो गया। इस अवधि के लिए {{credits}} एक्स्ट्रा क्रेडिट जुड़ गए।",
      changed: "{{plan}} पर स्विच हो गया।",
      downgraded:
        "अगले रिन्यूअल पर {{plan}} पर स्विच होगा। तब तक आपके मौजूदा क्रेडिट बने रहेंगे।",
      unchanged: "आप पहले से इसी प्लान पर हैं।",
      yearlyAtRenewal:
        "सालाना प्लान रिन्यूअल पर बदलते हैं, ताकि आपका कोई भी पेड महीना बेकार न जाए। साल ख़त्म होने पर नया प्लान चुनें, या पहले बदलना हो तो सपोर्ट को लिखें।",
      cardUnavailable:
        "कार्ड पेमेंट अभी उपलब्ध नहीं है। थोड़ी देर बाद फिर कोशिश करें, या सपोर्ट को लिखें, हम आपका प्लान बदल देंगे।",
      checkoutOpened: "नए प्लान का चेकआउट खुल रहा है...",
    },
    validation: {
      title: "वैलिडेशन एरर",
      description: "सब्सक्रिप्शन के पैरामीटर ग़लत हैं",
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
      description: "सब्सक्रिप्शन नहीं मिला",
    },
    not_found: "सब्सक्रिप्शन नहीं मिला",
    not_found_description: "माँगा गया सब्सक्रिप्शन नहीं मिला",
    server: {
      title: "सर्वर एरर",
      description: "सर्वर में आंतरिक एरर हुआ",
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
    use_checkout_flow: "सब्सक्रिप्शन खरीदने के लिए कृपया चेकआउट फ़्लो इस्तेमाल करें",
    use_checkout_flow_description:
      "सब्सक्रिप्शन सीधे नहीं बनाया जा सकता। कृपया चेकआउट प्रोसेस इस्तेमाल करें।",
    conflict: {
      title: "टकराव",
      description: "डेटा में टकराव हुआ",
    },
    sync_failed: "सब्सक्रिप्शन को डेटाबेस से सिंक नहीं किया जा सका",
    database_error: "डेटाबेस एरर हुआ: {{error}}",
    create_crashed: "सब्सक्रिप्शन बनाना विफल रहा",
    cancel_failed: "सब्सक्रिप्शन रद्द नहीं हो सका: {{error}}",
    user_not_found: "यूज़र नहीं मिला",
    stripe_customer_creation_failed: "Stripe कस्टमर नहीं बन सका",
    not_implemented_on_native:
      "नेटिव प्लेटफ़ॉर्म पर {{method}} लागू नहीं है। इस ऑपरेशन के लिए वेब वर्ज़न इस्तेमाल करें।",
    no_provider_id: "कोई पेमेंट प्रोवाइडर ID नहीं मिली",
  },

  sync: {
    failed: "सब्सक्रिप्शन सिंक नहीं हो सका: {{error}}",
    stripe_error: "Stripe सिंक एरर: {{error}}",
    success: "सब्सक्रिप्शन सिंक हो गया",
  },

  cancel: {
    success: "सब्सक्रिप्शन रद्द हो गया",
  },

  success: {
    title: "सफल",
    description: "ऑपरेशन सफल रहा",
  },

  status: {
    incomplete: "अधूरा",
    incomplete_expired: "अधूरा और एक्सपायर",
    trialing: "ट्रायल पर",
    active: "एक्टिव",
    pastDue: "बकाया",
    canceled: "रद्द",
    unpaid: "अनपेड",
    paused: "रुका हुआ",
  },

  payOnce: {
    picked: "{{plan}}: {{days}} दिनों के लिए {{credits}} क्रेडिट",
    credits: "{{days}} दिनों के लिए {{credits}} क्रेडिट",
    note: "UPI से आप {{days}} दिनों के लिए एक बार पेमेंट करते हैं, यह अपने आप रिन्यू नहीं होता। कार्ड से हर महीने रिन्यू होता है।",
    status: "एक बार का पेमेंट, {{date}} तक चालू। अपने आप रिन्यू नहीं होगा।",
    payAgain: "अगले {{days}} दिनों का पेमेंट करें",
    payAgainHint:
      "नए {{days}} दिन {{date}} से शुरू होंगे, आपका एक भी दिन बेकार नहीं जाएगा।",
    nothingToCancel:
      "इस प्लान का पेमेंट एक बार हुआ है और यह अपने आप ख़त्म हो जाएगा। रद्द करने की ज़रूरत नहीं।",
  },
  email: {
    success: {
      headline: "आप अंदर हैं। अनसेंसर्ड, कोई लेक्चर नहीं।",
      subject: "आपका {{appName}} सब्सक्रिप्शन एक्टिव है",
      previewText:
        "{{privateName}}, आप लाइव हैं। {{subscriptionCredits}} क्रेडिट/माह, {{modelCount}} चैट मॉडल, कोई पाबंदी नहीं।",
      activeBadge: "एक्टिव",
      greeting: "हैलो {{privateName}},",
      intro:
        "आपकी {{appName}} सदस्यता चालू है। अब से सभी {{modelCount}} चैट मॉडल आपके लिए उपलब्ध हैं।",
      models: {
        title: "{{modelCount}} चैट मॉडल, तीन श्रेणियों में",
        sample: "उपलब्ध मॉडलों में से कुछ:",
        mainstream: "मेनस्ट्रीम",
        mainstreamHint: "जाने-माने प्रदाताओं के AI मॉडल।",
        open: "ओपन सोर्स",
        openHint: "सार्वजनिक रूप से उपलब्ध वेट वाले AI मॉडल।",
        uncensored: "अनसेंसर्ड",
        uncensoredHint: "कम कंटेंट पाबंदियों वाले AI मॉडल।",
      },
      included: {
        title: "आपकी सदस्यता में शामिल है:",
        credits: "हर महीने {{subscriptionCredits}} क्रेडिट (अपने आप रिन्यू)",
        creditsOnce: "{{subscriptionCredits}} क्रेडिट, अभी से इस्तेमाल करें",
        ends: "एक बार का पेमेंट, {{date}} तक चालू। अपने आप रिन्यू नहीं होगा",
        nolimits: "कोई दैनिक सीमा नहीं। अपने क्रेडिट जब चाहें खर्च करें",
        uncensored:
          "विवादित सवालों, आलोचनात्मक बहस और वर्जित विषयों के लिए बिना सेंसर वाले AI मॉडल तक पहुँच",
        cancel: "अकाउंट सेटिंग्स से कभी भी रद्द करें",
      },
      cta: "अभी चैट शुरू करें",
      packs: {
        title: "अतिरिक्त क्रेडिट, कभी भी उपलब्ध",
        description:
          "अगर आपको अतिरिक्त क्रेडिट चाहिए, तो आप कभी भी {{packPrice}} में {{packCredits}} क्रेडिट खरीद सकते हैं। ये आपके मासिक बैलेंस में जुड़ते हैं और कभी खत्म नहीं होते।",
      },
      manageOnce: "अपना प्लान कभी भी यहाँ देखें:",
      manage: "अपना सब्सक्रिप्शन कभी भी मैनेज या रद्द करें:",
      manageLink: "आपकी अकाउंट सेटिंग्स",
      signoff: "चैट मुबारक,\n{{appName}} टीम",
    },
  },

  emailTemplates: {
    success: {
      name: "सब्सक्रिप्शन सफलता ईमेल",
      description: "यूज़र के सब्सक्रिप्शन एक्टिवेट करने पर भेजा जाने वाला कन्फ़र्मेशन ईमेल",
      category: "सब्सक्रिप्शन",
      preview: {
        privateName: {
          label: "यूज़र का नाम",
          description: "यूज़र का डिस्प्ले नाम",
        },
        userId: {
          label: "यूज़र ID",
          description: "यूज़र का यूनिक आइडेंटिफ़ायर",
        },
        leadId: {
          label: "लीड ID",
          description: "जुड़ी हुई लीड की पहचान",
        },
        planName: {
          label: "प्लान का नाम",
          description: "सब्सक्रिप्शन प्लान का नाम",
        },
      },
    },
  },

  widget: {
    renewal: {
      label: "अपने-आप नवीनीकरण",
      turnOff: "अपने-आप नवीनीकरण बंद करें",
      title: "अपने-आप नवीनीकरण बंद करना है?",
      description:
        "मौजूदा बिलिंग अवधि के अंत तक आपका ऐक्सेस बना रहेगा। आपकी सदस्यता का नवीनीकरण नहीं होगा।",
      keep: "अपने-आप नवीनीकरण चालू रखें",
    },
    back: "वापस",
    confirm: {
      title: "सब्सक्रिप्शन रद्द करना चाहते हैं?",
      description:
        "इससे बिलिंग अवधि के अंत में आपका एक्सेस ख़त्म हो जाएगा। इसे वापस नहीं किया जा सकता।",
      cancel: "सब्सक्रिप्शन रखें",
      proceed: "हाँ, रद्द करें",
    },
  },

  title: "आपका सब्सक्रिप्शन",
  description: "अपना सब्सक्रिप्शन और बिलिंग मैनेज करें",
  notAvailable: "लागू नहीं",
  canceledOn: "रद्द करने की तारीख़",
  endedOn: "समाप्त होने की तारीख़",
  billingInterval: "बिलिंग अवधि",
  currentPeriodStart: "मौजूदा अवधि की शुरुआत",
  endsOn: "समाप्ति तिथि",
  nextBillingDate: "अगली बिलिंग तिथि",
  cancellation: {
    title: "सब्सक्रिप्शन रद्द होना तय है",
    description:
      "आपका सब्सक्रिप्शन {{date}} को रद्द हो जाएगा। तब तक आपका एक्सेस बना रहेगा।",
    keep: {
      button: "{{plan}} जारी रखें",
      note:
        "इसे जारी रखें तो आज कुछ नहीं देना है। फिर यह {{date}} को रिन्यू होगा।",
      notePrice:
        "इसे जारी रखें तो आज कुछ नहीं देना है, फिर {{date}} को {{price}} देने होंगे।",
      failed:
        "यह नहीं हो पाया। {{plan}} अब भी ऊपर दी गई तारीख को खत्म होगा। फिर कोशिश करें।",
    },
  },
  canceled: {
    title: "सब्सक्रिप्शन समाप्त हो गया",
    description:
      "आपका सब्सक्रिप्शन समाप्त हो गया है। सभी फ़ीचर्स का एक्सेस वापस पाने के लिए रिन्यू करें।",
  },
  pastDue: {
    renewalPaused: "कार्ड से आपका प्लान रिन्यू नहीं हुआ",
    title: "आपका पिछला पेमेंट पूरा नहीं हुआ",
    description:
      "आपका प्लान {{date}} तक चालू रहेगा। तब तक आप क्रेडिट पैक खरीद सकते हैं।",
    reason: "अक्सर बैंक आपकी मंज़ूरी के लिए पेमेंट रोक लेता है (3D Secure या OTP)।",
    indiaMandate:
      "आपका कार्ड भारत का है: भारतीय बैंक रिकरिंग कार्ड पेमेंट सिर्फ़ मंज़ूर ई-मैंडेट से ही होने देते हैं, और ₹15,000 से ज़्यादा के हर पेमेंट पर हर बार OTP चाहिए। हर रिन्यूअल से पहले बैंक का SMS या ऐप नोटिफ़िकेशन देखते रहें।",
    retry: "पेमेंट मंज़ूर करें या दोबारा करें",
    buyPack: "क्रेडिट पैक से टॉप-अप करें",
    payCrypto: "क्रिप्टो से पेमेंट करें",
  },
  checkoutTip: {
    title: "कार्ड ने कोड माँगा?",
    body: "बैंक ऐप या SMS में OTP या 3D Secure चेक मंज़ूर करें, और कन्फ़र्म होने तक पेमेंट वाला टैब खुला रखें।",
    india:
      "भारतीय कार्ड: इंटरनेशनल ऑनलाइन पेमेंट अक्सर पहले से बंद रहते हैं। बैंक ऐप में (कार्ड कंट्रोल) इन्हें चालू करें, फिर दोबारा कोशिश करें।",
    other: "फिर भी नहीं हो रहा? दूसरा कार्ड आज़माएँ या क्रिप्टो से पेमेंट करें।",
  },
  planUnknown: {
    title: "आपका प्लान अभी लोड नहीं हो रहा",
    body: "आपके प्लान में कुछ नहीं बदला है। लोड होते ही आप फिर से ख़रीद पाएँगे।",
    retry: "फिर से कोशिश करें",
  },
  noSubscription: {
    title: "कोई प्लान चालू नहीं",
    description:
      "प्लान हर महीने सभी मॉडलों के लिए क्रेडिट जोड़ता है। जो क्रेडिट पहले से हैं, वे खत्म होने की तारीख तक रहेंगे।",
    cta: "प्लान देखें",
  },
  manage: {
    nowpayments: {
      info: "अपना NowPayments सब्सक्रिप्शन मैनेज करने के लिए कृपया सपोर्ट से संपर्क करें।",
      button: "सब्सक्रिप्शन मैनेज करें",
    },
    stripe: {
      button: "सब्सक्रिप्शन मैनेज करें",
    },
    whop: {
      button: "भुगतान का तरीका और इनवॉइस",
    },
    portal: {
      error: "कस्टमर पोर्टल नहीं खुल सका। दोबारा कोशिश करें।",
    },
  },

  enums: {
    plan: {
      subscription: "Starter",
      plus: "Plus",
      pro: "Pro",
      ultra: "Ultra",
    },
    status: {
      incomplete: "अधूरा",
      incompleteExpired: "अधूरा और एक्सपायर",
      trialing: "ट्रायल पर",
      active: "एक्टिव",
      pastDue: "बकाया",
      canceled: "रद्द",
      unpaid: "अनपेड",
      paused: "रुका हुआ",
      canceling: "रद्द हो रहा है",
    },
    billing: {
      monthly: "मासिक",
      yearly: "सालाना",
    },
    cancellation: {
      tooExpensive: "बहुत महँगा",
      missingFeatures: "ज़रूरी फ़ीचर्स नहीं हैं",
      switchingService: "दूसरी सर्विस पर जा रहे हैं",
      unused: "ज़्यादा इस्तेमाल नहीं होता",
      customerService: "ग्राहक सेवा",
      tooComplex: "बहुत जटिल",
      lowQuality: "क्वालिटी काफ़ी नहीं",
      technicalIssues: "तकनीकी दिक्कतें",
      badExperience: "खराब अनुभव",
      other: "अन्य",
    },
    cancellationTrigger: {
      customerRequest: "ग्राहक का अनुरोध",
      paymentFailed: "भुगतान विफल",
      paymentDisputed: "भुगतान पर विवाद",
      retentionPolicy: "स्वचालित रद्दीकरण",
      issuerAlertRefund: "कार्ड जारीकर्ता बैंक के विवाद अलर्ट के बाद रिफंड",
      protectiveRefund: "सुरक्षात्मक रिफंड (कार्ड धोखाधड़ी सुरक्षा)",
    },
    cancellationSource: {
      provider: "भुगतान प्रदाता",
      inApp: "ऐप में",
      admin: "एडमिन",
      system: "सिस्टम",
    },
    paymentProvider: {
      nowpayments: "NowPayments",
      stripe: "Stripe",
      whop: "Whop",
    },
  },

  quickCheckout: {
    pack: {
      title: "{{credits}} क्रेडिट",
      note: "एक बार का टॉप अप। कभी एक्सपायर नहीं होता।",
      aria: "{{credits}} क्रेडिट {{price}} में खरीदें, एक बार",
    },
    plan: {
      title: "{{credits}} क्रेडिट / माह",
      note: "{{plan}}। कभी भी रद्द करें।",
      perMonth: "/माह",
      aria: "{{plan}} शुरू करें: हर महीने {{credits}} क्रेडिट, {{price}} में",
    },
    upgrade: {
      title: "{{plan}} पर अपग्रेड करें",
      note: "{{credits}} क्रेडिट / माह",
      aria: "{{plan}} पर अपग्रेड करें: हर महीने {{credits}} क्रेडिट, {{price}} में",
      confirm:
        "इस अवधि के बचे हिस्से का अंतर आप अभी चुकाते हैं। एक्स्ट्रा क्रेडिट तुरंत जुड़ जाते हैं।",
      confirmButton: "अभी अपग्रेड करें",
      confirmCheckout:
        "नए प्लान का कार्ड चेकआउट खुलेगा। यह आज से पूरे क्रेडिट के साथ शुरू होगा, और आपके मौजूदा क्रेडिट बने रहेंगे।",
      cancel: "रद्द करें",
      working: "अपग्रेड हो रहा है...",
    },
    opening: "चेकआउट खुल रहा है...",
    secure: "कार्ड या क्रिप्टो।",
    secureCard: "कार्ड से भुगतान, कुछ ही सेकंड में।",
    allPlans: "सभी प्लान और क्रिप्टो",
    moreOptions: "क्रिप्टो और दूसरे विकल्प",
    error: "चेकआउट नहीं खुला। दोबारा कोशिश करें।",
  },
  tiers: {
    timing: {
      cancelBeforeInterval:
        "भुगतान की अवधि बदलने से पहले अपनी मौजूदा योजना में पहले से तय बदलाव रद्द करें।",
      nextAfterCheckout:
        "अगर आप आज भुगतान करते हैं, तो अगला नवीनीकरण {{date}} को {{price}} में होने की उम्मीद है। अंतिम शर्तें भुगतान पेज पर दिखेंगी।",
      replacesSchedule: "भुगतान पेज खोलते ही पहले से तय बदलाव रद्द हो जाएगा।",
      checking: "रिन्यूअल की कीमत देखी जा रही है…",
      laterUpgrade: "{{date}} को अपग्रेड करें",
      heading: "आप प्लान कब बदलना चाहते हैं?",
      downgradeHeading: "आपका मौजूदा बिलिंग पीरियड खत्म होने पर नया प्लान शुरू होगा।",
      now: "अभी अपग्रेड करें",
      nowBody:
        "आज {{price}} का भुगतान करें। नई बिलिंग अवधि आज {{credits}} क्रेडिट के साथ शुरू होगी। मौजूदा प्लान के बचे हुए दिन खत्म हो जाएंगे। मौजूदा क्रेडिट की समाप्ति की तारीखें वही रहेंगी।",
      later: "{{date}} को बदलें",
      laterBody:
        "आज कोई भुगतान नहीं होगा। {{date}} को {{price}} का भुगतान होगा और आपको {{credits}} क्रेडिट मिलेंगे। तब तक आपका मौजूदा प्लान और क्रेडिट बने रहेंगे।",
      planned: "{{date}} को {{plan}} में बदलाव · {{price}}",
      nowInstead: "इसके बजाय अभी अपग्रेड करें",
      cancel: "बदलाव रद्द करें",
      canceled: "तय किया गया बदलाव रद्द कर दिया गया है।",
      unavailable: "रिन्यूअल पर यह बदलाव अभी उपलब्ध नहीं है।",
      notPossible:
        "यह प्लान अपने आप नहीं बदल सकता। इसे कैंसल करें: जितने दिन का पेमेंट हो चुका है, तब तक यह चलेगा। उसके बाद यहीं नया प्लान चुनें। तब तक कुछ नहीं देना है।",
      cancelFailed:
        "अभी यह नहीं हो पाया। बदलाव अब भी तय है। थोड़ी देर में फिर कोशिश करें।",
      keepCurrent: "मौजूदा प्लान रखें",
    },
    examples: {
      heading: "महीने के {{credits}} क्रेडिट में क्या मिलता है",
      subheading: "कुछ पॉपुलर मॉडल्स के साथ हर महीने के मैसेज।",
      perMessage: "प्रति मैसेज लगभग {{credits}} क्रेडिट",
      messages: "लगभग {{amount}} मैसेज",
      note: "हमारे सब्सक्राइबर्स की असली चैट से मापा गया। लंबी चैट ज़्यादा क्रेडिट लेती हैं, छोटे सवाल कम।",
    },
    faq: {
      heading: "पेमेंट से पहले के सवाल",
      credit: {
        question: "एक क्रेडिट की कीमत क्या है?",
        answer:
          "एक क्रेडिट {{unitPrice}} का है। हल्के मॉडल प्रति मैसेज एक क्रेडिट से कम लेते हैं, टॉप मॉडल ज़्यादा। ऊपर के उदाहरण असली मॉडल कीमतों पर हैं।",
      },
      unused: {
        question: "बचे हुए क्रेडिट का क्या होता है?",
        answer:
          "प्लान के क्रेडिट आपके बिलिंग महीने के लिए होते हैं और रिन्यूअल पर दोबारा भर जाते हैं। क्रेडिट पैक कभी एक्सपायर नहीं होते।",
      },
      cancel: {
        question: "क्या मैं रद्द कर सकता हूँ?",
        answer:
          "हाँ, कभी भी, यहीं से। जिस अवधि का पेमेंट आप कर चुके हैं उसके ख़त्म होने तक प्लान और उसके क्रेडिट आपके पास रहते हैं।",
      },
      free: {
        question: "क्या फ़्री रहता है?",
        answer:
          "बिना खाते के हर महीने {{freeCreditsGuest}} तक मुफ़्त क्रेडिट इस्तेमाल कर सकते हैं। सत्यापित खाते को हर महीने {{freeCreditsSignedIn}} तक मुफ़्त क्रेडिट मिल सकते हैं। न्यूज़लेटर बोनस के साथ यह सीमा {{freeCreditsMax}} तक है।",
      },
      api: {
        question: "क्या प्लान से API अनलॉक होता है?",
        answer:
          "हाँ। कोई भी प्लान या क्रेडिट पैक OpenAI और Anthropic कम्पैटिबल क्लाइंट्स के लिए API keys अनलॉक करता है। फ़्री क्रेडिट से ऐसा नहीं होता।",
      },
      pay: {
        question: "मैं पेमेंट कैसे कर सकता हूँ?",
        answer: "Whop से कार्ड, या NOWPayments से क्रिप्टो।",
      },
      more: "हेल्प सेंटर में और जवाब",
    },
    heading: "अपना प्लान चुनें",
    subheading:
      "सभी {{modelCount}} मॉडल्स के लिए हर महीने नए क्रेडिट। कभी भी रद्द करें।",
    changeHeading: "प्लान बदलें",
    changeSubheading: "आप {{plan}} पर हैं: महीने के {{credits}} क्रेडिट।",
    recommended: "सुझाया गया",
    current: "आपका प्लान",
    perMonth: "/ माह",
    perYear: "/ साल",
    creditsPerMonth: "क्रेडिट / माह",
    picked: "{{plan}}: हर महीने {{credits}} क्रेडिट",
    pickedNote:
      "सभी {{modelCount}} मॉडल। क्रेडिट हर महीने रिन्यू होते हैं। कभी भी रद्द करें।",
    cta: {
      start: "{{plan}} लें",
      upgrade: "{{plan}} पर अपग्रेड करें",
      downgrade: "रिन्यूअल पर {{plan}} पर स्विच करें",
      intervalYearly: "{{plan}} सालाना पर स्विच करें",
      intervalMonthly: "{{plan}} मासिक पर स्विच करें",
      current: "आपका मौजूदा प्लान",
    },
    signInHint: "प्लान शुरू करने के लिए फ़्री अकाउंट बनाएँ।",
    cryptoHint:
      "क्रिप्टो से पेमेंट कर रहे हैं? Plus, Pro और Ultra मासिक या सालाना लेते हैं, Starter सिर्फ़ सालाना।",
    confirm: {
      upgradeTitle: "{{plan}} पर अपग्रेड करें?",
      upgradeBody:
        "इस अवधि के बचे हिस्से का अंतर आप अभी चुकाते हैं और एक्स्ट्रा क्रेडिट तुरंत जुड़ जाते हैं। अगले रिन्यूअल से: {{credits}} क्रेडिट के लिए {{price}} प्रति माह।",
      upgradeButton: "पे करें और अपग्रेड करें",
      downgradeAt: "{{date}} को योजना बदलें",
      downgradeAtBody:
        "{{date}} तक आपकी मौजूदा योजना और क्रेडिट बने रहेंगे। आज कोई शुल्क नहीं लगेगा। उस तारीख से आप {{price}} {{period}} चुकाएँगे और हर महीने {{previousCredits}} की जगह {{credits}} क्रेडिट मिलेंगे। सभी मौजूदा सुविधाएँ उपलब्ध रहेंगी।",
      downgradeTitle: "{{plan}} पर स्विच करें?",
      downgradeBody:
        "{{date}} को आपके अगले रिन्यूअल से शुरू होगा। तब तक आपका मौजूदा प्लान और क्रेडिट बने रहेंगे। उसके बाद: {{credits}} क्रेडिट के लिए {{price}} प्रति माह।",
      downgradeButton: "रिन्यूअल पर स्विच करें",
      intervalTitle: "बिलिंग बदलें?",
      intervalBody:
        "आपकी बिलिंग अवधि आज से दोबारा शुरू होती है और Stripe अनुपातिक अंतर सेटल करता है। नया प्लान: {{plan}}, {{price}}{{period}}, महीने के {{credits}} क्रेडिट।",
      intervalButton: "बिलिंग स्विच करें",
      checkoutNowBody:
        "कार्ड से भुगतान करते समय आप {{price}} {{period}} चुकाएँगे। {{plan}} आज से शुरू होगा और हर महीने {{credits}} क्रेडिट देगा। आपके मौजूदा क्रेडिट की समाप्ति की तारीखें वही रहेंगी और पुरानी योजना का नवीनीकरण बंद हो जाएगा।",
      checkoutLaterBody:
        "आज आप कार्ड से {{price}} {{period}} चुकाएँगे। {{plan}} {{date}} से शुरू होगा, जब आपकी भुगतान की हुई अवधि खत्म होगी। तब तक आपकी मौजूदा योजना और क्रेडिट बने रहेंगे।",
      checkoutButton: "चेकआउट पर जाएँ",
      cancel: "अभी नहीं",
      working: "स्विच हो रहा है...",
    },
    packsLocked: {
      title: "क्रेडिट पैक: {{credits}} क्रेडिट के लिए {{price}}",
      body: "पैक एक एक्टिव प्लान को टॉप अप करते हैं। प्लान शुरू करें, फिर क्रेडिट कम पड़ने पर कभी भी पैक जोड़ें। वे कभी एक्सपायर नहीं होते।",
    },
    topUp: {
      heading: "टॉप अप",
      subheading:
        "रिन्यूअल से पहले क्रेडिट कम पड़ रहे हैं? पैक आपके प्लान के ऊपर जुड़ते हैं और कभी एक्सपायर नहीं होते।",
    },
  },
  buy: {
    provider: {
      stripe: "कार्ड, PayPal और वॉलेट",
      stripeDescription: "Stripe से कार्ड, PayPal, Apple Pay, Google Pay",
      nowpayments: "क्रिप्टो (NowPayments)",
      nowpaymentsDescription: "Bitcoin, Ethereum और दूसरे से पेमेंट करें",
      cryptoAmountTooLow:
        "यह राशि क्रिप्टो की न्यूनतम सीमा से कम है। सालाना बिलिंग या बड़ा प्लान चुनें।",
    },
    login: "साइन इन करें",
    signup: "फ़्री साइन अप करें",
  },

  meta: {
    subscription: {
      title: "सब्सक्रिप्शन",
      description: "अपना सब्सक्रिप्शन और बिलिंग मैनेज करें",
    },
    buyCredits: {
      title: "क्रेडिट खरीदें",
      description: "अपने अकाउंट के लिए एक्स्ट्रा क्रेडिट खरीदें",
    },
    history: {
      title: "बिलिंग हिस्ट्री",
      description: "अपनी बिलिंग और ट्रांज़ैक्शन हिस्ट्री देखें",
    },
    overview: {
      title: "सब्सक्रिप्शन ओवरव्यू",
      description: "अपने सब्सक्रिप्शन का स्टेटस और जानकारी देखें",
    },
  },
};
