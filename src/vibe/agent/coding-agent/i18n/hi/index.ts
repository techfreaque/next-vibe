import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "एजेंट",
  "claude-code": "Claude Code",
  "open-code": "OpenCode",
  codex: "Codex",
  antigravity: "Antigravity CLI",
  idle: "निष्क्रिय",
  running: "चल रहा है",
  completed: "पूरा हुआ",
  interrupted: "रोका गया",
  failed: "फ़ेल",
  "read-only": "सिर्फ़ पढ़ना",
  "workspace-write": "वर्कस्पेस में लिखना",
  "danger-full-access": "पूरा एक्सेस",
  start: "शुरू हुआ",
  message: "संदेश",
  tool: "टूल की गतिविधि",
  "antigravity-google": "Antigravity (Google)",
  "antigravity-claude": "Antigravity (Claude)",
  codingAgent: {
    follow: {
      title: "कोडिंग एजेंट की गतिविधि देखें",
      description:
        "टर्मिनल हर इवेंट को अलग JSON लाइन में दिखाता है। किसी भी इंटरफ़ेस में कर्सर देकर वहीं से पढ़ें।",
      all: "सभी एजेंट",
      since: "इस कर्सर के बाद",
      sinceDescription:
        "जहाँ रुके थे, वहाँ से पढ़ने के लिए पिछला कर्सर डालें। शुरुआत से पढ़ने के लिए 0 डालें।",
      poll: "एक पेज पढ़ें",
      pollDescription: "एक पेज और अगला कर्सर देकर कमांड बंद हो जाती है।",
      events: "इवेंट",
      cursor: "कर्सर",
      nextCursor: "अगला कर्सर",
      more: "और इवेंट उपलब्ध हैं",
      turnId: "टर्न आईडी",
      at: "समय",
      type: "इवेंट",
      text: "संदेश या टूल की गतिविधि",
      invalidFilter: "एक एजेंट चुनें या सभी एजेंट देखें।",
      readFailed: "कोडिंग एजेंट का इवेंट लॉग नहीं पढ़ा जा सका।",
    },
    accounts: {
      title: "Claude खाते",
      description:
        "एजेंट कौन से Claude खाते इस्तेमाल कर सकते हैं, हर खाते का कोटा और अगला काम किस खाते से चलेगा।",
      intro:
        "हर काम उस खाते से चलता है जिसे साप्ताहिक रीसेट तक 100% पहुँचाने के लिए सबसे तेज़ी से इस्तेमाल करना है। चल रही बातचीत अपने खाते पर रहती है जब तक उसका कैश सक्रिय है।",
      refresh: "फिर से मापें",
      refreshDescription:
        "उन खातों की जाँच करता है जिनका पिछला माप कम से कम एक घंटा पुराना है। हर खाते पर एक छोटा जवाब खर्च होता है।",
      account: "खाता",
      email: "ईमेल",
      main: "मुख्य खाता",
      numbered: "खाता {{number}}",
      add: "खाता जोड़ें",
      back: "वापस",
      next: "अगला यही",
      signedOut: "साइन इन नहीं है",
      signInAgain: "फिर से साइन इन करें",
      unmeasured: "पिछले एक घंटे में मापा नहीं गया।",
      providers: {
        "claude-code": "Claude Code",
        codex: "Codex",
        antigravity: "Antigravity",
      },
      signIn: {
        newLink: "नया लिंक लें",
        titleFor: "{{provider}} में साइन इन करें",
        provider: "सब्सक्रिप्शन",
        providerDescription:
          "किस सब्सक्रिप्शन में साइन इन करना है। खाली छोड़ने पर Claude Code।",
        finish: "साइन-इन पूरा करें",
        finishDescription: "Codex के लिए: वेबसाइट पर कोड डालने के बाद इसे चुनें।",
        introSingle:
          "आपको एक लिंक मिलेगा जिससे आप अपने खाते में साइन इन करेंगे। अगर आप पहले से साइन इन हैं, तो नया साइन-इन पुराने की जगह ले लेगा।",
        stepOpenSingle: "1. लिंक खोलें और साइन इन करें।",
        userCode: "वेबसाइट के लिए कोड",
        stepUserCode: "2. पेज पर यह कोड डालें:",
        stepReturn: "3. जब पेज बताए कि काम हो गया, तो यहाँ लौट आएँ।",
        signedInButton: "साइन इन हो गया",
        title: "सब्सक्रिप्शन में साइन इन करें",
        description:
          "Claude, Codex या Antigravity में साइन इन करता है, या Claude खाता जोड़ता है। कोड के बिना लिंक मिलता है। फिर ब्राउज़र में दिखे कोड के साथ दोबारा चलाएँ, Codex के लिए finish के साथ।",
        accountDescription:
          "जिस खाते में फिर से साइन इन करना है उसका नंबर। नया खाता जोड़ने के लिए खाली छोड़ें।",
        intro:
          "आपको एक लिंक मिलेगा जिससे आप नए खाते में साइन इन करेंगे। बाकी खाते साइन इन रहेंगे।",
        getLink: "साइन-इन लिंक लें",
        gettingLink: "लिंक लाया जा रहा है…",
        stepOpen: "1. लिंक खोलें और जो खाता जोड़ना है उससे साइन इन करें।",
        openLink: "साइन-इन पेज खोलें",
        stepCode: "2. पेज पर दिखा कोड कॉपी करके यहाँ पेस्ट करें।",
        code: "कोड",
        codeDescription:
          "ब्राउज़र में दिखा कोड। यह एक बार और केवल आख़िरी लिंक के लिए चलता है।",
        done: "{{account}} साइन इन हो गया। अगले काम इसे इस्तेमाल कर सकते हैं।",
      },
      remove: {
        title: "Claude खाता हटाएँ",
        description:
          "इस मशीन पर खाते से साइन आउट करता है और उसके सहेजे गए एजेंट सत्र मिटाता है। चैट बनी रहती हैं।",
        accountDescription: "हटाए जाने वाले खाते का नंबर।",
        submit: "हटाएँ",
        done: "खाता हटा दिया गया।",
      },
      errors: {
        waiting:
          "साइन-इन अभी पूरा नहीं हुआ है। पेज पर कोड डालें, फिर दोबारा कोशिश करें।",
        unsupported:
          "Windows पर यहाँ से साइन इन नहीं होता। सर्वर Linux या macOS पर चलाएँ।",
        noCli: "इस मशीन पर {{provider}} इंस्टॉल नहीं है। पहले उसे इंस्टॉल करें।",
        mainAccount:
          "मुख्य खाता पहले से साइन इन है। उसे बदलने के लिए टर्मिनल में `claude auth login` चलाएँ।",
        unknownAccount: "यह खाता मौजूद नहीं है।",
        noLink: "{{provider}} से साइन-इन लिंक नहीं मिला। {{detail}}",
        expired: "यह लिंक समाप्त हो चुका है। नया लिंक लें।",
        rejected: "साइन इन नहीं हुआ। {{detail}} नया लिंक लेकर फिर कोशिश करें।",
        duplicate:
          "{{email}} पहले से साइन इन है। पहले ब्राउज़र में दूसरे Claude खाते पर जाएँ।",
      },
    },
    usage: {
      title: "कोडिंग एजेंट के कोटे",
      description:
        "साप्ताहिक और पाँच घंटे के कोटे, रीसेट का समय और खपत का लक्ष्य देखें। पता करें कि किस प्रदाता का सबसे ज़्यादा साप्ताहिक कोटा बचा है।",
      refresh: "कोटे अपडेट करें",
      refreshDescription:
        "Antigravity का कोटा तुरंत मापें। Claude Code और Codex को तभी जाँचें जब उनका पिछला माप कम से कम एक घंटा पुराना हो।",
      weekly: "साप्ताहिक",
      fiveHour: "पाँच घंटे",
      capturedAt: "रिकॉर्ड का समय",
      snapshotAgeHours: "पिछले माप से बीते घंटे",
      stale: "पुराना माप",
      probeError: "पिछली कोटा जाँच विफल रही",
      probeErrorSummary: "कोटा जाँच विफल: {{error}}",
      recommend: "सुझाया गया प्रदाता",
      unavailable: "उपलब्ध नहीं",
      windowSummary:
        "{{title}} · {{used}}% खर्च · लक्ष्य {{target}} · रीसेट {{reset}}",
      windowSummaryNoTarget: "{{title}} · {{used}}% खर्च · रीसेट {{reset}}",
      snapshot: "रिकॉर्ड का समय {{at}}",
      recommended: "सबसे ज़्यादा साप्ताहिक कोटा बचा है: {{provider}}",
      recommendOwner: "स्वामी के लिए अनुशंसित",
      recommendedOwner: "स्वामी इंटरैक्टिव अनुशंसा: {{provider}}",
      evaluatedAt: "मूल्यांकन समय",
      policy: "पेसिंग नीति",
      reserve: "स्वामी रिज़र्व",
      reserveSummary: "{{percent}}% रिज़र्व",
      override: "सक्रिय ओवरराइड",
      overrideActive: "{{mode}} ({{expiresAt}} तक)",
      overrideNone: "कोई नहीं",
      status: "स्थिति",
      ceiling: "स्वायत्त सीमा {{ceiling}}%",
      manageProviders: "AI प्रदाता",
      managePolicy: "नीति सेटिंग्स",
      overrideModes: {
        "free-today": "आज मुक्त",
        "burn-until-reset": "रीसेट तक उपयोग",
        pause: "रुका हुआ",
      },
      reasons: {
        eligible: "पात्र",
        paused: "रुका हुआ",
        unknown: "कोटा अज्ञात",
        exhausted: "समाप्त",
        reserve: "स्वामी रिज़र्व",
        pace: "लक्ष्य से आगे",
        source_weekly_budget: "साप्ताहिक बजट पूर्ण",
      },
    },
    tags: {
      tasks: "टास्क",
    },
    run: {
      post: {
        standaloneNotice:
          "एजेंट अलग से चला। ऐप ने इस बार न तो चैट सहेजी, न ही इस्तेमाल का हिसाब दर्ज किया।",
        title: "कोडिंग एजेंट चलाएँ",
        titleShort: "कोडिंग एजेंट",
        dynamicTitle: "कोडिंग एजेंट: {{prompt}}",
        description:
          "Claude Code, OpenCode, Codex या Antigravity चलाएँ। Claude Code, Codex या Antigravity की बातचीत जारी रखने के लिए वही नाम दें। interactiveMode=true टर्मिनल खोलता है।",
        fields: {
          name: {
            label: "एजेंट का नाम",
            description:
              "वैकल्पिक परसिस्टेंट एजेंट नाम (1 से 40 अक्षर, अंक, डैश या अंडरस्कोर)। वही नाम दोबारा देने से बातचीत फिर शुरू होती है।",
          },
          prompt: {
            label: "प्रॉम्प्ट",
            description:
              "कोडिंग एजेंट को भेजा जाने वाला टास्क या सवाल। फ़ाइल पाथ, कॉन्टेक्स्ट और अपेक्षित वेरिफ़िकेशन शामिल करें।",
          },
          promptFile: {
            label: "प्रॉम्प्ट फ़ाइल",
            description:
              "ब्रीफ़ फ़ाइल का पाथ, मौजूदा वर्किंग डायरेक्टरी के सापेक्ष। इनलाइन प्रॉम्प्ट का विकल्प।",
          },
          provider: {
            label: "प्रोवाइडर",
            description:
              "कौन सा कोडिंग एजेंट CLI इस्तेमाल करना है: claude-code, open-code, codex या antigravity। नए नाम वाले एजेंट के लिए डिफ़ॉल्ट codex और बिना नाम की रन के लिए claude-code।",
            options: {
              claudeCode: "Claude Code",
              openCode: "OpenCode",
              codex: "Codex",
              antigravity: "Antigravity CLI",
            },
          },
          model: {
            label: "मॉडल",
            description:
              "प्रोवाइडर मॉडल ID। प्रोवाइडर के डिफ़ॉल्ट के लिए खाली छोड़ें (Antigravity का डिफ़ॉल्ट Gemini 4 Neon High; Codex का डिफ़ॉल्ट gpt-6.2-sol)।",
          },
          effort: {
            label: "रीज़निंग एफ़र्ट",
            description:
              "Codex या Antigravity के लिए रीज़निंग एफ़र्ट (जैसे low, medium, high)।",
          },
          sandbox: {
            label: "Codex सैंडबॉक्स",
            description:
              "Codex रन के लिए फ़ाइलसिस्टम सैंडबॉक्स (read-only, workspace-write या danger-full-access)।",
          },
          cwd: {
            label: "वर्किंग डायरेक्टरी",
            description:
              "वो डायरेक्टरी जहाँ कोडिंग एजेंट चलता है। डिफ़ॉल्ट मौजूदा वर्किंग डायरेक्टरी।",
          },
          fresh: {
            label: "नए सिरे से शुरू करें",
            description:
              "इस एजेंट नाम के लिए सेव किया थ्रेड दोबारा शुरू करने की जगह नई बातचीत शुरू करें।",
          },
          taskTitle: {
            label: "टास्क का टाइटल",
            description:
              "इस टास्क को आर्काइव करने के लिए छोटा टाइटल (जैसे 'लॉगिन बग ठीक करो')। न दें तो प्रॉम्प्ट से अपने आप बनता है।",
          },
          interactiveMode: {
            label: "इंटरैक्टिव मोड",
            description:
              "false (डिफ़ॉल्ट): बिना टर्मिनल के चलता है और पूरा होने पर आउटपुट लौटाता है। true: लाइव सेशन के लिए टर्मिनल विंडो खोलता है और ख़त्म होने पर बताता है।",
          },
          output: {
            label: "आउटपुट",
            description:
              "कोडिंग एजेंट प्रोसेस का अंतिम जवाब या मिला-जुला stdout। बैकग्राउंड एक्ज़ीक्यूशन पर जाने पर खाली।",
          },
          durationMs: {
            label: "अवधि (ms)",
            description: "प्रोसेस कुल कितनी देर चला।",
          },
          threadId: {
            label: "बातचीत ID",
            description:
              "नाम वाले एजेंट को दोबारा शुरू करने के लिए सेव किया प्रोवाइडर थ्रेड या सेशन ID।",
          },
          status: {
            label: "स्टेटस",
            description: "परसिस्टेंट एजेंट टर्न का नतीजा।",
          },
          taskId: {
            label: "टास्क ID",
            description:
              "इंटरैक्टिव मोड के लिए: ट्रैकिंग टास्क ID। नतीजा पूरा होने पर अपने आप मिलता है।",
          },
          hint: {
            label: "संकेत",
            description: "AI के लिए मार्गदर्शन कि नतीजा कैसे पहुँचाया जाएगा।",
          },
        },
        errors: {
          validation: {
            title: "वैलिडेशन एरर",
            description:
              "रिक्वेस्ट के पैरामीटर गलत हैं। एजेंट का नाम, प्रॉम्प्ट और विकल्प जाँचें।",
          },
          unauthorized: {
            title: "अनधिकृत",
            description:
              "लॉगिन ज़रूरी है। एडमिन अकाउंट या प्रोवाइडर CLI से साइन इन करें।",
          },
          internal: {
            title: "एक्ज़ीक्यूशन फ़ेल",
            description: "कोडिंग एजेंट प्रोसेस शुरू नहीं हो सका या अचानक क्रैश हो गया।",
          },
          binaryMissing: {
            title:
              "{{bin}} इस इंस्टेंस पर इंस्टॉल नहीं है। उसे इंस्टॉल करें या कोई दूसरा प्रोवाइडर चुनें।",
            description: "कोडिंग एजेंट CLI बाइनरी इस सर्वर के PATH में नहीं मिली।",
          },
          internalExitCode: {
            title: "एक्ज़ीक्यूशन फ़ेल (exit {{exitCode}})",
            description: "कोडिंग एजेंट प्रोसेस नॉन-ज़ीरो exit कोड के साथ बाहर निकला।",
          },
          forbidden: {
            title: "अनुमति नहीं",
            description: "एक्सेस नहीं मिला। चुने हुए प्रोवाइडर की अनुमतियाँ जाँचें।",
          },
          notFound: {
            title: "नहीं मिला",
            description: "एजेंट, ब्रीफ़ फ़ाइल या वर्किंग डायरेक्टरी नहीं मिली।",
          },
          vibeCoderRedirect: {
            title: "इसकी जगह vibe-coder के साथ ai-run इस्तेमाल करें",
            description:
              "कोडिंग एजेंट vibe-coder पर सेट है। vibe-coder स्किल के साथ ai-run टूल इस्तेमाल करें।",
          },
          network: {
            title: "नेटवर्क एरर",
            description: "प्रोवाइडर या कोडिंग एजेंट अभी उपलब्ध नहीं है।",
          },
          unknown: {
            title: "अज्ञात एरर",
            description: "एक्ज़ीक्यूशन के दौरान कोई अनपेक्षित एरर आया।",
          },
          unsaved: {
            title: "बिना सेव किए बदलाव",
            description: "बिना सेव किए बदलावों में टकराव मिला।",
          },
          conflict: {
            title: "टकराव",
            description:
              "इस नाम के तहत कोई और सेशन पहले से चल रहा है, या सेव किया थ्रेड किसी दूसरे प्रोवाइडर का है।",
          },
          detail: "कोडिंग एजेंट ऑपरेशन फ़ेल हुआ: {{detail}}",
        },
        backButton: {
          label: "वापस",
        },
        submitButton: {
          label: "भेजें",
          loadingText: "चल रहा है...",
        },
        success: {
          title: "कोडिंग एजेंट पूरा हुआ",
          description:
            "कोडिंग एजेंट सफलतापूर्वक पूरा हुआ। आउटपुट खाली हो तो नतीजा थ्रेड इंजेक्शन से आएगा।",
        },
        widget: {
          runningBatch: "चल रहा है...",
          runningInteractive: "इंटरैक्टिव टर्मिनल सेशन शुरू हो रहा है...",
          escalated: "बैकग्राउंड में चल रहा है। पूरा होने पर नतीजा जोड़ दिया जाएगा।",
          taskIdLabel: "टास्क ID",
          outputLabel: "आउटपुट",
          interactiveSessionLaunched: "इंटरैक्टिव सेशन टर्मिनल में शुरू हो गया।",
          copyOutput: "कॉपी करें",
          copied: "कॉपी हो गया!",
          interactive: "इंटरैक्टिव",
          emptyPromptHint: "कोडिंग एजेंट चलाने के लिए नीचे प्रॉम्प्ट डालें",
          agentNamePlaceholder: "एजेंट का नाम (वैकल्पिक)",
        },
      },
    },
    say: {
      post: {
        title: "कोडिंग एजेंट को स्टीयर करें",
        titleShort: "एजेंट स्टीयर करें",
        description:
          "चल रहे एजेंट को निर्देश भेजें। Codex और Antigravity को यह उसी टर्न में मिल जाता है। अगर कोई टर्न इसे नहीं ले सकता, और Claude Code में हमेशा, तो यह उसी नाम के अगले रन तक इंतज़ार करता है।",
        success: {
          title: "मैसेज पहुँच गया",
          description: "स्टीयरिंग मैसेज चल रहे एजेंट तक पहुँच गया।",
        },
        fields: {
          message: {
            label: "मैसेज",
            description: "चालू टर्न में डाला जाने वाला मार्गदर्शन।",
          },
          messageFile: {
            label: "मैसेज फ़ाइल",
            description:
              "स्टीयरिंग मैसेज वाली फ़ाइल का पाथ, मौजूदा वर्किंग डायरेक्टरी के सापेक्ष।",
          },
          queued: { label: "अगले टर्न के लिए कतार में" },
          delivered: {
            label: "पहुँच गया",
          },
        },
      },
    },
    interrupt: {
      post: {
        title: "कोडिंग एजेंट को रोकें",
        titleShort: "एजेंट रोकें",
        description:
          "Codex, Antigravity या Claude Code का मौजूदा टर्न रोकें। बातचीत आगे बढ़ाने के लिए वही नाम दें।",
        success: {
          title: "रोकने का अनुरोध भेजा गया",
          description: "कोडिंग एजेंट के लिए इंटरप्ट सिग्नल प्रोसेस हो गया।",
        },
        fields: {
          interrupted: {
            label: "इंटरप्ट भेजा गया",
          },
          noInterrupt: {
            label: "कोई चालू टर्न नहीं",
          },
        },
      },
    },
    list: {
      post: {
        title: "कोडिंग एजेंट की लिस्ट",
        titleShort: "एजेंट की लिस्ट",
        description:
          "चल रहे और सहेजे गए एजेंट देखें। लॉग के बिना पिछला अंतिम जवाब पाने के लिए --name=<name> --lines=0 इस्तेमाल करें।",
        success: {
          title: "एजेंट लिस्ट हो गए",
          description: "चालू और सेव किए कोडिंग एजेंट लोड हो गए।",
        },
        fields: {
          summary: "{{name}} · {{provider}} · {{status}}",
          agents: {
            label: "एजेंट",
          },
          noAgents: {
            label: "अभी कोई परसिस्टेंट कोडिंग एजेंट नहीं।",
          },
          lines: {
            label: "ट्रांसक्रिप्ट लाइनें",
            description:
              "एजेंट के नाम के साथ 0 दें और लॉग के बिना पिछला अंतिम जवाब पाएँ।",
          },
          tail: {
            label: "हाल का ट्रांसक्रिप्ट",
          },
          emptyTail: {
            label: "ट्रांसक्रिप्ट खाली है।",
          },
          lastMessage: {
            label: "ताज़ा जवाब",
          },
          lastError: {
            label: "आख़िरी एरर",
          },
          startedAt: {
            label: "शुरू हुआ",
          },
          finishedAt: {
            label: "पूरा हुआ",
          },
        },
      },
    },
  },
};
