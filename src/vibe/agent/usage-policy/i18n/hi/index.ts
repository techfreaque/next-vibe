import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "एजेंट",
  tags: {
    policy: "उपयोग नीति",
  },
  sources: {
    "claude-code": "Claude Code",
    codex: "Codex",
    "antigravity-google": "Antigravity (Google)",
    "antigravity-claude": "Antigravity (Claude)",
  },
  overrideModes: {
    "free-today": "आज मुक्त (मध्यरात्रि तक)",
    "burn-until-reset": "रीसेट तक उपयोग करें",
    pause: "स्रोत रोकें",
    clear: "ओवरराइड हटाएँ",
    none: "कोई नहीं",
  },
  reasons: {
    eligible: "पात्र",
    paused: "रुका हुआ",
    unknown: "कोटा अज्ञात",
    exhausted: "समाप्त",
    reserve: "स्वामी रिज़र्व",
    pace: "लक्ष्य से आगे",
    source_weekly_budget: "स्रोत साप्ताहिक बजट पूर्ण",
    source_run_budget: "प्रति रन सीमा पार",
    grant_required: "उपयोगकर्ता अनुमति आवश्यक",
    grant_denied: "उपयोगकर्ता अनुमति अक्षम",
    grant_weekly_budget: "उपयोगकर्ता साप्ताहिक बजट पूर्ण",
    raw_host_tools_forbidden: "होस्ट टूल केवल स्वामी के लिए हैं",
  },
  windows: {
    weekly: "साप्ताहिक",
    fiveHour: "पाँच घंटे",
  },
  settings: {
    get: {
      title: "स्रोत उपयोग नीतियाँ",
      titleShort: "उपयोग नीति",
      description:
        "प्रति-स्रोत कोटा पेसिंग, स्वामी रिज़र्व, सक्रिय ओवरराइड, मौद्रिक बजट और प्रति-उपयोगकर्ता अनुमतियाँ देखें।",
      success: {
        title: "नीतियाँ लोड हुईं",
        description: "स्रोत पेसिंग नीतियाँ और उपयोगकर्ता अनुमतियाँ लोड की गईं।",
      },
      fields: {
        refresh: {
          label: "प्रदाता कोटा रीफ़्रेश करें",
          description:
            "पेसिंग मूल्यांकन से पहले Codex और Antigravity के नए स्नैपशॉट प्राप्त करें।",
        },
        policies: { label: "स्रोत नीतियाँ" },
        grants: { label: "उपयोगकर्ता स्रोत अनुमतियाँ" },
        recommend: { label: "अनुशंसित स्वायत्त स्रोत" },
        recommendOwnerInteractive: { label: "अनुशंसित स्वामी स्रोत" },
        evaluatedAt: { label: "मूल्यांकन समय" },
      },
      widget: {
        back: "वापस",
        refreshButton: "रीफ़्रेश",
        editPolicy: "नीति संपादित करें",
        setOverride: "ओवरराइड",
        manageGrants: "उपयोगकर्ता अनुमतियाँ",
        configuredSources: "कॉन्फ़िगर स्रोत",
        activeOverrides: "सक्रिय ओवरराइड",
        grantedUsers: "सक्रिय अनुमतियाँ",
        recommendedLabel: "स्वायत्त अनुशंसा",
        ownerRecommendedLabel: "स्वामी अनुशंसा",
        unavailable: "अनुपलब्ध",
        usedTargetSummary: "{{used}}% प्रयुक्त / लक्ष्य {{target}}%",
        usedNoTargetSummary: "{{used}}% प्रयुक्त",
        ceilingSummary: "स्वायत्त सीमा {{ceiling}}%",
        reserveValue: "{{percent}}% रिज़र्व",
        resetDayReserveValue: "{{percent}}% रीसेट-दिन रिज़र्व",
        burnHoursValue: "{{hours}}घं अंत-विंडो उपयोग",
        overrideActive: "{{mode}} ({{expiresAt}} तक)",
        overrideNone: "कोई सक्रिय ओवरराइड नहीं",
        budgetsSummary: "साप्ताहिक {{weekly}} · प्रति रन {{perRun}}",
        noLimit: "कोई सीमा नहीं",
        hostToolsNotice:
          "प्रति-उपयोगकर्ता अनुमतियाँ केवल मॉडल पहुँच देती हैं और कभी होस्ट टूल या रिपॉज़िटरी विकल्प नहीं खोलतीं।",
        emptyGrants: "अभी कोई उपयोगकर्ता अनुमति कॉन्फ़िगर नहीं है।",
        grantAllowed: "अनुमत",
        grantDenied: "अस्वीकृत",
        grantBudget: "साप्ताहिक मूल्य सीमा: {{budget}}",
        noGrantsYet:
          "अनुमति जोड़ने तक केवल इंस्टेंस स्वामी ही सब्सक्रिप्शन स्रोत उपयोग कर सकते हैं।",
        pausedLabel: "रुका हुआ",
        enabledLabel: "पेसिंग सक्रिय",
        disabledLabel: "पेसिंग निष्क्रिय",
        timezoneLabel: "समय क्षेत्र",
        resetsAtLabel: "रीसेट समय",
        statusLabel: "स्थिति",
        reserveLabel: "प्रभावी रिज़र्व",
        overrideLabel: "सक्रिय ओवरराइड",
        budgetsLabel: "बजट",
      },
    },
    put: {
      title: "स्रोत नीति अपडेट करें",
      titleShort: "नीति संपादित करें",
      description:
        "किसी स्रोत के लिए पेसिंग, स्वामी रिज़र्व, रीसेट-दिन रिज़र्व, अंत-विंडो घंटे, समय क्षेत्र और USD बजट सेट करें।",
      success: {
        title: "स्रोत नीति सहेजी गई",
        description: "स्रोत की पेसिंग और बजट नीति अपडेट की गई।",
      },
      submit: "नीति सहेजें",
      fields: {
        source: {
          label: "स्रोत",
          description:
            "स्रोत पहचानकर्ता (जैसे claude-code, codex, antigravity-google, antigravity-claude)।",
        },
        enabled: {
          label: "पेसिंग सक्रिय",
          description:
            "स्वायत्त उपयोग को साप्ताहिक और पाँच-घंटे विंडो में समान रूप से वितरित करें।",
        },
        reservePercent: {
          label: "स्वामी रिज़र्व (%)",
          description:
            "स्वामी के प्रत्यक्ष इंटरैक्टिव अनुरोधों के लिए आरक्षित प्रतिशत (1-100)।",
        },
        resetDayReservePercent: {
          label: "रीसेट-दिन रिज़र्व (%)",
          description:
            "साप्ताहिक रीसेट के दिन स्थानीय मध्यरात्रि के बाद लागू वैकल्पिक कम रिज़र्व।",
        },
        burnHours: {
          label: "अंत-विंडो बर्न घंटे",
          description:
            "साप्ताहिक रीसेट से पहले के घंटे जब रेखीय पेसिंग रिज़र्व तक खुलती है (0-168)।",
        },
        timezone: {
          label: "स्वामी समय क्षेत्र",
          description:
            "स्थानीय मध्यरात्रि समाप्ति और रीसेट-दिन रिज़र्व के लिए IANA समय क्षेत्र (जैसे Europe/Vienna)।",
        },
        maxValuePerRunUsd: {
          label: "प्रति रन अधिकतम मूल्य (USD)",
          description:
            "हर रन के लिए सूची मूल्य के आधार पर डॉलर में अधिकतम राशि तय करें। यह वैकल्पिक है।",
        },
        weeklyBudgetUsd: {
          label: "साप्ताहिक मूल्य बजट (USD)",
          description: "इस स्रोत के लिए वैकल्पिक साप्ताहिक USD बजट।",
        },
      },
    },
  },
  override: {
    post: {
      title: "स्रोत ओवरराइड सेट करें",
      titleShort: "स्रोत ओवरराइड",
      description:
        "free-today, burn-until-reset, pause के साथ अस्थायी ओवरराइड लगाएँ या सक्रिय ओवरराइड हटाएँ।",
      success: {
        title: "ओवरराइड अपडेट हुआ",
        description: "स्रोत पेसिंग ओवरराइड अपडेट किया गया।",
      },
      submit: "ओवरराइड लागू करें",
      cleared: "{{source}} के लिए ओवरराइड हटाया गया।",
      applied: "{{source}} के लिए {{mode}} {{expiresAt}} तक सक्रिय है।",
      fields: {
        source: {
          label: "स्रोत",
          description: "ओवरराइड लागू करने या हटाने का स्रोत।",
        },
        mode: {
          label: "ओवरराइड मोड",
          description:
            "free-today मध्यरात्रि या रीसेट पर समाप्त; burn-until-reset साप्ताहिक रीसेट पर समाप्त; pause सभी कॉल रोकता है; clear हटाता है।",
        },
        override: { label: "सक्रिय ओवरराइड" },
        timezone: { label: "समय क्षेत्र" },
      },
      errors: {
        burnRequiresReset:
          "{{source}} के लिए burn-until-reset सेट नहीं हो सकता: कोई आगामी साप्ताहिक रीसेट समय उपलब्ध नहीं है। पहले उपयोग रीफ़्रेश करें।",
      },
    },
  },
  grants: {
    get: {
      title: "उपयोगकर्ता स्रोत अनुमतियाँ",
      titleShort: "उपयोगकर्ता अनुमतियाँ",
      description:
        "प्रति-उपयोगकर्ता स्रोत अनुमतियाँ और वैकल्पिक साप्ताहिक बजट सूचीबद्ध करें।",
      success: {
        title: "अनुमतियाँ लोड हुईं",
        description: "प्रति-उपयोगकर्ता स्रोत अनुमतियाँ लोड की गईं।",
      },
      fields: {
        userId: {
          label: "उपयोगकर्ता आईडी",
          description: "वैकल्पिक उपयोगकर्ता UUID फ़िल्टर।",
        },
        source: {
          label: "स्रोत",
          description: "वैकल्पिक स्रोत फ़िल्टर।",
        },
        grants: { label: "अनुमतियाँ" },
      },
      widget: {
        back: "वापस",
        addGrant: "अनुमति सेट करें",
        revoke: "रद्द करें",
        empty: "कोई मिलती अनुमति नहीं मिली।",
        hostToolsNotice:
          "अनुमतियाँ केवल मॉडल पहुँच देती हैं; होस्ट टूल और रिपॉज़िटरी विकल्प स्वामी के लिए आरक्षित हैं।",
      },
    },
    put: {
      title: "उपयोगकर्ता स्रोत अनुमति सेट करें",
      titleShort: "अनुमति सेट करें",
      description:
        "वैकल्पिक साप्ताहिक USD बजट के साथ उपयोगकर्ता को स्रोत पहुँच दें या रोकें। होस्ट टूल कभी अनलॉक नहीं होते।",
      success: {
        title: "अनुमति सहेजी गई",
        description: "उपयोगकर्ता स्रोत अनुमति सहेजी गई।",
      },
      submit: "अनुमति सहेजें",
      fields: {
        userId: {
          label: "उपयोगकर्ता आईडी",
          description: "स्थानीय उपयोगकर्ता का UUID।",
        },
        source: {
          label: "स्रोत",
          description: "स्रोत पहचानकर्ता (जैसे claude-code या codex)।",
        },
        allowed: {
          label: "अनुमत",
          description: "इस उपयोगकर्ता को स्रोत पहुँच दें या अस्वीकार करें।",
        },
        weeklyValueBudgetUsd: {
          label: "साप्ताहिक मूल्य बजट (USD)",
          description: "इस स्रोत पर उपयोगकर्ता के लिए वैकल्पिक साप्ताहिक USD बजट।",
        },
      },
      errors: {
        userNotFound: "उपयोगकर्ता {{userId}} नहीं मिला।",
      },
    },
    delete: {
      title: "उपयोगकर्ता स्रोत अनुमति हटाएँ",
      titleShort: "अनुमति हटाएँ",
      description: "प्रति-उपयोगकर्ता स्रोत अनुमति हटाएँ।",
      success: {
        title: "अनुमति हटाई गई",
        description: "उपयोगकर्ता स्रोत अनुमति हटा दी गई।",
      },
      submit: "अनुमति हटाएँ",
      fields: {
        userId: {
          label: "उपयोगकर्ता आईडी",
          description: "उपयोगकर्ता का UUID।",
        },
        source: {
          label: "स्रोत",
          description: "स्रोत पहचानकर्ता।",
        },
        deleted: { label: "हटाया गया" },
      },
    },
  },
  errors: {
    unknownSource: "अज्ञात स्रोत '{{source}}'। मान्य स्रोत: {{validSources}}।",
    policyUnavailable:
      "इस स्रोत के उपयोग के नियम पढ़े नहीं जा सके। नियम उपलब्ध होने पर फिर कोशिश करें।",
    validation: {
      title: "सत्यापन त्रुटि",
      description: "स्रोत, पेसिंग मान, समय क्षेत्र या अनुमति विवरण जाँचें।",
    },
    unauthorized: {
      title: "अनधिकृत",
      description: "उपयोग नीतियाँ प्रबंधित करने के लिए स्वामी के रूप में साइन इन करें।",
    },
    forbidden: {
      title: "निषिद्ध",
      description: "केवल इंस्टेंस स्वामी ही उपयोग नीतियाँ देख या संपादित कर सकते हैं।",
    },
    notFound: {
      title: "नहीं मिला",
      description: "अनुरोधित उपयोगकर्ता या नीति रिकॉर्ड नहीं मिला।",
    },
    internal: {
      title: "नीति त्रुटि",
      description: "उपयोग नीति पढ़ी या सहेजी नहीं जा सकी।",
    },
    network: {
      title: "नेटवर्क त्रुटि",
      description: "सर्वर तक पहुँच नहीं हो सकी।",
    },
    unknown: {
      title: "अज्ञात त्रुटि",
      description: "एक अनपेक्षित त्रुटि हुई।",
    },
    unsaved: {
      title: "असहेजे परिवर्तन",
      description: "असहेजे परिवर्तनों का टकराव मिला।",
    },
    conflict: {
      title: "टकराव",
      description: "एक परस्पर विरोधी अपडेट हुआ।",
    },
    admission: {
      paused:
        "{{model}} ({{source}}) ओवरराइड द्वारा {{overrideExpiry}} तक रुका है। {{details}}",
      exhausted:
        "{{model}} ({{source}}) का {{window}} कोटा समाप्त हो गया है ({{used}}% प्रयुक्त, रीसेट {{resetsAt}})। {{details}}",
      reserve:
        "{{model}} ({{source}}) का {{window}} कोटा स्वामी रिज़र्व तक पहुँच गया ({{used}}% प्रयुक्त, {{reserve}}% रिज़र्व, लक्ष्य {{target}}, रीसेट {{resetsAt}})। स्वामी के प्रत्यक्ष इंटरैक्टिव अनुरोध अभी भी रिज़र्व का उपयोग कर सकते हैं। {{details}}",
      pace: "{{model}} ({{source}}) का {{window}} कोटा लक्ष्य से आगे है ({{used}}% प्रयुक्त बनाम {{target}} लक्ष्य, {{reserve}}% रिज़र्व, रीसेट {{resetsAt}})। स्वचालित रन {{resumesAt}} से फिर शुरू हो सकेंगे। {{details}}",
      unknown:
        "स्वायत्त पेसिंग के लिए {{model}} ({{source}}) का वर्तमान कोटा रीसेट स्नैपशॉट उपलब्ध नहीं है ({{reserve}}% रिज़र्व)। उपयोग रीफ़्रेश करें या स्वामी के रूप में इंटरैक्टिव चलाएँ। {{details}}",
      probeFailed:
        "स्वायत्त पेसिंग के लिए {{model}} ({{source}}) का कोई ताज़ा कोटा माप नहीं है ({{reserve}}% रिज़र्व): लाइव कोटा जाँच {{error}} के साथ विफल रही। स्वामी के रूप में इंटरैक्टिव चलाएँ या CLI ठीक करें। {{details}}",
      sourceWeeklyBudget:
        "{{model}} ({{source}}) अपने साप्ताहिक बजट तक पहुँच गया ({{usedUsd}} / {{budgetUsd}})। {{details}}",
      sourceRunBudget:
        "{{model}} ({{source}}) प्रति-रन सीमा से अधिक है ({{estimatedUsd}} > {{maxUsd}})। {{details}}",
      grantRequired:
        "{{model}} ({{source}}) के लिए आपके खाते को स्पष्ट स्वामी अनुमति चाहिए।",
      grantDenied:
        "स्वामी नीति द्वारा आपके खाते की {{model}} ({{source}}) पहुँच अक्षम है।",
      grantWeeklyBudget:
        "{{model}} ({{source}}) के लिए आपका साप्ताहिक मूल्य बजट पूर्ण हो गया ({{usedUsd}} / {{budgetUsd}})।",
      rawHostToolsForbidden:
        "{{model}} ({{source}}) गैर-स्वामी खातों के लिए होस्ट टूल अनलॉक नहीं कर सकता।",
      overrideDetail: "सक्रिय ओवरराइड: {{mode}} ({{expiresAt}} तक)।",
      noOverrideDetail: "सक्रिय ओवरराइड: कोई नहीं।",
      unavailable: "अनुपलब्ध",
    },
    noEligibleRoute: {
      header: "अभी कोई स्थापित नेटिव सब्सक्रिप्शन पात्र नहीं है: {{summary}}",
      notInstalled: "{{source}}: CLI स्थापित नहीं",
      candidateDetail:
        "{{source}}: {{reason}} (प्रयुक्त {{used}}, लक्ष्य {{target}}, रिज़र्व {{reserve}}%, ओवरराइड {{override}})",
    },
  },
};
