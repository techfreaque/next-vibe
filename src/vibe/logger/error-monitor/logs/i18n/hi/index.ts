import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/hi";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  monitorOpsMail: {
    dailyTasksMissed: "पूरे न हुए दैनिक कार्य ({{count}})",
    nextStep:
      "त्रुटि लॉग खोलें। सबसे ज़्यादा अनुरोधों पर असर डालने वाले समूह पहले देखें और उन्हें बंद करने से पहले साझा कारण तलाशें।",
    subject: "त्रुटि लॉग ने {{threshold}} की सीमा पार की: {{count}} अनसुलझे",
    summary: "{{count}} अनसुलझी त्रुटि प्रविष्टियाँ कुल {{total}} बार आईं।",
    groups: "सबसे ज़्यादा बार आने वाले त्रुटि समूह",
    report: "प्रशासन की रिपोर्ट: {{command}}",
    tasksSilent:
      "मुख्य सर्वर ने {{minutes}} मिनट से कोई शेड्यूल किया हुआ काम शुरू नहीं किया",
    tasksSilentSince:
      "मुख्य सर्वर ने आख़िरी शेड्यूल किया हुआ काम {{date}} UTC पर शुरू किया।",
    tasksStandbySince:
      "बैकअप सर्वर ने आख़िरी शेड्यूल किया हुआ काम {{date}} UTC पर शुरू किया।",
    tasksStandbySilent:
      "बैकअप सर्वर ने पिछले {{minutes}} मिनट में कोई शेड्यूल किया हुआ काम शुरू नहीं किया।",
    recovery: "सामान्य से अधिक बहाली",
    starting: "{{date}} से शुरू UTC घंटा",
    mean: "{{name}}: {{current}} (पिछले {{hours}} घंटों का औसत: {{average}})",
    billing: "प्रदाता की AI स्ट्रीम बिलिंग",
    setup: "AI स्ट्रीम की शुरुआत",
    lag: "सर्वर इवेंट लूप में देरी",
    idle: "निष्क्रिय WebSocket बंद हुआ",
    noConnection: "क्लाइंट का WebSocket कनेक्शन टूट गया",
    upstream: "प्रदाता की HTTP त्रुटि",
    render: "सर्वर रेंडरिंग में त्रुटि",
    clientStream: "क्लाइंट स्ट्रीम विफल",
    clientError: "क्लाइंट की अनियंत्रित त्रुटि",
    validation: "फ़ॉर्म की जाँच ने उसे भेजने से रोका",
    submission: "फ़ॉर्म भेजने में त्रुटि",
    checkout: "खरीद रद्द हुई",
    client: "क्लाइंट लॉग",
    server: "सर्वर लॉग",
  },
  ...analyticsTranslations,
  category: "सिस्टम",

  errors: {
    clearAlone:
      "विवरण मिटाना अलग से होता है: स्थिति और नोट न दें, clearDetails को true रखें।",
    clearNeedsFingerprint:
      "हर समूह का फ़िंगरप्रिंट दें। संदेश या लॉग ID से विवरण कभी नहीं मिटते।",
    chooseUpdate: "स्थिति चुनें या कार्य हस्तांतरण का नोट लिखें।",
    repositoryInternalError: "इंटरनल एरर आया",
    fetchErrorLogs: "एरर लॉग नहीं मिल सके: {{error}}",
    updateErrorLog: "एरर लॉग स्टेटस अपडेट नहीं हो सका: {{error}}",
    missingTarget: "fingerprint या id दें।",
    idNotUnique:
      "Id प्रीफ़िक्स {{id}} से {{count}} रो मेल खाती हैं। fingerprint या पूरी id इस्तेमाल करें।",
  },

  statusFilter: {
    all: "सभी",
    active: "अनसुलझे",
    resolved: "सुलझा",
  },
  levelFilter: {
    all: "सभी लेवल",
    error: "एरर",
    warn: "चेतावनियाँ",
  },
  sourceFilter: {
    all: "सभी सोर्स",
    client: "ब्राउज़र",
    server: "सर्वर",
  },
  trendSplit: {
    newVsRecurring: "नए बनाम बार-बार आने वाले",
    level: "लेवल",
    source: "सोर्स",
  },
  sort: {
    windowOccurrences: "अवधि में सबसे ज़्यादा हिट",
    lastSeen: "आख़िरी बार देखा",
    firstSeen: "सबसे नए",
    totalOccurrences: "अब तक सबसे ज़्यादा हिट",
  },

  get: {
    title: "एरर लॉग",
    titleShort: "एरर लॉग",
    description:
      "सटीक अनसुलझी गिनती के साथ एरर क्लास, समय के साथ घटनाएँ, टॉप दोषी और प्रभावित यूज़र। अवधि, स्टेटस, लेवल, सोर्स, endpoint या टेक्स्ट से फ़िल्टर करें; एक क्लिक में सुलझाएँ।",
    tags: {
      monitoring: "मॉनिटरिंग",
    },
    fields: {
      group: {
        label: "मिलते-जुलते ग्रुप करें",
        description: "हर मैसेज की एक पंक्ति: अलग routes पर आए वेरिएंट साथ गिने जाते हैं",
      },
      status: {
        label: "स्टेटस",
        description: "सुलझे स्टेटस से फ़िल्टर करें",
      },
      search: {
        label: "एरर खोजें",
        description: "मैसेज, fingerprint या लॉग ID खोजें",
        placeholder: "मैसेज, fingerprint या लॉग ID खोजें",
      },
      errorType: {
        label: "एरर टाइप",
        description: "एरर टाइप वर्गीकरण से फ़िल्टर करें",
        placeholder: "जैसे INTERNAL_ERROR",
      },
      level: {
        label: "लेवल",
        description: "एरर या चेतावनी",
      },
      source: {
        label: "सोर्स",
        description: "ब्राउज़र में उठा (क्लाइंट लॉग) या सर्वर पर",
      },
      endpoint: {
        label: "Endpoint या route",
        description: "Endpoint पाथ, alias या पेज route में ये टेक्स्ट हो",
        placeholder: "जैसे payment/providers",
      },
      fingerprint: {
        label: "फ़िंगरप्रिंट",
        description: "सिर्फ़ एक एरर क्लास दिखाएँ",
        placeholder: "फ़िंगरप्रिंट",
      },
      split: {
        label: "चार्ट स्प्लिट",
        description: "घटनाओं का चार्ट कैसे स्टैक होता है",
      },
      sort: {
        label: "क्रम",
        description: "लिस्ट का क्रम",
      },
      limit: {
        label: "सीमा",
        description: "लौटाए जाने वाले नतीजों की संख्या",
        placeholder: "50",
      },
      offset: {
        label: "ऑफ़सेट",
        description: "छोड़े जाने वाले नतीजों की संख्या",
        placeholder: "0",
      },
    },
    response: {
      logs: {
        title: "एरर लॉग एंट्री",
      },
      totalCount: {
        title: "कुल गिनती",
      },
      hasMore: {
        title: "और हैं",
      },
      unresolvedCount: {
        title: "अनसुलझी गिनती",
      },
      window: {
        title: "अवधि",
      },
      kpis: {
        title: "मुख्य नंबर",
      },
      trend: {
        title: "समय के साथ घटनाएँ",
      },
      byEndpoint: {
        title: "endpoint के हिसाब से",
      },
      historySince: {
        title: "इतिहास इस तारीख़ से",
      },
    },
    success: {
      title: "लॉग मिल गए",
      description: "एरर लॉग सफलतापूर्वक मिल गए",
    },
    errors: {
      validation: {
        title: "वैलिडेशन एरर",
        description: "रिक्वेस्ट के पैरामीटर गलत हैं",
      },
      unauthorized: {
        title: "अनधिकृत",
        description: "लॉगिन ज़रूरी है",
      },
      forbidden: {
        title: "अनुमति नहीं",
        description: "एक्सेस नहीं मिला",
      },
      notFound: {
        title: "नहीं मिला",
        description: "कोई लॉग नहीं मिला",
      },
      network: {
        title: "नेटवर्क एरर",
        description: "नेटवर्क एरर आया",
      },
      server: {
        title: "सर्वर एरर",
        description: "एरर लॉग नहीं मिल सके",
      },
      unknown: {
        title: "अज्ञात एरर",
        description: "कोई अज्ञात एरर आया",
      },
      unsavedChanges: {
        titleChanges: "बिना सेव किए बदलाव",
        title: "बिना सेव किए बदलाव",
        description: "आपके बदलाव सेव नहीं हुए हैं",
      },
      conflict: {
        title: "टकराव",
        description: "डेटा टकराव हुआ",
      },
    },
  },

  patch: {
    title: "एरर लॉग अपडेट करें",
    titleShort: "लॉग अपडेट करें",
    description:
      "त्रुटि समूहों को सुलझाएँ, दोबारा खोलें या किसी खुले समूह पर हस्तांतरण का नोट सहेजें। किसी समूह का सहेजा हुआ विवरण हमेशा के लिए मिटा भी सकता है।",
    tags: {
      monitoring: "मॉनिटरिंग",
    },
    fields: {
      clearDetails: {
        label: "सहेजा विवरण मिटाएँ",
        description:
          "दिए गए फ़िंगरप्रिंट का मेटाडेटा, हाल की घटनाएँ और स्टैक ट्रेस मिटाता है। इसे वापस नहीं लाया जा सकता। गिनती, समय, स्तर, स्थिति और नोट बने रहते हैं।",
      },
      clearMessage: {
        label: "संदेश भी मिटाएँ",
        description:
          "clearDetails के साथ: अगर संदेश में ही निजी टेक्स्ट हो, तो उसकी जगह फ़िंगरप्रिंट लिखता है।",
      },
      handoverNote: {
        label: "कार्य हस्तांतरण का नोट",
        description: "खुली त्रुटियों पर नोट सहेजें। स्थिति का फ़ील्ड खाली छोड़ें।",
      },
      resolutionNote: {
        label: "समाधान नोट",
        description:
          "यह समाधान सही क्यों है: मूल कारण, फ़िक्स कमिट, सबूत। पंक्ति पर दिखता है और त्रुटि लौटने पर भी बना रहता है।",
        placeholder:
          "जैसे: कारण: रीट्राई ने Retry-After को अनदेखा किया। 1b0311f52e में ठीक किया।",
      },
      similarTo: {
        label: "इसके जैसा ही मैसेज",
        description:
          "इस fingerprint जैसे ही मैसेज वाली हर क्लास को सुलझाएँ या दोबारा खोलें",
      },
      fingerprints: {
        label: "फ़िंगरप्रिंट्स",
        description:
          "एक साथ कई fingerprint (बल्क सुलझाना या दोबारा खोलना, ज़्यादा से ज़्यादा 200)",
      },
      fingerprint: {
        label: "फ़िंगरप्रिंट",
        description:
          "एरर लॉग का fingerprint (लिस्ट में `fingerprint` कॉलम)। ये या id दें।",
        placeholder: "fingerprint डालें",
      },
      id: {
        label: "लॉग ID",
        description:
          "लिस्ट से रो id (पूरा uuid या उसके पहले 8+ अक्षर)। fingerprint की जगह इस्तेमाल करें।",
        placeholder: "जैसे c21bd4c7",
      },
      resolved: {
        label: "सुलझा",
        description: "सुलझाने के लिए true, दोबारा खोलने के लिए false",
      },
    },
    response: {
      detailsCleared: {
        title: "विवरण मिटाने का समय",
      },
      fingerprint: {
        title: "फ़िंगरप्रिंट",
      },
      resolved: {
        title: "सुलझा",
      },
      affectedRows: {
        title: "प्रभावित रो",
      },
    },
    success: {
      title: "लॉग अपडेट हुआ",
      description: "एरर लॉग स्टेटस सफलतापूर्वक अपडेट हुआ",
    },
    errors: {
      validation: {
        title: "वैलिडेशन एरर",
        description: "रिक्वेस्ट के पैरामीटर गलत हैं",
      },
      unauthorized: {
        title: "अनधिकृत",
        description: "लॉगिन ज़रूरी है",
      },
      forbidden: {
        title: "अनुमति नहीं",
        description: "एक्सेस नहीं मिला",
      },
      notFound: {
        title: "नहीं मिला",
        description: "एरर लॉग नहीं मिला",
      },
      network: {
        title: "नेटवर्क एरर",
        description: "नेटवर्क एरर आया",
      },
      server: {
        title: "सर्वर एरर",
        description: "एरर लॉग अपडेट नहीं हो सका",
      },
      unknown: {
        title: "अज्ञात एरर",
        description: "कोई अज्ञात एरर आया",
      },
      unsavedChanges: {
        titleChanges: "बिना सेव किए बदलाव",
        title: "बिना सेव किए बदलाव",
        description: "आपके बदलाव सेव नहीं हुए हैं",
      },
      conflict: {
        title: "टकराव",
        description: "डेटा टकराव हुआ",
      },
    },
  },

  post: {
    title: "एरर मॉनिटर स्कैन चलाएँ",
    description: "एरर पैटर्न के लिए चैट मैसेज और बैकएंड लॉग स्कैन करें",
    tags: {
      monitoring: "मॉनिटरिंग",
    },
    response: {
      errorsFound: "मिले एरर",
      threadsScanned: "स्कैन किए थ्रेड",
      scanWindowFrom: "स्कैन विंडो कब से",
      scanWindowTo: "स्कैन विंडो कब तक",
      patterns: "एरर पैटर्न",
    },
    success: {
      title: "स्कैन पूरा",
      description: "एरर मॉनिटर स्कैन सफलतापूर्वक पूरा हुआ",
    },
    errors: {
      validation: {
        title: "वैलिडेशन एरर",
        description: "गलत रिक्वेस्ट",
      },
      unauthorized: {
        title: "अनधिकृत",
        description: "लॉगिन ज़रूरी है",
      },
      forbidden: {
        title: "अनुमति नहीं",
        description: "एक्सेस नहीं मिला",
      },
      notFound: {
        title: "नहीं मिला",
        description: "रिसोर्स नहीं मिला",
      },
      network: {
        title: "नेटवर्क एरर",
        description: "नेटवर्क एरर आया",
      },
      server: {
        title: "सर्वर एरर",
        description: "एरर मॉनिटर स्कैन नहीं चल सका",
      },
      unknown: {
        title: "अज्ञात एरर",
        description: "कोई अज्ञात एरर आया",
      },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "आपके बदलाव सेव नहीं हुए हैं",
      },
      conflict: {
        title: "टकराव",
        description: "डेटा टकराव हुआ",
      },
    },
  },

  errorMonitor: {
    name: "एरर मॉनिटर",
    description: "हर 3 घंटे एरर पैटर्न स्कैन करता है",
  },

  widget: {
    subtitle:
      "हर एरर और चेतावनी क्लास के हिसाब से ग्रुप। जो ठीक हो गया उसे सुलझाएँ; दोबारा आए तो वो फिर खुल जाता है।",
    kpi: {
      unresolvedInScope: "इस व्यू में अनसुलझे",
      unresolvedAllTimeLink:
        "सभी अनसुलझी क्लास, एरर और चेतावनियाँ, अब तक की: {{count}}",
      unresolvedMessages: "{{messages}} मैसेज · {{occurrences}} घटनाएँ",
      unresolvedMatching: "{{count}} अनसुलझे फ़िल्टर से मेल खाते हैं",
      unresolved: "अनसुलझी क्लास (अब तक की)",
      unresolvedHint: "अब तक {{occurrences}} हिट",
      unresolvedOutside: "{{count}} इस अवधि में नहीं दिखे",
      occurrences: "घटनाएँ",
      newClasses: "नई क्लास",
      activeClasses: "हिट हुई क्लास",
      affectedUsers: "हिट हुए यूज़र",
      affectedLeads: "हिट हुए विज़िटर",
    },
    chart: {
      noEndpoint: "कोई endpoint दर्ज नहीं",
      emptyFiltered: "इस अवधि में इन फ़िल्टर से कोई घटना मेल नहीं खाती।",
      trendTitle: "घटनाएँ",
      trendSubtitle: "अवधि घटाने के लिए किसी बार पर क्लिक करें",
      endpointTitle: "कहाँ टूटता है",
      endpointSubtitle:
        "घटनाओं के हिसाब से endpoint और routes। फ़िल्टर करने के लिए किसी पंक्ति पर क्लिक करें।",
      endpoint: "एंडपॉइंट / रूट",
      occurrences: "घटनाएँ",
      classes: "क्लास",
      unresolved: "खुला",
      historyNote:
        "दैनिक इतिहास {{date}} से शुरू होता है। उससे पहले की हिट सिर्फ़ कुल गिनती में हैं।",
      historyNone: "अभी तक कोई दैनिक इतिहास दर्ज नहीं। हर क्लास के कुल अब भी सटीक हैं।",
    },
    series: {
      new: "नया",
      recurring: "रिकरिंग",
      error: "एरर",
      warn: "चेतावनियाँ",
      client: "ब्राउज़र",
      server: "सर्वर",
    },
    list: {
      viewGroup: "{{count}} देखें",
      noSession: "कोई सेशन कॉन्टेक्स्ट नहीं",
      cliNote: "नोट: {{note}}",
      cliAct:
        "कार्रवाई: vibe update-error-log --fingerprint={{fingerprint}} --resolved={{resolved}}",
      cliStatus: "स्टेटस: {{status}}",
      groupSize: "{{count}} क्लास",
      resolveGroup: "सभी {{count}} सुलझाएँ",
      reopenGroup: "सभी {{count}} दोबारा खोलें",
      groupHint: "मैसेज के हिसाब से ग्रुप",
      subtitleGrouped: "इस अवधि में {{count}} मैसेज दिखे",
      bulkResolveOf: "मेल खाते {{total}} में से {{shown}} सुलझाएँ",
      cliGroup:
        '{{count}} क्लास का ग्रुप। लिस्ट: vibe error-logs --group=false --search="{{search}}" · सब पर कार्रवाई: vibe update-error-log --similarTo={{fingerprint}} --resolved=true',
      allClear: "इन फ़िल्टर से कुछ खुला नहीं मिलता।",
      allClearHint: "बाकी देखने के लिए फ़िल्टर हटाएँ।",
      similar: "+{{count}} मिलते-जुलते",
      cliFilters:
        "फ़िल्टर (दिखाई वैल्यू enum key हैं): --range=analytics.range.last7Days --status=statusFilter.all --level=levelFilter.error --source=sourceFilter.server --endpoint=<text> --search=<text>। बल्क: vibe update-error-log --fingerprints=<a>,<b> --resolved=true",
      more: "+{{count}} और",
      doneResolved: "सुलझाया: {{label}}",
      doneReopened: "दोबारा खोला: {{label}}",
      doneResolvedMany: "{{count}} क्लास सुलझाईं",
      doneReopenedMany: "{{count}} क्लास दोबारा खोलीं",
      undo: "पूर्ववत करें",
      dismiss: "बंद करें",
      bulkResolve: "दिखाई गई सभी {{count}} सुलझाएँ",
      bulkConfirm: "पुष्टि: {{count}} सुलझाएँ",
      cliHits: "अवधि में {{period}} / कुल {{total}}",
      resolveFailed: "सेव नहीं हुआ। दोबारा कोशिश करें।",
      cliResolve:
        "कार्रवाई: vibe update-error-log --fingerprint={{fingerprint}} --resolved={{resolved}}",
      cliHint:
        "सुलझाएँ: vibe update-error-log --fingerprint=<fingerprint> --resolved=true। ब्योरा: --fingerprint=<fingerprint>। अगला पेज: --offset={{next}}",
      title: "एरर क्लास",
      subtitle: "इस अवधि में {{count}} दिखे",
      hitsPeriod: "अवधि में {{count}}",
      hitsTotal: "कुल {{count}}",
      users: "यूज़र {{count}}",
      leads: "विज़िटर {{count}}",
      firstSeen: "पहला {{date}}",
      lastSeen: "आख़िरी {{date}}",
      open: "ब्योरा",
      close: "छिपाएँ",
      focus: "सिर्फ़ यही",
      affected: "प्रभावित यूज़र",
      affectedLeads: "प्रभावित विज़िटर",
      resolving: "सेव हो रहा है...",
    },
    filter: {
      apply: "फ़िल्टर लगाएँ",
      more: "फ़िल्टर",
      moreCount: "फ़िल्टर ({{count}})",
      moreDescription: "स्टेटस, गंभीरता या मूल से फ़िल्टर करें।",
      fingerprint: "क्लास",
      endpoint: "एंडपॉइंट",
      search: "खोजें",
      errorType: "टाइप",
      status: "स्टेटस",
      level: "लेवल",
      source: "सोर्स",
    },
    emptyFiltered:
      "इन फ़िल्टर से कोई ग्रुप मेल नहीं खाता। कोई फ़िल्टर हटाकर दोबारा कोशिश करें।",
    emptyActive: "कोई एक्टिव एरर ग्रुप नहीं है। सुलझे एरर देखने के लिए सभी चुनें।",
    severity: {
      error: "एरर",
      warning: "चेतावनी",
    },
    title: "एरर लॉग",
    loading: "लॉग लोड हो रहे हैं...",
    empty: "कोई एरर लॉग नहीं मिला",
    header: {
      refresh: "रीफ़्रेश करें",
      runScan: "स्कैन चलाएँ",
      back: "वापस",
      activeCount: "कुल {{count}} खुले",
    },
    col: {
      message: "मैसेज",
      errorType: "एरर टाइप",
      occurrences: "घटनाएँ",
      firstSeen: "पहली बार दिखा",
      createdAt: "आख़िरी बार दिखा",
    },
    status: {
      active: "अनसुलझे",
      resolved: "सुलझा",
    },
    action: {
      confirm: "स्टेटस सेव करें",
      clear: "फ़िल्टर साफ़ करें",
      resolve: "सुलझाएँ",
      reopen: "दोबारा खोलें",
    },
    detail: {
      clearDetails: "सहेजा विवरण मिटाएँ",
      clearWarning:
        "{{fingerprint}} का मेटाडेटा, हाल की घटनाएँ और स्टैक ट्रेस मिट जाएगा। इसे वापस नहीं लाया जा सकता। गिनती, समय, स्थिति और नोट बने रहते हैं। इसी संदेश वाले दूसरे समूहों का विवरण बना रहता है।",
      clearMessage: "संदेश भी बदलें",
      clearConfirm: "हमेशा के लिए मिटाएँ",
      clearFailed: "विवरण मिटाया नहीं जा सका।",
      detailsCleared: "विवरण {{date}} को {{by}} ने मिटाया",
      editNote: "हस्तांतरण का नोट संपादित करें",
      saveNote: "नोट सहेजें",
      cancelNote: "रद्द करें",
      noteFailed: "नोट सहेजा नहीं जा सका।",
      resolution: "अंतिम समाधान",
      resolutionMeta: "{{date}}, {{by}} द्वारा",
      resolvedWithoutNote: "बिना नोट के हल किया गया",
      context: "एरर कॉन्टेक्स्ट",
      stackTrace: "स्टैक ट्रेस",
      metadata: "मेटाडेटा",
      collapse: "समेटें",
      resolved: "सुलझा",
    },
    source: {
      client: "ब्राउज़र",
      server: "सर्वर",
    },
    pagination: {
      matches: "{{count}} मेल खाते ग्रुप",
      info: "पेज {{page}} / {{totalPages}} (कुल {{total}})",
      prev: "पिछला",
      next: "अगला",
    },
  },
};
