import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "अनसेंसर्ड AI फ़्रेमवर्क: API, MCP, सेल्फ़-होस्ट | next-vibe",
    description:
      "सेल्फ़-होस्ट करने लायक अनसेंसर्ड AI स्टैक: OpenAI/Anthropic संगत API, नेटिव MCP सर्वर और एक TypeScript एंडपॉइंट जो वेब, CLI और मोबाइल पर चलता है।",
    category: "डेवलपर्स",
    imageAlt: "डेवलपर्स के लिए unbottled.ai: API, MCP और सेल्फ़-होस्टिंग",
    keywords:
      "अनसेंसर्ड AI API, uncensored AI API, OpenAI compatible API, Anthropic compatible API, abliterated model API, UncensoredLM API, MCP सर्वर, सेल्फ़-होस्टेड AI, next-vibe",
  },
  hero: {
    eyebrow: "next-vibe, 2023 से ओपन सोर्स",
    title: "एक definition.ts।",
    titleAccent: "हर सरफ़ेस।",
    subtitle:
      "next-vibe वह TypeScript फ़्रेमवर्क है जिस पर {{appName}} चलता है। वेब, CLI, MCP और AI में फ़ील्ड, वैलिडेशन और अनुमतियाँ साझा करें। लॉजिक हैंडलर में रखें।",
    stats: {
      endpoints: "टाइप्ड endpoints, पूरे repo में",
      languages: "भाषाएँ पहले से शामिल",
    },
    ctaSource: "एंडपॉइंट देखें",
    ctaGithub: "GitHub से clone करें",
    ctaApi: "होस्टेड API इस्तेमाल करें",
    meta: "MIT + फ़्रेमवर्क कोर के लिए GPL-3.0। TypeScript, Bun, Drizzle, Zod।",
    fanout: {
      gen: "इसे {{count}} सरफ़ेस पर रजिस्टर करता है",
      native: "Expo स्क्रीन, beta",
      more: "साथ में:",
    },
  },
  modules: {
    eyebrow: "इसी पर बना",
    title: "पूरे प्रोडक्ट, एक ही पैटर्न।",
    intro:
      "अकाउंटिंग, इनवॉइसिंग, CRM और मैसेजिंग उसी पैटर्न पर चलते हैं जिस पर ऊपर वाला कॉन्टैक्ट फ़ॉर्म। हर endpoint एक CLI कमांड, MCP टूल और AI टूल है, जब तक उसकी definition मना न करे। कोई भी फ़ोल्डर खोलिए: definition, repository, route।",
    source: "GitHub पर मॉड्यूल देखें",
    items: {
      accounting: "डबल-एंट्री अकाउंटिंग",
      documents: "इनवॉइस, बिल, कोटेशन",
      purchasing: "खरीदारी",
      pos: "पॉइंट ऑफ़ सेल",
      inventory: "इन्वेंटरी",
      crm: "CRM और लीड्स",
      newsletter: "न्यूज़लेटर",
      messaging: "इनबॉक्स और मैसेजिंग",
    },
    total: "{{total}} endpoints में से, इन {{count}} बिज़नेस मॉड्यूल में",
  },
  quickstart: {
    eyebrow: "होस्टेड API",
    title: "API पर {{modelCount}} सार्वजनिक चैट मॉडल",
    intro:
      "मेनस्ट्रीम और अनसेंसर्ड मॉडल, एक ही API पर। यह OpenAI Chat Completions और Responses, और Anthropic Messages बोलता है। आपके कोड में बस तीन बदलाव: base URL, key और एक model id।",
    step1: {
      title: "प्लान लें और key बनाएँ",
      description:
        "API {{subPrice}} महीने से शुरू हर प्लान में शामिल है। फिर API keys खोलें, key को नाम दें और कॉपी करें। यह सिर्फ़ एक बार दिखती है।",
      catalog: "ऐप के मॉडल चयन में इस API कैटलॉग से बाहर के विकल्प भी हैं।",
      ctaPlans: "प्लान देखें",
      ctaKeys: "API keys खोलें",
    },
    step2: {
      title: "अपने क्लाइंट को हमारी तरफ़ पॉइंट करें",
      description:
        "OpenAI क्लाइंट पहला URL लेते हैं। Claude Code और Anthropic SDK दूसरा।",
      baseUrl: "OpenAI base URL",
      baseUrlNote:
        "path में कोई भी locale चलेगा। इससे सिर्फ़ एरर मैसेज की भाषा बदलती है।",
      anthropicBaseUrl: "Anthropic base URL",
      anthropicNote:
        "आखिर में `/v1` नहीं: Anthropic क्लाइंट `/v1/messages` खुद जोड़ते हैं।",
    },
    step3: {
      title: "रिक्वेस्ट भेजें",
      description:
        "अपनी key डालें और चलाएँ। `{{model}}` एक model id है। `GET /v1/models` वो हर id दिखाता है जिसे आपकी key कॉल कर सकती है।",
    },
    agents: {
      title: "कोडिंग एजेंट सीधे काम करते हैं",
      link: "कोडिंग एजेंट सेटअप",
    },
    reference: "पूरा API रेफ़रेंस",
  },
  pricing: {
    title: "खर्च कितना है",
    unlockPlan: "किसी भी प्लान के साथ मिलता है, {{subPrice}} महीने से",
    unlockGrant: "या उन क्रेडिट से जो हम आपके अकाउंट में जोड़ते हैं, जैसे टेस्टर को",
    never:
      "फ़्री टियर से नहीं। प्लान या दिए गए क्रेडिट के बिना `/v1` का जवाब 402 `paid_plan_required` होता है।",
    bill: "प्रोवाइडर की लागत और हमारा मार्जिन, हर कॉल पर क्रेडिट में। `GET /v1/models` हर मॉडल की कीमत दिखाता है।",
    topup:
      "और चाहिए? सब्सक्राइबर {{packPrice}} से शुरू क्रेडिट पैक से टॉप-अप करते हैं। पैक के क्रेडिट कभी एक्सपायर नहीं होते।",
    facts: {
      credit: "1 क्रेडिट = {{creditValue}}",
      rate: "कोई तय रेट लिमिट नहीं (हर रिक्वेस्ट का बिल)",
      keys: "हर अकाउंट पर {{maxKeys}} keys तक",
      preflight: "क्रेडिट कम: कुछ भी चलने से पहले 402",
    },
  },
  uncensored: {
    title: "अनसेंसर्ड के दो रूप। दोनों API पर।",
    intro:
      "ज़्यादातर अनसेंसर्ड AI असल में मेनस्ट्रीम मॉडल होते हैं जिनसे इनकार काट दिए गए या ट्रेनिंग से हटा दिए गए। वो भी हम चलाते हैं, और एक ऐसा मॉडल भी जो शुरू से अलग ट्रेन हुआ। model id से हर रिक्वेस्ट पर चुनें।",
    abliterated: {
      label: "Abliterated और fine-tuned",
      title: "मेनस्ट्रीम मॉडल जो टालना बंद कर देते हैं",
      body: "इनकार weights से काटे गए या ट्रेनिंग से हटाए गए। वही जानकारी, सीधे जवाब।",
    },
    worldview: {
      label: "सच में अनसेंसर्ड",
      title: "अपनी सोच वाला मॉडल",
      body: "{{model}} उन किताबों और दस्तावेज़ों पर ट्रेन किया गया है जिन्हें मुख्यधारा इंटरनेट से हटा दिया गया, इसलिए इसकी राजनीतिक राय मुख्यधारा से उलटी है।",
    },
    more: "+{{count}} और",
    consent:
      "API keys पेज पर एक बार 18+ कन्फ़र्म करें। तब तक अनसेंसर्ड मॉडल 403 `uncensored_consent_required` लौटाते हैं, और कुछ भी चार्ज नहीं होता।",
    allModels: "सभी अनसेंसर्ड मॉडल",
    titleOne: "उसी key पर अनसेंसर्ड मॉडल।",
  },
  agentSubscriptions: {
    title: "अपने प्लान पर एजेंट चलाएँ",
    intro:
      "अपने सर्वर पर next-vibe का एजेंट लूप आपके खातों से Claude Code, Codex CLI और Antigravity में Gemini का इस्तेमाल करके चैट और सब-एजेंट चलाता है।",
    cta: "अपने सर्वर पर प्लान सेट करें",
  },
  mcp: {
    title: "कोडिंग एजेंट के लिए एंडपॉइंट टूल",
    intro:
      "`bun i` Claude Code, Cursor, VS Code, OpenCode और Codex के लिए MCP कॉन्फ़िग लिख देता है। repo को अपने एजेंट में खोलिए, टूल वहीं मिलेंगे।",
    points: {
      stdio: "stdio पर MCP। न एक्स्ट्रा सर्वर, न पोर्ट।",
      roles:
        "वेब UI वाले ही रोल और वैलिडेशन। मॉडल सिर्फ़ वहीं तक पहुँचते हैं जहाँ तक आपका रोल इजाज़त देता है।",
      connect:
        "इंस्टॉल को अपने {{appName}} अकाउंट से जोड़ें और उसके एजेंट हमारे मॉडल पर चलेंगे।",
      help: "हर कमांड अपना डॉक्यूमेंटेशन खुद देती है: `vibe <command> --help`।",
    },
    configNote:
      "`bun i` जो `atlas` एंट्री लिखता है, छोटा करके। असली फ़ाइल में एक `hermes` सर्वर भी है और उसमें आपके clone का path होता है।",
  },
  selfHost: {
    eyebrow: "खुद चलाएँ",
    title: "तीन कमांड। Docker की ज़रूरत नहीं।",
    intro:
      "{{appName}} के पीछे का पूरा प्लेटफ़ॉर्म, आपकी मशीन पर। Clone, install, start। सेटअप ब्राउज़र में पूरा होता है।",
    terminal: "टर्मिनल",
    db: "डिफ़ॉल्ट रूप से एम्बेडेड Postgres (PGlite)। जब छोटा पड़ने लगे, `DATABASE_URL` को अपने Postgres की तरफ़ पॉइंट करें।",
    guide: "पूरी सेल्फ़-होस्टिंग गाइड",
  },
  framework: {
    eyebrow: "यह कैसे काम करता है",
    title: "एक endpoint के पीछे चलिए।",
    intro:
      "{{appName}} का कॉन्टैक्ट फ़ॉर्म, छोटा किया हुआ पर असली। तीन फ़ाइलें, और यह हर सरफ़ेस पर चलने लगता है।",
    call: {
      cli: "CLI",
      mcp: "MCP",
      ai: "AI टूल",
      cron: "Cron",
    },
    source: "पूरा सोर्स GitHub पर",
    moreSurfaces: {
      webApi: "REST API",
      websocket: "WebSocket इवेंट",
      adminPanel: "एडमिन पैनल",
      vibeFrame: "एम्बेड होने वाला विजेट",
    },
    surfaces: {
      web: {
        title: "वेब UI",
        body: "इस पेज के नीचे वाला फ़ॉर्म। फ़ील्ड, वैलिडेशन और सक्सेस अलर्ट, सब definition से आते हैं।",
      },
      cli: {
        title: "CLI कमांड",
        body: "`vibe contact-form`, हर फ़ील्ड के लिए एक flag, help टेक्स्ट साथ में।",
      },
      mcp: {
        title: "MCP टूल",
        body: "एजेंट इसे `vibe mcp` पर `execute-tool` टूल से इस्तेमाल करते हैं। इनपुट schema सीधे Zod से।",
      },
      ai: {
        title: "AI टूल",
        body: "मॉडल इसे कॉल कर सकते हैं। `requiresConfirmation` से यूज़र को पहले मंज़ूरी देनी होती है।",
      },
      native: {
        title: "नेटिव स्क्रीन",
        body: "Expo ऐप वही विजेट नेटिव इनपुट के साथ रेंडर करता है। Beta।",
      },
      cron: {
        title: "Cron job",
        body: "कोई भी endpoint शेड्यूल पर चलता है। वही handler, कोई दूसरा कोड पाथ नहीं।",
      },
    },
    maturity: {
      stable: {
        title: "प्रोडक्शन में",
        body: "{{appName}} लोकल डेवलपमेंट के लिए TanStack Start और प्रोडक्शन के लिए Next.js इस्तेमाल करता है। वेब, CLI कमांड, MCP, AI टूल, शेड्यूल किए गए काम, रियलटाइम और पेमेंट एक ही कोडबेस पर चलते हैं।",
      },
      beta: {
        title: "Beta",
        body: "React Native स्क्रीन, इंस्टेंस के बीच सिंक और रिमोट स्किल अभी बीटा में हैं।",
      },
      fork: {
        title: "कोड को अपना बनाएं",
        body: "next-vibe का फ़ोर्क बनाएं और अपनी ज़रूरत के हिसाब से कोड बदलें। फ़्रेमवर्क के अपडेट Git कमिट के रूप में आते हैं। अपने फ़ोर्क में कौन से कमिट लेने हैं, यह आप तय करते हैं।",
        link: "अपना फ़ोर्क अपडेट करें",
      },
      title: "क्या पक्का है, क्या अभी नहीं",
    },
    steps: {
      define: {
        title: "एक बार define करें",
        body: "फ़ील्ड, Zod schema, रोल, एरर और उदाहरण `definition.ts` में रहते हैं। हर सरफ़ेस यही फ़ाइल पढ़ता है।",
      },
      implement: {
        title: "लॉजिक लिखें",
        body: "दो फ़ाइलों में सादा TypeScript। repository में लॉजिक रहता है, `route.ts` उसे definition से जोड़ता है।",
        points: {
          types: "इनपुट और आउटपुट के टाइप definition से आते हैं।",
          noThrow:
            "कोई `throw` नहीं: हर रास्ता `success()` या `fail()` लौटाता है।",
          db: "Queries Drizzle से `db.ts` की टेबल पर चलती हैं।",
          route: "`route.ts` हर HTTP method को एक handler देता है। बस इतना ही।",
        },
      },
      call: {
        title: "कहीं से भी कॉल करें",
        body: "`vibe gen` इसे रजिस्टर करता है। हर सरफ़ेस पर वही handler, वही वैलिडेशन, वही रोल।",
      },
      add: {
        title: "अपना फ़ीचर जोड़ें",
        body: "एक फ़ीचर मतलब एक फ़ोल्डर। फ़ोल्डर जोड़िए, `vibe gen` चलाइए, और फ़ीचर हर सरफ़ेस पर दिखने लगता है। फ़ोल्डर हटाइए, और वो सब जगह से एक साथ गायब।",
      },
    },
    webLive: {
      open: "काम करता संपर्क फ़ॉर्म खोलें",
      widget:
        "यही widget.tsx इस फ़ॉर्म को वेब, नेटिव ऐप, CLI, MCP और AI में रेंडर करता है।",
      badge: "लाइव",
      body: "सीधे definition से रेंडर हुआ। भेजिए, मैसेज हमारी टीम तक पहुँचेगा।",
    },
  },
  faq: {
    title: "आम सवाल",
    free: {
      q: "क्या कोई फ़्री API टियर है?",
      a: "नहीं। API किसी भी प्लान से अनलॉक होता है, {{subPrice}} महीने से, या हमारी टीम के दिए क्रेडिट से। फ़्री चैट अलाउंस इसे अनलॉक नहीं करता।",
    },
    sdks: {
      q: "कौन से SDK और टूल चलते हैं?",
      a: "ऑफ़िशियल OpenAI और Anthropic SDK, कोई भी OpenAI-compatible लाइब्रेरी, और Claude Code, Codex CLI, OpenCode, Aider, Cline और Continue जैसे कोडिंग एजेंट। बस base URL और key बदलें।",
    },
    uncensored: {
      q: "क्या मैं API से अनसेंसर्ड मॉडल कॉल कर सकता हूँ?",
      a: "हाँ। API keys पेज पर एक बार कन्फ़र्म करें कि आप 18 या उससे ज़्यादा उम्र के हैं, फिर उन्हें किसी भी दूसरे मॉडल की तरह कॉल करें। Abliterated मॉडल और UncensoredLM वही endpoints इस्तेमाल करते हैं।",
    },
    media: {
      q: "इमेज, वॉइस, वीडियो और म्यूज़िक भी?",
      a: "वही key। `/v1/images`, `/v1/audio`, `/v1/videos` और `/v1/music` जहाँ OpenAI का ढाँचा है, वहाँ उसी को फ़ॉलो करते हैं। API रेफ़रेंस में हर endpoint है।",
    },
    limits: {
      q: "रेट लिमिट क्या हैं?",
      a: "कोई तय रेट लिमिट नहीं। हर रिक्वेस्ट का बिल आपके क्रेडिट से कटता है। बर्स्ट और एक साथ चलने वाली स्ट्रीम पर लगे गार्ड दुरुपयोग रोकते हैं। ऊपर के प्रोवाइडर के 429 `Retry-After` header के साथ आप तक पहुँचते हैं। बहुत ज़्यादा वॉल्यूम का प्लान है? नीचे दिया कॉन्टैक्ट फ़ॉर्म इस्तेमाल करें।",
    },
    selfHost: {
      q: "क्या सेल्फ़-होस्टिंग फ़्री है?",
      a: "हाँ। कोड ओपन सोर्स है: MIT, और फ़्रेमवर्क कोर के लिए GPL-3.0। अपनी प्रोवाइडर keys लाएँ, या इंस्टॉल को अपने {{appName}} अकाउंट से जोड़ें और जितना इस्तेमाल करें उतना भरें।",
    },
    eyebrow: "अक्सर पूछे जाने वाले सवाल",
  },
  code: {
    copy: "कॉपी करें",
    copied: "कॉपी हो गया",
    wrap: "लाइनें रैप करें",
    anthropic: "Anthropic",
    show: "कोड दिखाइए: {{name}}",
  },
  finalCta: {
    title: "एक endpoint से शुरू कीजिए।",
    subtitle:
      "Repo clone कीजिए, एक folder जोड़िए, `vibe gen` चलाइए। या setup छोड़िए और एक key से hosted API कॉल कीजिए।",
  },
};
