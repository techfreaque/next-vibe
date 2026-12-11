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
    metaTitle: "सिस्टम स्टेटस",
    metaDescription:
      "वेबसाइट, डेटाबेस और AI चैट की अभी की हालत, पिछले 90 दिनों का अपटाइम और हर समस्या का पूरा ब्योरा।",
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
