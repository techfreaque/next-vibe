import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    experimentPrimary: "वैरिएंट के हिसाब से प्रयोग का नतीजा",
  },
  tags: {
    leads: "leads",
    analytics: "analytics",
    experiments: "experiments",
  },
  enums: {
    experiment: {
      all: "सभी प्रयोग",
      modelStarterV1: "मॉडल स्टार्टर प्रॉम्प्ट (v1)",
      pricingGuestSignupV1: "प्राइसिंग गेस्ट कार्ड (v1)",
      lowCreditPackNudgeV1: "कम बैलेंस पर पैक सुझाव (v1)",
      guestCreditWallV1: "गेस्ट क्रेडिट सीमा सहायता (v1)",
    },
    gateStatus: {
      underpowered: "अपर्याप्त सैंपल",
      instrumentationAlert: "माप चेतावनी",
      winner: "विजेता",
      retire: "बंद करें",
      keepRunning: "जारी रखें",
    },
  },
  get: {
    title: "ग्रोथ प्रयोग",
    titleShort: "प्रयोग",
    description:
      "सक्रिय ग्रोथ प्रयोगों की दैनिक और कुल रिपोर्ट: मानव एक्सपोज़र, CTA क्लिक, परिपक्व परिणाम, SRM जांच और 95% विश्वास अंतराल।",
    fields: {
      experiment: {
        label: "प्रयोग",
        description: "सभी प्रयोग देखें या कोई एक चुनें।",
      },
      startedAt: {
        label: "रिपोर्ट की शुरुआत (UTC)",
        description: "UTC में तारीख और समय ISO 8601 प्रारूप में दर्ज करें।",
      },
    },
    response: {
      startedAt: "लॉन्च समय (UTC)",
      queriedAt: "पूछताछ समय (UTC)",
      experiments: "प्रयोग सारांश",
      daily: "दैनिक UTC विवरण",
    },
    errors: {
      unauthorized: {
        title: "अनधिकृत",
        description: "परिणाम देखने के लिए एडमिन के रूप में साइन इन करें।",
      },
      validation: {
        title: "अमान्य पैरामीटर",
        description:
          "ISO 8601 प्रारूप में सही तारीख और समय दर्ज करें, जैसे 2026-11-28T01:19:00Z।",
      },
      server: {
        title: "रिपोर्ट विफल",
        description: "प्रयोग रिपोर्ट की गणना नहीं हो सकी।",
      },
      unknown: {
        title: "अज्ञात त्रुटि",
        description: "डेटा लोड करते समय अनपेक्षित त्रुटि हुई।",
      },
      network: {
        title: "नेटवर्क त्रुटि",
        description: "सर्वर से संपर्क नहीं हो सका।",
      },
      forbidden: {
        title: "अनुमति नहीं",
        description: "एडमिन अनुमति आवश्यक है।",
      },
      notFound: {
        title: "कोई डेटा नहीं",
        description: "इस क्वेरी के लिए कोई डेटा नहीं मिला।",
      },
      unsavedChanges: {
        title: "बिना सहेजे बदलाव",
        description: "फ़िल्टर बदलाव लागू करें या रद्द करें।",
      },
      conflict: {
        title: "टकराव",
        description: "डेटा बदल गया है। रिपोर्ट रीफ़्रेश करें।",
      },
    },
    success: {
      title: "प्रयोग लोड हुए",
      description: "ग्रोथ प्रयोग मेट्रिक्स तैयार हैं।",
    },
  },
  widget: {
    loading: "प्रयोग मेट्रिक्स लोड हो रहे हैं...",
    dailyTitle: "दैनिक UTC विवरण",
    colExperiment: "प्रयोग",
    colArm: "वैरिएंट",
    colDay: "UTC दिन",
    colCrossovers: "क्रॉसओवर",
    colModelUse24h: "मॉडल उपयोग 24घं",
    colChat24h: "पहली चैट 24घं",
    colPackRefunds: "पैक रिफंड",
    metric: "माप",
    sampleSize: "विश्लेषण योग्य नमूना",
    gate: "मूल्यांकन",
    liftLabel: "परीक्षण समूह से नियंत्रण समूह घटाने पर",
    intervalLabel: "95% विश्वास अंतराल",
    noInterval: "पर्याप्त डेटा नहीं है",
    unavailable: "उपलब्ध नहीं",
    armDetails: "समूहों का विवरण",
    srmLabel: "मानव ट्रैफ़िक का बँटवारा (p-मान)",
    dailySignups: "7 दिनों के भीतर दर्ज साइनअप",
    dailyPackBuyers: "दर्ज पैक खरीदार",
    colRaw: "कुल प्रदर्शन",
    colHuman: "वास्तविक लोगों को दिखाया गया",
    colClicks: "बटन क्लिक",
    colMature24h: "पूरे 24 घंटे की निगरानी",
    colMature7d: "पूरे 7 दिनों की निगरानी",
    colSignups7d: "साइनअप (पूरे 7 दिन / दर्ज)",
    colPackBuyers: "पैक खरीदार (पूरे 7 दिन / दर्ज)",
    colPaidObs: "दर्ज भुगतानकर्ता",
    colPackNetUsd: "पैक से शुद्ध आय (USD)",
    empty: "इस अवधि में किसी दिन कोई प्रदर्शन दर्ज नहीं हुआ।",
    intervalRange: "{{low}} से {{high}}",
    percentagePoints: "{{value}} प्रतिशत अंक",
    reportWindow: "{{start}} – {{end}} (UTC)",
    arm: {
      control: "नियंत्रण",
      treatment: "परीक्षण",
    },
    lifecycle: {
      active: "सक्रिय",
      ended: "पूरा हुआ",
      pending_approval: "मंज़ूरी बाकी",
    },
    primaryMetric: {
      usedModel24h: "24 घंटे के भीतर मॉडल का उपयोग",
      signedUp7d: "7 दिनों के भीतर साइनअप",
      netPackRevenue7dUsd: "7 दिनों में प्रति प्रतिभागी पैक से शुद्ध आय (USD)",
    },
  },
};
