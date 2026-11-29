import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  app: {
    title: "unbottled.ai Installer",
    name: "unbottled.ai",
    tagline: "next-vibe पर बना",
  },
  rail: {
    steps: {
      welcome: "स्वागत",
      folder: "फ़ोल्डर",
      tools: "टूल",
      source: "डाउनलोड",
      configure: "सेटअप",
      launch: "शुरू करें",
      finish: "हो गया",
    },
    language: "भाषा",
    themeLight: "लाइट मोड",
    themeDark: "डार्क मोड",
    version: "वर्ज़न {{version}}",
  },
  common: {
    back: "पीछे",
    continue: "आगे बढ़ें",
    retry: "फिर कोशिश करें",
    showDetails: "डिटेल्स दिखाएँ",
    hideDetails: "डिटेल्स छिपाएँ",
    pending: "इंतज़ार में",
    working: "चल रहा है",
    done: "हो गया",
    failed: "फ़ेल हुआ",
    skipped: "छोड़ा गया",
    copy: "कॉपी करें",
    copied: "कॉपी हो गया",
    recommended: "सुझाया गया",
    whatNow: "इसे ठीक कैसे करें",
    noOutput: "अभी कोई आउटपुट नहीं।",
  },
  welcome: {
    title: "आपका अपना AI प्लेटफ़ॉर्म। आपकी मशीन पर।",
    subtitle:
      "यह इंस्टॉलर कुछ क्लिक में unbottled.ai सेट कर देता है। न टर्मिनल, न सिस्टम पासवर्ड।",
    points: {
      tools: {
        title: "टूल ले आता है",
        body: "git और Bun चेक करता है। जो नहीं है, उसे आपके यूज़र फ़ोल्डर में इंस्टॉल करता है।",
      },
      folder: {
        title: "unbottled.ai डाउनलोड करता है",
        body: "आपके चुने फ़ोल्डर में। स्टैंडर्ड कॉपी, या आपके GitHub पर प्राइवेट कॉपी।",
      },
      run: {
        title: "शुरू करता है और साइन इन कराता है",
        body: "आपका एडमिन लॉगिन बनाता है, आपका AI जोड़ता है और unbottled.ai को आपके ब्राउज़र में खोलता है।",
      },
    },
    duration:
      "आपके कनेक्शन के हिसाब से 5 से 15 मिनट लगते हैं। लगभग 5 GB खाली जगह चाहिए।",
    start: "सेटअप शुरू करें",
  },
  launcher: {
    resetDone: "नया पासवर्ड सेव हुआ। इससे साइन इन करें।",
    resetSave: "सेव करें और रीस्टार्ट करें",
    newPassword: "नया एडमिन पासवर्ड",
    resetPassword: "एडमिन पासवर्ड रीसेट करें",
    updateFailed: "अपडेट नहीं हुआ। आपकी कॉपी में लोकल बदलाव हैं या कनेक्शन नहीं है।",
    updated: "अपडेट हुआ और चल रहा है।",
    update: "अपडेट करें",
    title: "unbottled.ai",
    subtitle: "इस कंप्यूटर पर आपकी कॉपी।",
    folder: "फ़ोल्डर",
    address: "पता",
    running: "चल रहा है",
    stopped: "बंद है",
    start: "unbottled.ai शुरू करें",
    starting: "unbottled.ai शुरू हो रहा है",
    open: "unbottled.ai खोलें",
    stop: "रोकें",
    failed: "unbottled.ai शुरू नहीं हुआ।",
    another: "एक और कॉपी सेट करें",
  },
  folder: {
    useInside: "इसके अंदर नया फ़ोल्डर इस्तेमाल करें",
    title: "unbottled.ai कहाँ रखें?",
    subtitle:
      "कोई नया या खाली फ़ोल्डर चुनें। मौजूदा unbottled.ai फ़ोल्डर भी चलेगा: सेटअप उसी के साथ आगे बढ़ेगा और कुछ भी ओवरराइट नहीं करेगा।",
    label: "इंस्टॉल फ़ोल्डर",
    browse: "ब्राउज़ करें",
    pickerTitle: "unbottled.ai फ़ोल्डर चुनें",
    status: {
      new: "नया फ़ोल्डर। यह आपके लिए बना दिया जाएगा।",
      empty: "खाली फ़ोल्डर। सब तैयार है।",
      checkout:
        "unbottled.ai पहले से यहाँ है। आपकी फ़ाइलें जैसी हैं वैसी रहेंगी, सेटअप इसी कॉपी के साथ आगे बढ़ेगा।",
      occupied: "इस फ़ोल्डर में दूसरी फ़ाइलें हैं। कोई खाली या नया फ़ोल्डर चुनें।",
      file: "यह फ़ाइल है, फ़ोल्डर नहीं। कोई दूसरी जगह चुनें।",
      unwritable: "इस जगह आप लिख नहीं सकते। अपनी होम डायरेक्टरी में कोई फ़ोल्डर चुनें।",
    },
  },
  tools: {
    title: "टूल ला रहे हैं",
    subtitle:
      "unbottled.ai को git और Bun चाहिए। जो नहीं है, वह बिना एडमिन अधिकार के आपके यूज़र फ़ोल्डर में इंस्टॉल हो जाता है।",
    git: {
      title: "git",
      body: "unbottled.ai और उसके अपडेट डाउनलोड करता है।",
    },
    bun: {
      title: "Bun",
      body: "unbottled.ai को चलाता है। तेज़ JavaScript रनटाइम।",
    },
    ready: "दोनों टूल तैयार हैं।",
  },
  source: {
    preparing: "डाउनलोड की तैयारी",
    subtitleRunning:
      "डाउनलोड चल रहा है। आप काम जारी रख सकते हैं, यह अपने आप चलता है।",
    title: "unbottled.ai डाउनलोड करें",
    subtitle: "कॉपी का टाइप चुनें। ज़्यादातर लोगों के लिए स्टैंडर्ड कॉपी ही सही है।",
    public: {
      title: "स्टैंडर्ड कॉपी",
      body: "unbottled.ai को GitHub से डाउनलोड करता है। अपडेट जब चाहें ले लें।",
    },
    private: {
      title: "आपके GitHub पर प्राइवेट कॉपी",
      body: "कोड में बदलाव करने वालों के लिए। फ़्री GitHub अकाउंट चाहिए। अपडेट फिर भी आते रहते हैं।",
      noAccount: "GitHub अकाउंट नहीं है? बनाएँ",
    },
    summary: {
      public: "GitHub से स्टैंडर्ड कॉपी",
      private: "आपके GitHub पर प्राइवेट कॉपी: {{repo}}",
    },
    existing: "{{dir}} में पहले से मौजूद unbottled.ai कॉपी इस्तेमाल हो रही है।",
    github: {
      checking: "GitHub साइन इन चेक हो रहा है",
      missing:
        "GitHub CLI अभी इंस्टॉल नहीं है। इंस्टॉलर इसे आपके यूज़र फ़ोल्डर में डाउनलोड कर देगा।",
      install: "GitHub CLI लें",
      installing: "GitHub CLI डाउनलोड हो रहा है",
      installFailed: "GitHub CLI डाउनलोड फ़ेल हुआ: {{error}}",
      signInTitle: "GitHub में साइन इन करें",
      signInBody:
        "github.com पर इस इंस्टॉलर को मंज़ूरी दें। unbottled.ai कुछ भी सेव नहीं करता।",
      signIn: "GitHub से साइन इन करें",
      codeLabel: "आपका वन-टाइम कोड",
      openGithub: "कोड कॉपी करें और GitHub खोलें",
      waiting: "github.com पर आपकी मंज़ूरी का इंतज़ार",
      signInFailed: "GitHub साइन इन पूरा नहीं हुआ। फिर कोशिश करें।",
      signedIn: "{{user}} के रूप में साइन इन",
      repoName: "रिपॉज़िटरी का नाम",
      repoHint: "आपके अकाउंट पर प्राइवेट रिपॉज़िटरी के रूप में बनेगी।",
      repoInvalid: "अक्षर, नंबर, डॉट, हाइफ़न या अंडरस्कोर इस्तेमाल करें।",
      needSignIn: "पहले GitHub में साइन इन करें।",
    },
    progress:
      "लगभग {{total}} MB में से {{received}} MB, {{speed}} MB/s, लगभग {{minutes}} मिनट बाकी",
    progressReceived: "लगभग {{total}} MB में से {{received}} MB",
    cancel: "रद्द करें",
    cancelled: "डाउनलोड रद्द हुआ। अधूरी फ़ाइलें हटा दी गईं।",
    start: "डाउनलोड करें",
    startPrivate: "डाउनलोड करें और प्राइवेट कॉपी बनाएँ",
    tasks: {
      clone: {
        title: "unbottled.ai डाउनलोड करें",
        body: "लगभग 1 GB।",
      },
      github: {
        title: "प्राइवेट कॉपी बनाएँ",
        body: "नई प्राइवेट रिपॉज़िटरी, फिर अपलोड।",
      },
      dependencies: {
        title: "पैकेज इंस्टॉल करें",
        body: "वे लाइब्रेरी जिन पर unbottled.ai चलता है।",
      },
    },
    ready: "unbottled.ai डाउनलोड हो गया और सेटअप के लिए तैयार है।",
  },
  configure: {
    title: "इसे अपना बनाएँ",
    subtitle:
      "आपका AI और आपका एडमिन लॉगिन। सिर्फ़ आपके unbottled.ai फ़ोल्डर में सेव होता है।",
    admin: {
      title: "आपकी कॉपी का एडमिन लॉगिन",
      body: "इस कंप्यूटर पर unbottled.ai के लिए नया लॉगिन। यह आपका unbottled.ai अकाउंट नहीं है।",
      email: "ईमेल",
      emailPlaceholder: "you@example.com",
      password: "पासवर्ड",
      passwordPlaceholder: "कम से कम 8 अक्षर",
      show: "पासवर्ड दिखाएँ",
      hide: "पासवर्ड छिपाएँ",
      useAccountEmail: "मेरा unbottled.ai ईमेल इस्तेमाल करें",
    },
    ai: {
      title: "AI कनेक्शन",
      unbottled: {
        title: "unbottled.ai अकाउंट",
        short: "आपके क्रेडिट, हर मॉडल",
        body: "वही अकाउंट जो आप unbottled.ai पर पहले से इस्तेमाल करते हैं। कोई API key संभालनी नहीं।",
        email: "unbottled.ai ईमेल",
        password: "unbottled.ai पासवर्ड",
        signup: "अकाउंट नहीं है? फ़्री में बनाएँ",
      },
      openrouter: {
        title: "OpenRouter key",
        short: "अपनी key लाएँ",
        body: "जितना इस्तेमाल करें, उतना पेमेंट सीधे OpenRouter को।",
        key: "API key",
        keyPlaceholder: "sk-or-v1-...",
        getKey: "openrouter.ai पर key लें",
      },
      later: {
        title: "बाद में सेट करें",
        short: "ऐप में जोड़ें",
        body: "बिना AI के शुरू करें। ऐप में कभी भी कोई प्रोवाइडर जोड़ें।",
      },
    },
    keep: {
      title: "मेरी मौजूदा सेटिंग्स रखें",
      body: "यह फ़ोल्डर पहले से सेट है। एडमिन लॉगिन और AI keys जैसी हैं वैसी रहेंगी।",
    },
    checking: "आपका unbottled.ai लॉगिन चेक हो रहा है",
    errors: {
      email: "सही ईमेल पता डालें।",
      password: "कम से कम 8 अक्षर रखें।",
      unbottled: "अपना unbottled.ai ईमेल और पासवर्ड डालें।",
      unbottledInvalid: "unbottled.ai का ईमेल या पासवर्ड गलत है।",
      unbottledUnreachable:
        "अभी unbottled.ai तक पहुँच नहीं हो पा रही। आगे बढ़ें और बाद में ऐप में जोड़ें, या फिर कोशिश करें।",
      openrouter: "अपनी OpenRouter API key पेस्ट करें।",
    },
    submit: "सेव करें और शुरू करें",
  },
  launch: {
    title: "unbottled.ai शुरू हो रहा है",
    subtitle: "पहली बार शुरू होने पर सब कुछ एक बार कंपाइल होता है। एक-दो मिनट दें।",
    tasks: {
      config: {
        title: "सेटिंग्स सेव करें",
        body: "आपके unbottled.ai फ़ोल्डर में सेव होता है।",
      },
      server: {
        title: "unbottled.ai शुरू करें",
        body: "सिर्फ़ इसी कंप्यूटर पर चलता है।",
      },
      account: {
        title: "unbottled.ai जोड़ें",
        body: "आपके अकाउंट को इस कॉपी से लिंक करता है।",
      },
    },
    accountFailed:
      "आपका unbottled.ai अकाउंट नहीं जुड़ पाया। ईमेल और पासवर्ड चेक करें, या बाद में ऐप में जोड़ें।",
    skipAccount: "बाद में जोड़ें",
    ready: "unbottled.ai चल रहा है।",
  },
  finish: {
    title: "unbottled.ai चल रहा है",
    subtitle: "unbottled.ai खोलें और अपने एडमिन लॉगिन से साइन इन करें।",
    address: "पता",
    folder: "फ़ोल्डर",
    adminLogin: "एडमिन लॉगिन",
    privateRepo: "प्राइवेट रिपॉज़िटरी",
    open: "unbottled.ai खोलें",
    openFolder: "फ़ोल्डर खोलें",
    stop: "unbottled.ai रोकें",
    stopped: "unbottled.ai बंद है। इसे शुरू करने के लिए यह इंस्टॉलर फिर से खोलें।",
    close: "इंस्टॉलर बंद करें",
    background:
      'यह विंडो बंद करने के बाद भी unbottled.ai चलता रहता है। "लॉग इन होते ही शुरू करें" चालू हो तो रीस्टार्ट के बाद भी वापस आ जाता है।',
  },
  autostart: {
    title: "लॉग इन होते ही शुरू करें",
    body: "कंप्यूटर में साइन इन करते ही unbottled.ai बैकग्राउंड में शुरू हो जाता है।",
  },
  errors: {
    generic: "कुछ गड़बड़ हो गई।",
    unexpected: "अनचाही गड़बड़ी: {{error}}",
  },
};
