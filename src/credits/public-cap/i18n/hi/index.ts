import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    publicCap: "public-cap",
    admin: "admin",
  },
  get: {
    perDayUnit: "क्रेडिट/दिन",
    lead: "विज़िटर",
    ip: "IP एड्रेस",
    globalCap: "दैनिक सीमा पूरी हो गई",
    leadCap: "विज़िटर की सीमा पूरी हो गई",
    ipCap: "IP की सीमा पूरी हो गई",
    singleRequest: "रिक्वेस्ट बहुत महँगी है",
    taper: "सीमा: हल्का मॉडल सुझाया गया",
    highDemandCap: "अधिक मांग सीमा (पुरानी)",
    tierLimit: "टियर की दैनिक सीमा पूरी",
    slotFull: "घंटे का स्लॉट भर गया",
    stagePrompt: "स्लॉट व्यस्त: प्रॉम्प्ट चालू",
    stageLimited: "स्लॉट व्यस्त: दैनिक सीमाएँ चालू",
    stageSlotFull: "स्लॉट ख़त्म",
    slotStepFull: "घंटे का यह हिस्सा ख़त्म",
    slotReopenWait: "अपने खुलने के मिनट का इंतज़ार",
    newcomerOnly: "नए यूज़र्स के लिए रिज़र्व",
    failClosed: "ब्लॉक किया गया, सीमा की जाँच विफल रही",
    poolReserved: "क्रेडिट रिज़र्व किए गए",
    threshold50: "सीमा का 50% इस्तेमाल हुआ (पुराना)",
    threshold80: "सीमा का 80% इस्तेमाल हुआ",
    threshold100: "सीमा पूरी तरह इस्तेमाल हो गई",
    other: "अन्य",
    changeCap: "सीमा बदलें",
    limits: "सीमाएँ",
    capHint: "बिना पेड प्लान वाले हर विज़िटर के बीच साझा",
    usedOfCap: "{{cap}} में से {{used}} इस्तेमाल हुए",
    exceededHint: "डेली रीसेट तक फ़्री विज़िटर ब्लॉक रहेंगे।",
    resetAt: "आख़िरी रीसेट {{time}}",
    title: "फ़्री टियर की सीमा",
    titleShort: "फ़्री टियर की सीमा",
    description: "आज का कुल फ़्री टियर क्रेडिट खर्च और सीमा देखें",
    container: {
      title: "फ़्री टियर की दैनिक सीमा",
      description: "बिना पेमेंट वाले यूज़र्स के लिए कुल दैनिक खर्च की सीमा",
    },
    spendToday: {
      content: "आज खर्च हुए",
    },
    capAmount: {
      content: "दैनिक सीमा",
    },
    remainingToday: {
      content: "आज बचे हुए",
    },
    percentUsed: {
      content: "इस्तेमाल हुए",
    },
    lastResetAt: {
      content: "आख़िरी रीसेट",
    },
    capExceeded: {
      content: "सीमा पार हो गई",
    },
    perLeadCap: { content: "प्रति विज़िटर" },
    perIpCap: { content: "प्रति IP एड्रेस" },
    stage: { content: "इस घंटे का चरण" },
    slotHourUtc: { content: "स्लॉट का घंटा (UTC)" },
    slotBudget: { content: "घंटे का बजट" },
    slotCarryOver: { content: "कैरी-ओवर" },
    slotAvailable: { content: "इस घंटे उपलब्ध" },
    slotSpend: { content: "इस घंटे खर्च" },
    slotPressurePercent: { content: "स्लॉट पर दबाव" },
    nextSlotAt: { content: "अगला स्लॉट" },
    slotReleased: { content: "अब तक जारी" },
    slotReleaseStep: { content: "जारी होने का हिस्सा" },
    nextReleaseAt: { content: "अगला हिस्सा" },
    stageSwitchedAt: { content: "चरण कब से" },
    stageThresholds: { content: "चरणों के थ्रेशोल्ड" },
    tierDailyLimits: { content: "टियर के हिसाब से दैनिक सीमाएँ" },
    funnel: { content: "चरण के हिसाब से कन्वर्ज़न (पिछले 7 दिन)" },
    stages: {
      normal: "सामान्य",
      prompt: "व्यस्त: प्रॉम्प्ट",
      limited: "व्यस्त: दैनिक सीमाएँ",
      slotFull: "स्लॉट भरा",
      exhausted: "दिन का कोटा ख़त्म",
    },
    slotTitle: "स्लॉट {{from}} से {{to}}",
    slotUsed: "{{available}} में से {{spend}} ({{percent}}%)",
    slotSplit: "बजट {{budget}} + कैरी-ओवर {{carry}}",
    slotRelease:
      "हिस्सा {{step}} / {{steps}}: {{released}} जारी, अगला {{time}} पर",
    stageHint:
      "{{prompt}}% पर प्रॉम्प्ट, {{limited}}% पर दैनिक सीमाएँ, {{full}}% पर रोक",
    phaseSwitchedAt: "चरण {{time}} से",
    tierLimitsHint:
      "व्यस्त समय में दैनिक सीमाएँ: गेस्ट {{guest}}, अकाउंट {{account}}, न्यूज़लेटर {{newsletter}}",
    funnelCols: {
      stage: "चरण",
      visitors: "विज़िटर",
      clicked: "क्लिक",
      dismissed: "बंद किए",
      notify: "ईमेल अनुरोध (भेजे गए)",
      signups: "साइनअप",
      newsletter: "न्यूज़लेटर",
      checkouts: "चेकआउट",
    },
    funnelHint:
      "जिन विज़िटर को उस चरण में प्रॉम्प्ट या कार्ड दिखा। कन्वर्ज़न तभी गिना जाता है जब वह कदम पहले प्रॉम्प्ट के बाद आया हो।",
    topSpenders: { content: "आज सबसे ज़्यादा फ़्री खर्च करने वाले" },
    recentEvents: { content: "हाल की सीमा से जुड़ी घटनाएँ" },
    noData: "आज अभी तक कुछ नहीं।",
    success: {
      title: "सीमा की स्थिति लोड हुई",
      description: "पब्लिक फ़्री टियर की सीमा की स्थिति मिल गई",
    },
    errors: {
      validation: {
        title: "फ़ॉर्म जाँचें",
        description: "रिक्वेस्ट के पैरामीटर ग़लत हैं",
      },
      network: {
        title: "नेटवर्क एरर",
        description: "नेटवर्क कनेक्शन विफल रहा",
      },
      unauthorized: {
        title: "अनधिकृत",
        description: "ऑथेंटिकेशन ज़रूरी है",
      },
      forbidden: {
        title: "प्रतिबंधित",
        description: "एडमिन एक्सेस ज़रूरी है",
      },
      notFound: {
        title: "नहीं मिला",
        description: "सीमा की कॉन्फ़िगरेशन नहीं मिली",
      },
      server: {
        title: "सर्वर एरर",
        description: "सीमा की स्थिति नहीं मिल सकी",
      },
      unknown: {
        title: "अज्ञात एरर",
        description: "कोई अनपेक्षित एरर हुआ",
      },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "आपके बदलाव सेव नहीं हुए हैं",
      },
      conflict: {
        title: "टकराव",
        description: "रिसोर्स में टकराव हुआ",
      },
    },
  },
  settings: {
    pacing: "बजट का बँटवारा",
    alerts: "ईमेल अलर्ट",
    hourlyWeights: "हर घंटे का भार (UTC)",
    promptPercent: "इस खर्च पर संकेत दिखाएँ (%)",
    limitedPercent: "इस खर्च पर टियर सीमाएँ लगाएँ (%)",
    slotFullPercent: "इस खर्च पर मुफ़्त उपयोग रोकें (%)",
    guestDailyLimit: "मेहमान (क्रेडिट/दिन)",
    accountDailyLimit: "खाता (क्रेडिट/दिन)",
    newsletterDailyLimit: "न्यूज़लेटर (क्रेडिट/दिन)",
    exhaustedPercent: "इतना शेष होने पर कोटा समाप्त (%)",
    taperStartPercent: "दैनिक खर्च इतना होने पर कटौती शुरू करें (%)",
    taperRequestPercent: "कटौती के दौरान प्रति अनुरोध (% शेष का)",
    taperMinCredits: "प्रति अनुरोध न्यूनतम ऊपरी सीमा (क्रेडिट)",
    dailyThresholds: "दैनिक अलर्ट की सीमाएँ (%)",
    hourlyAlertEnabled: "घंटे का बजट खत्म होने पर ईमेल",
    hourlyDigestHours: "सारांशों के बीच घंटे",
    pool: "साझा कोटा और कटौती",
    weightsHint:
      "भारों का योग 100% पर समायोजित होता है। हर घंटे में वास्तविक हिस्सा और पिछले घंटे का बचा बजट जोड़ने से पहले के क्रेडिट दिखते हैं।",
    weightsError: "कम से कम एक भार शून्य से बड़ा रखें।",
    weightRange: "0 से 100 के बीच 24 भार डालें।",
    stageError:
      "संकेत की सीमा टियर सीमा से कम होनी चाहिए। टियर सीमा रोक की सीमा से अधिक नहीं हो सकती।",
    hourPreview: "{{percent}}% · {{credits}} क्रेडिट",
    dailyThresholdHint:
      "पूर्ण प्रतिशतों को कॉमा से अलग करें। दैनिक अलर्ट बंद करने के लिए खाली छोड़ें।",
    dailyThresholdError: "1 से 100 तक के पूर्ण प्रतिशत डालें।",
    reset: "डिफ़ॉल्ट पर लौटें",
    resetHint: "डिफ़ॉल्ट लागू करने के लिए सहेजें।",
    saved: "मुफ़्त टियर की सेटिंग सहेजी गई",
  },
  post: {
    perDayUnit: "क्रेडिट प्रति दिन",
    back: "वापस",
    decrease: "100 घटाएँ",
    increase: "100 बढ़ाएँ",
    title: "फ़्री टियर की सीमा अपडेट करें",
    titleShort: "सीमा अपडेट करें",
    description: "बिना पेमेंट वाले यूज़र्स के लिए कुल दैनिक क्रेडिट खर्च की सीमा अपडेट करें",
    capAmount: {
      label: "दैनिक सीमा (क्रेडिट)",
      description:
        "बिना पेमेंट वाले यूज़र्स मिलकर एक दिन में ज़्यादा से ज़्यादा कितने क्रेडिट खर्च कर सकते हैं",
      placeholder: "जैसे 500",
    },
    perLeadCap: {
      label: "प्रति विज़िटर प्रतिदिन (क्रेडिट)",
      description:
        "एक गेस्ट या लीड एक दिन में ज़्यादा से ज़्यादा कितने फ़्री क्रेडिट खर्च कर सकता है",
      placeholder: "जैसे 20",
    },
    perIpCap: {
      label: "प्रति IP एड्रेस प्रतिदिन (क्रेडिट)",
      description: "एक IP एक दिन में ज़्यादा से ज़्यादा कितने फ़्री क्रेडिट खर्च कर सकता है",
      placeholder: "जैसे 40",
    },
    message: {
      content: "नतीजा",
    },
    success: {
      title: "सीमा अपडेट हो गई",
      description: "दैनिक सीमा अपडेट हो गई",
    },
    errors: {
      validation: {
        title: "फ़ॉर्म जाँचें",
        description: "हर सीमा 0 से ज़्यादा और 1,000 करोड़ क्रेडिट से कम रखें।",
      },
      network: {
        title: "नेटवर्क एरर",
        description: "नेटवर्क कनेक्शन विफल रहा",
      },
      unauthorized: {
        title: "अनधिकृत",
        description: "ऑथेंटिकेशन ज़रूरी है",
      },
      forbidden: {
        title: "प्रतिबंधित",
        description: "एडमिन एक्सेस ज़रूरी है",
      },
      notFound: {
        title: "नहीं मिला",
        description: "सीमा की कॉन्फ़िगरेशन नहीं मिली",
      },
      server: {
        title: "सर्वर एरर",
        description: "सीमा अपडेट नहीं हो सकी",
      },
      unknown: {
        title: "अज्ञात एरर",
        description: "कोई अनपेक्षित एरर हुआ",
      },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "आपके बदलाव सेव नहीं हुए हैं",
      },
      conflict: {
        title: "टकराव",
        description: "रिसोर्स में टकराव हुआ",
      },
    },
  },
  repository: {
    capAmountOverflow:
      "एक सीमा इतनी ज़्यादा है कि उसे सहेजा नहीं जा सकता। कम रकम डालें।",
    capUpdated: "दैनिक सीमा {{capAmount}} क्रेडिट पर सेट हुई",
    poolExhausted:
      "ज़्यादा ट्रैफ़िक की वजह से आज का पूरे प्लेटफ़ॉर्म का फ़्री कोटा ख़त्म हो गया है। इसका आपके अपने बैलेंस से कोई लेना-देना नहीं है। यह 00:00 UTC पर रीसेट होगा। पेड प्लान पर कोई असर नहीं है।",
    capExceeded:
      "ज़्यादा ट्रैफ़िक की वजह से आज का पूरे प्लेटफ़ॉर्म का फ़्री कोटा लगभग ख़त्म है, और इस रिक्वेस्ट को बचे हुए से ज़्यादा चाहिए। इसका आपके अपने बैलेंस से कोई लेना-देना नहीं है। हल्का मॉडल शायद अब भी चल जाए। यह 00:00 UTC पर रीसेट होगा। पेड प्लान पर कोई असर नहीं है।",
    leadCapExceeded:
      "इस डिवाइस या नेटवर्क पर आज की फ़्री सीमा पूरी हो गई है। आपके फ़्री क्रेडिट आपके अकाउंट में बने रहते हैं और कल फिर से काम करेंगे। पेड क्रेडिट तुरंत काम करते हैं।",
    tierLimit:
      "आज के आपके {{limit}} फ़्री क्रेडिट इस्तेमाल हो चुके हैं। व्यस्त समय में फ़्री उपयोग रोज़ {{limit}} क्रेडिट तक सीमित है। यह 00:00 UTC पर रीसेट होगा। पेड प्लान तुरंत काम करते हैं।",
    slotFull:
      "इस घंटे के सबके फ़्री क्रेडिट ख़त्म हो गए हैं। यह आपका बैलेंस नहीं है: नए क्रेडिट अगले घंटे की शुरुआत में आएँगे। पेड प्लान तुरंत काम करते हैं।",
    slotStepFull:
      "सबके फ़्री क्रेडिट पूरे घंटे में हिस्सों में जारी होते हैं, और अभी का हिस्सा ख़त्म हो गया है। यह आपका बैलेंस नहीं है: अगला हिस्सा कुछ ही मिनट में खुलेगा। पेड प्लान तुरंत काम करते हैं।",
    reservedByRunningReply:
      "आपके फ़्री क्रेडिट अभी एक चल रहे जवाब में लगे हैं। उसे पूरा होने दें, फिर दोबारा भेजें।",
    heldByRunningReply:
      "आपके क्रेडिट अभी जारी अनुरोधों के लिए आरक्षित हैं। उनके पूरा होने का इंतज़ार करें, फिर दोबारा भेजें।",
    capUnavailable:
      "फ़्री क्रेडिट अभी कुछ देर के लिए उपलब्ध नहीं हैं। थोड़ी देर बाद कोशिश करें।",
    getCapFailed: "फ़्री टियर की सीमा की कॉन्फ़िगरेशन नहीं मिल सकी",
    updateCapFailed: "फ़्री टियर की सीमा अपडेट नहीं हो सकी",
    incrementFailed: "फ़्री टियर का खर्च दर्ज नहीं हो सका",
  },
};
