import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    status: "सिस्टम स्टेटस",
  },
  enums: {
    component: {
      platform: "वेबसाइट और API",
      database: "डेटाबेस",
      aiChat: "AI चैट",
    },
    state: {
      operational: "चालू",
      degraded: "धीमा",
      down: "बंद",
      maintenance: "मेंटेनेंस",
      noData: "डेटा नहीं",
    },
    impact: {
      minor: "हल्का",
      major: "गंभीर",
      maintenance: "मेंटेनेंस",
    },
    incidentState: {
      scheduled: "तय",
      investigating: "जाँच जारी",
      identified: "वजह मिली",
      monitoring: "निगरानी में",
      resolved: "ठीक हो गया",
    },
  },
  get: {
    title: "सिस्टम स्टेटस",
    titleShort: "स्टेटस",
    description:
      "सब चल रहा है? वेबसाइट, डेटाबेस और AI चैट की अभी की हालत, पिछले 90 दिनों का अपटाइम और हर समस्या का पूरा ब्योरा।",
    success: "स्टेटस लोड हुआ",
  },
  page: {
    metaTitle: "AI स्टेटस: क्या ChatGPT, Claude, Gemini या Grok डाउन है?",
    metaDescription:
      "OpenAI, Anthropic, Google और xAI अभी अपनी AI के बारे में क्या बता रहे हैं, हर मिनट अपडेट। साथ में {{appName}} का स्टेटस और 90 दिनों का अपटाइम।",
    aiMetaTitle: "क्या {{name}} डाउन है? अभी का स्टेटस",
    aiMetaDescription:
      "{{maker}} अभी {{name}} के बारे में क्या बता रहा है, पिछले {{days}} दिनों की हर दिक्कत, कैसे पता करें कि दिक्कत सिर्फ़ आपके यहाँ है, और एक मॉडल जो तब तक जवाब देता है।",
    aiHeading: "क्या {{name}} डाउन है?",
    keywords: "ai स्टेटस",
    aiKeywords: "{{name}} डाउन, {{name}} काम नहीं कर रहा, {{name}} status",
    otherAis: "कोई और AI देखनी है?",
  },
  ai: {
    title: "क्या आपकी AI डाउन है?",
    titleShort: "AI स्टेटस",
    description:
      "ChatGPT, Claude, Gemini, Grok, DeepSeek और Perplexity बनाने वाली कंपनियाँ अभी अपनी सेवाओं के बारे में क्या बता रही हैं, पिछले कुछ दिन, और एक मॉडल जो तब तक यहाँ जवाब देता है।",
    service: "AI",
    serviceHint: "कौन सी AI दिखानी है। सब देखने के लिए खाली छोड़ें।",
    names: {
      chatgpt: "ChatGPT",
      claude: "Claude",
      gemini: "Gemini",
      grok: "Grok",
      deepseek: "DeepSeek",
      perplexity: "Perplexity",
    },
    state: {
      ok: "कोई दिक्कत नहीं बताई गई",
      problem: "दिक्कत बताई गई",
      outage: "आउटेज बताया गया",
      unknown: "अभी पढ़ा नहीं जा रहा",
      noData: "डेटा नहीं",
    },
    verdict: {
      ok: "{{maker}} के मुताबिक नहीं।",
      problem: "हाँ, कुछ हद तक।",
      outage: "हाँ।",
      unknown: "हमें नहीं पता।",
    },
    answer: {
      ok: "आधिकारिक स्टेटस पेज पर {{name}} की कोई दिक्कत नहीं दिखती।",
      problem: "{{maker}} ने {{name}} में दिक्कत बताई है।",
      outage: "{{maker}} ने {{name}} का आउटेज बताया है।",
      unknown:
        "{{maker}} का स्टेटस पेज अभी पढ़ा नहीं जा रहा, इसलिए पिछले दिनों की जानकारी भी यहाँ नहीं है।",
    },
    since: "{{time}} से",
    readAt: "स्रोत: {{maker}} का स्टेटस पेज, {{time}}",
    openSource: "आधिकारिक स्टेटस पेज खोलें",
    lastProblem: "पिछली बार दिक्कत बताई गई: {{time}}",
    lag: "आपके यहाँ अब भी नहीं चल रहा? आधिकारिक पेज कभी-कभी देर से बताते हैं।",
    steps: "ये चार तरीके आज़माएँ",
    affected: "असर इन पर: {{parts}}",
    answeredHour: "{{maker}} के मॉडलों ने पिछले एक घंटे में यहाँ जवाब दिए हैं।",
    answeredDay: "{{maker}} के मॉडलों ने पिछले 24 घंटों में यहाँ जवाब दिए हैं।",
    answeredNote: "इससे {{name}} ऐप के बारे में कुछ पता नहीं चलता।",
    alternative: {
      title: "तब तक काम जारी रखें",
      titleIdle: "अभी जवाब चाहिए?",
      sameMaker:
        "{{app}} पर {{model}} भी {{maker}} का मॉडल है। दिक्कत शुरू होने के बाद भी इसने जवाब दिया है।",
      other: "{{app}} पर {{model}} टेक्स्ट और तस्वीरें पढ़ता है और कोड लिखता है।",
      answeredHour: "मॉडल ने पिछले एक घंटे में जवाब दिया है।",
      free: "मुफ़्त में आज़माएँ, अकाउंट ज़रूरी नहीं।",
      button: "{{model}} से अभी पूछें",
    },
    daysTitle: "पिछले {{days}} दिन",
    daysSummary: "जिन दिनों दिक्कत बताई गई: {{days}} में से {{count}}",
    pickDay: "किसी दिन को चुनें और देखें कि क्या बताया गया था।",
    incidentsTitle: "{{maker}} ने क्या बताया",
    noIncidents: "पिछले {{days}} दिनों में कुछ नहीं।",
    ongoing: "अभी जारी है",
    took: "सूचना के {{duration}} बाद बंद किया गया",
    solved: "ठीक हो गया",
    tips: {
      title: "क्या दिक्कत सिर्फ़ आपके यहाँ है?",
      privateWindow:
        "{{name}} को प्राइवेट विंडो में खोलें। वहाँ चले तो साइन आउट करके फिर साइन इन करें, या साइट की कुकीज़ हटा दें।",
      network:
        "Wi-Fi की जगह मोबाइल डेटा चलाएँ और VPN बंद करें। इससे चल जाए तो दिक्कत आपके नेटवर्क में है।",
      device:
        "वेबसाइट की जगह ऐप आज़माएँ, या ऐप की जगह वेबसाइट। अक्सर दोनों में से एक ही बंद होता है।",
      newChat: "नई चैट शुरू करें। बहुत लंबी चैट अटक सकती है, जबकि नई चैट चल जाती है।",
    },
    source: {
      title: "यह जानकारी कहाँ से आती है",
      body: "हमारा सर्वर {{maker}} की सार्वजनिक स्टेटस फ़ीड ज़्यादा से ज़्यादा हर मिनट एक बार पढ़ता है। ऊपर वही लिखा है जो {{maker}} कहता है, हमारा अंदाज़ा नहीं।",
      gemini:
        "Google, Gemini की दिक्कतें Workspace के स्टेटस डैशबोर्ड पर बताता है। निजी Gemini ऐप की दिक्कत वहाँ न दिखे, ऐसा हो सकता है।",
    },
    listTitle: "क्या दूसरी AI डाउन हैं?",
    listIntro:
      "हर कंपनी अपनी सेवा के बारे में क्या बताती है। पट्टियाँ पिछले {{days}} दिन दिखाती हैं।",
  },
  fields: {
    overall: "कुल",
    checkedAt: "आखिरी जाँच",
    components: "हिस्से",
    incidents: "समस्याएँ",
  },
  probe: {
    title: "स्टेटस जाँच चलाएँ",
    titleShort: "स्टेटस जाँच",
    description:
      "वेबसाइट, डेटाबेस और AI चैट को एक बार जाँचता है और नतीजा स्टेटस पेज के लिए सेव करता है। अपने आप हर 5 मिनट में चलता है।",
    dryRun: "ट्रायल रन",
    dryRunHint: "सिर्फ़ जाँचें, कुछ सेव न करें।",
    checks: "जाँचें",
    aiTurns: "AI जवाब (30 मिनट)",
    aiFailures: "नाकाम AI जवाब (30 मिनट)",
    pruned: "पुरानी जाँचें हटाई गईं",
    saved: "सेव हुआ",
    submit: "अभी जाँचें",
    success: "जाँच पूरी",
    taskDescription: "हर 5 मिनट: स्टेटस पेज के लिए वेबसाइट, डेटाबेस और AI चैट जाँचें।",
  },
  incidentCreate: {
    title: "समस्या दर्ज करें",
    titleShort: "नई समस्या",
    description:
      "यूज़र्स को आउटेज, धीमेपन या तय मेंटेनेंस की जानकारी दें। यह तुरंत स्टेटस पेज पर दिखता है, आपका मैसेज पहला अपडेट बनता है।",
    submit: "समस्या दर्ज करें",
    success: "समस्या दर्ज हुई",
  },
  incidentUpdate: {
    title: "समस्या अपडेट करें",
    titleShort: "अपडेट",
    description:
      'समस्या के ब्योरे में नया कदम जोड़ता है। "ठीक हो गया" इसे बंद करता है, कोई और स्थिति इसे फिर खोलती है।',
    submit: "अपडेट डालें",
    success: "अपडेट डाला गया",
  },
  incident: {
    id: "समस्या",
    title: "हेडलाइन",
    titleHint: "यूज़र्स को क्या दिख रहा है, कुछ शब्दों में।",
    impact: "असर",
    impactHint:
      "हल्का: धीमा या कुछ हिस्सा बंद। गंभीर: इस्तेमाल नहीं हो पा रहा। मेंटेनेंस: तय काम।",
    components: "प्रभावित",
    componentsHint: "सेवा के कौन-से हिस्से प्रभावित हैं।",
    componentsKeepHint: "मौजूदा सूची रखने के लिए खाली छोड़ें।",
    state: "स्थिति",
    stateHint: "काम कहाँ तक पहुँचा।",
    message: "मैसेज",
    messageHint: "क्या हुआ और यूज़र्स क्या कर सकते हैं। सबको दिखता है।",
    startsAt: "शुरुआत",
    startsAtHint:
      "खाली का मतलब अभी। आगे की तारीख वाला मेंटेनेंस तय के रूप में सेव होता है।",
  },
  widget: {
    loading: "स्टेटस लोड हो रहा है…",
    latency: "{{ms}} ms",
    yes: "हाँ",
    no: "नहीं",
    overall: {
      operational: "सारे सिस्टम चालू हैं",
      degraded: "कुछ सेवाएँ धीमी हैं या आंशिक रूप से बंद हैं",
      down: "अभी आउटेज चल रहा है",
      maintenance: "मेंटेनेंस चल रहा है",
    },
    checkedAt: "आखिरी जाँच {{time}}",
    noProbeYet: "अभी तक कोई ऑटोमैटिक जाँच नहीं चली।",
    openIncidents: "मौजूदा समस्याएँ",
    components: "हिस्से",
    postIncident: "समस्या दर्ज करें",
    addUpdate: "अपडेट जोड़ें",
    uptime: "{{percent}}% अपटाइम",
    noUptime: "अभी अपटाइम डेटा नहीं",
    historyLabel: "पिछले {{days}} दिनों की रोज़ की स्थिति",
    daysAgo: "{{days}} दिन पहले",
    today: "आज",
    pastIncidents: "पिछली समस्याएँ (30 दिन)",
    noIncidents: "पिछले 30 दिनों में कोई समस्या नहीं।",
    since: "{{from}} से",
    lasted: "{{from}} से {{to}} तक",
  },
  errors: {
    validation: {
      title: "इनपुट जाँचें",
      description: "कुछ फ़ील्ड खाली हैं या गलत हैं।",
    },
    network: {
      title: "कनेक्शन की दिक्कत",
      description: "रिक्वेस्ट सर्वर तक नहीं पहुँची। फिर से कोशिश करें।",
    },
    unauthorized: {
      title: "साइन इन ज़रूरी",
      description: "स्टेटस पेज बदलने के लिए साइन इन करें।",
    },
    forbidden: {
      title: "अनुमति नहीं",
      description: "सिर्फ़ एडमिन समस्या दर्ज कर सकते हैं या जाँच चला सकते हैं।",
    },
    notFound: {
      title: "समस्या नहीं मिली",
      description: "यह समस्या मौजूद नहीं है।",
    },
    server: {
      title: "स्टेटस उपलब्ध नहीं",
      description: "स्टेटस लोड या सेव नहीं हो पाया। फिर से कोशिश करें।",
    },
    unknown: {
      title: "कुछ गड़बड़ हुई",
      description: "अनपेक्षित गड़बड़ी हुई। फिर से कोशिश करें।",
    },
    unsavedChanges: {
      title: "बदलाव सेव नहीं हुए",
      description: "पहले अपने बदलाव सेव करें या हटाएँ।",
    },
    conflict: {
      title: "इस बीच बदल गया",
      description: "किसी और ने यह समस्या बदल दी। रीलोड करके फिर कोशिश करें।",
    },
  },
};
