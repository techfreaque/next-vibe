// oxlint-disable boilerplate/i18n-pattern -- imports model translations shared across scoped files
import { translations as modelTranslations } from "../../../../models/i18n/hi";
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "चैट",
  tags: {
    settings: "सेटिंग्स",
  },
  voices: {
    MALE: "पुरुष आवाज़",
    FEMALE: "महिला आवाज़",
  },
  enums: {
    viewMode: {
      linear: "लीनियर",
      threaded: "थ्रेडेड",
      flat: "फ़्लैट",
      debug: "डीबग",
    },
    detailsDisplay: {
      auto: "ऑटोमैटिक (AI काम करते समय खुला)",
      compact: "कॉम्पैक्ट",
      expanded: "हमेशा खुला",
      collapsed: "हमेशा बंद",
      answersOnly: "सिर्फ़ जवाब",
      hidden: "छिपाएं (सिर्फ़ सवाल और जवाब)",
    },
    provider: {
      AUTO: "ऑटो",
      BRAVE: "Brave",
      MOJEEK: "Mojeek",
      YEP: "Yep",
      KAGI: "Kagi",
    },
  },
  get: {
    automationTitle: "बैकग्राउंड ऑटोमेशन",
    fields: {
      section: {
        label: "अनुभाग",
      },
    },
    title: "सेटिंग्स",
    titleShort: "चैट सेटिंग्स",
    description: "यूज़र की चैट सेटिंग्स और पसंद पाएँ",
    errors: {
      validation: {
        title: "वैलिडेशन एरर",
        description: "रिक्वेस्ट के पैरामीटर ग़लत हैं",
      },
      network: {
        title: "नेटवर्क एरर",
        description: "सर्वर से कनेक्ट नहीं हो पाया",
      },
      unauthorized: {
        title: "अनधिकृत",
        description: "सेटिंग्स देखने के लिए लॉग इन करें",
      },
      forbidden: {
        title: "अनुमति नहीं",
        description: "आपको इस रिसोर्स तक पहुँचने की अनुमति नहीं है",
      },
      notFound: {
        title: "नहीं मिला",
        description: "सेटिंग्स नहीं मिलीं",
      },
      server: {
        title: "सर्वर एरर",
        description: "सेटिंग्स लाते समय गड़बड़ी हुई",
      },
      unknown: {
        title: "अज्ञात एरर",
        description: "कुछ अनपेक्षित हुआ",
      },
      unsavedChanges: {
        title: "अनसेव्ड बदलाव",
        description: "आपके बदलाव सेव नहीं हुए हैं",
      },
      conflict: {
        title: "टकराव",
        description: "मौजूदा स्टेट से टकराव हुआ",
      },
    },
    success: {
      title: "हो गया",
      description: "सेटिंग्स मिल गईं",
    },
  },
  post: {
    title: "सेटिंग्स सेव करें",
    titleShort: "सेटिंग्स सेव करें",
    description: "यूज़र की चैट सेटिंग्स और पसंद अपडेट करें",
    container: {
      title: "चैट सेटिंग्स",
    },
    selectedModel: {
      label: "चुना हुआ मॉडल",
    },
    selectedSkill: {
      label: "चुनी हुई स्किल",
    },
    activeFavoriteId: {
      label: "एक्टिव फ़ेवरेट",
    },
    ttsLanguage: "आवाज़ की भाषा",
    sttLanguage: "रिकॉर्डिंग की भाषा",
    ttsAutoplay: {
      label: "TTS ऑटोप्ले",
    },
    viewMode: {
      label: "व्यू मोड",
    },
    conversationLength: {
      title: "बातचीत की लंबाई",
      description:
        "इस सीमा से ऊपर पुराने मैसेज की समरी बनती है: ज़्यादा वैल्यू पर चैट का ज़्यादा हिस्सा शब्दशः रहता है और हर जवाब महँगा पड़ता है।",
      tooltipTitle: "इस सीमा में क्या गिना जाता है",
      tooltipBody:
        "जवाब देने के लिए AI जो कुछ पढ़ता है, सिर्फ़ आपके मैसेज नहीं। अटैचमेंट, स्किल और टूल की सूची भी इसका एक हिस्सा लेती हैं। अगर समरी से बहुत कम जगह बचे, तो वह बाद में बनती है।",
      tooltipModelCap: "मौजूदा मॉडल {cap} टोकन तक सपोर्ट करता है।",
      default: "डिफ़ॉल्ट",
      tokens: "टोकन",
      modelMax: "मॉडल की अधिकतम सीमा",
      resetToDefault: "डिफ़ॉल्ट पर लौटें ({value})",
      cheaper: "सस्ता",
      longer: "ज़्यादा लंबी",
      barCheap: "कम ख़र्च · छोटी बातचीत",
      barBalanced: "ख़र्च और लंबाई का संतुलन",
      barRich: "लंबी बातचीत · ज़्यादा ख़र्च",
      barMax: "सबसे लंबी बातचीत · सबसे ज़्यादा ख़र्च",
    },
    detailsDisplay: {
      label: "सोचने के स्टेप और टूल कॉल",
      description:
        "चैट में AI के सोचने के स्टेप और टूल कॉल कैसे दिखें। “कॉम्पैक्ट” सारे स्टेप जवाब के ऊपर एक लाइन में समेट देता है।",
    },
    turnStepLimit: {
      save: "सेव करें",
      label: "हर टर्न में स्टेप",
      description:
        "रुकने से पहले AI कितने टूल-कॉल राउंड चला सकता है। 5 से 500 के बीच चुनें।",
    },
    monthlyCreditLimit: {
      refused:
        "इस अनुरोध से आपकी मासिक क्रेडिट सीमा पार हो जाएगी। क्रेडिट खर्च करने वाले नए काम शुरू करने के लिए सेटिंग में सीमा बदलें।",
      label: "मासिक क्रेडिट सीमा",
      description:
        "इस खाते से भुगतान होने वाली चैट, टूल, API कॉल और सब-एजेंट पर एक ही सीमा लागू होती है। सीमा हर महीने की पहली तारीख को 00:00 UTC पर रीसेट होती है।",
    },
    turnCreditLimit: {
      label: "हर टर्न में क्रेडिट",
      description:
        "रुकने से पहले एक जवाब टूल-कॉल समेत कितने क्रेडिट खर्च कर सकता है। 0 का मतलब कोई सीमा नहीं।",
      save: "सेव करें",
      noLimit: "कोई सीमा नहीं",
    },
    codingAgent: {
      label: "कोडिंग एजेंट",
      description: "चैट को ज़रूरत हो तो कोड लिखता और बदलता है।",
      choose: "एजेंट चुनें",
      skillDefault: "Vibe Coder का डिफ़ॉल्ट",
      consentMissing: "यह मॉडल चलाने के लिए “अनसेंसर्ड मॉडल” चालू करें।",
      subscription: "आपका {{name}} सब्सक्रिप्शन",
      signedOut: "{{name}} साइन आउट है। फिर से साइन इन करें या दूसरा एजेंट चुनें।",
      usedNext: "अगली बार यही",
      accounts: "खाते",
      connect: "कनेक्ट करें",
      notConnected: "क्रेडिट की जगह अपना {{plan}} प्लान इस्तेमाल करें।",
      favoriteGone: "यह पसंदीदा हटा दिया गया है। दूसरा एजेंट चुनें।",
      modelGone: "यह मॉडल अब उपलब्ध नहीं है। दूसरा चुनें।",
      openCodeGone: "OpenCode के पास अब कोई मॉडल नहीं है। दूसरा एजेंट चुनें।",
      optionUnsupported: "इस मॉडल में यह सेटिंग नहीं चलती।",
      folderMissing: "इस कंप्यूटर पर {{folder}} फ़ोल्डर नहीं है। पाथ जाँचें।",
      subscriptionsFailed: "आपके सब्सक्रिप्शन पढ़े नहीं जा सके।",
      retry: "फिर कोशिश करें",
      quota: {
        left: "इस हफ़्ते {{percent}}% बाकी",
        usedUp: "{{time}} तक कोटा ख़त्म",
      },
      sections: {
        subscriptions: "आपके सब्सक्रिप्शन",
        favorites: "पसंदीदा",
        credits: "क्रेडिट से भुगतान",
      },
      options: {
        fromFavorite: "जैसा पसंदीदा में सहेजा है",
        noFolder: "कोई प्रोजेक्ट फ़ोल्डर नहीं",
      },
    },
    searchProvider: {
      label: "सर्च प्रोवाइडर",
      description:
        "आपका पसंदीदा वेब सर्च इंजन। ऑटो पहले Brave, फिर Mojeek, Yep और Kagi आज़माता है और पहला कॉन्फ़िगर किया हुआ इंजन चुनता है जो नतीजे देता है।",
    },
    pulseCost: {
      last: "पिछले सेशन में {{last}} क्रेडिट कटे।",
      average:
        "पिछली बार {{last}} क्रेडिट कटे। पिछले {{sessions}} सेशन का औसत: {{average}}।",
    },
    dreaming: {
      title: "ड्रीमिंग",
      description:
        "आप सोते हैं, AI आपका दिमाग़ सुलझाता है। मेमोरी जोड़ता है, डॉक्यूमेंट साफ़ करता है, ज़रूरी चीज़ें सामने लाता है।",
      toggle: {
        label: "ड्रीमिंग चालू करें",
      },
      schedule: {
        label: "शेड्यूल",
        options: {
          nightlyAt2: "रोज़ रात 2:00 बजे",
          weekdaysAt2: "कामकाजी दिनों में 2:00 बजे",
          weekdaysAt8: "कामकाजी दिनों में सुबह 8:00 बजे",
          every6h: "हर 6 घंटे",
          every12h: "हर 12 घंटे",
        },
      },
      favoriteId: {
        label: "फ़ेवरेट स्लॉट",
        defaultOption: "डिफ़ॉल्ट (Thea)",
      },
      prompt: {
        label: "सेशन प्रॉम्प्ट",
        placeholder: "इस सेशन में Thea किस पर ध्यान दे? डिफ़ॉल्ट के लिए खाली छोड़ें।",
        defaultPrompt:
          "अपना ड्रीमिंग सेशन चलाएँ। Cortex को सुधारें और समेटें: मेमोरी, दस्तावेज़, थ्रेड्स। सब कुछ पहले से ज़्यादा साफ़ और व्यवस्थित छोड़ें।",
      },
      lastRun: "आख़िरी रन:",
      neverRun: "अभी तक नहीं चला",
      folderLink: "ड्रीम्स फ़ोल्डर खोलें",
      nightCost: {
        one: "पिछली रात {{credits}} क्रेडिट लगे।",
        usual:
          "एक रात में आम तौर पर {{credits}} क्रेडिट लगते हैं (आपकी पिछली {{nights}} रातों के हिसाब से)।",
        none: "खर्च इस पर निर्भर है कि आपने उस दिन कितना लिखा। पहली रात के बाद यहाँ दिखेगा कि कितने क्रेडिट लगे।",
        onlyNew: "यह तभी चलता है जब कुछ नया हो।",
      },
      sessionCost:
        "हर सेशन में: अधिकतम {{steps}} स्टेप। {{cap}} क्रेडिट पार होते ही रुक जाता है।",
      runNow: "अभी चलाएँ",
    },
    autopilot: {
      title: "ऑटोपायलट",
      description:
        "आप दूर हों तब AI आपकी कतार संभालता है। अगले स्टेप उठाता है, प्रोजेक्ट आगे बढ़ाता है, जो रुका है उसे निपटाता है।",
      toggle: {
        label: "ऑटोपायलट चालू करें",
      },
      schedule: {
        label: "शेड्यूल",
        options: {
          nightlyAt2: "रोज़ रात 2:00 बजे",
          weekdaysAt2: "कामकाजी दिनों में 2:00 बजे",
          weekdaysAt8: "कामकाजी दिनों में सुबह 8:00 बजे",
          every6h: "हर 6 घंटे",
          every12h: "हर 12 घंटे",
        },
      },
      favoriteId: {
        label: "फ़ेवरेट स्लॉट",
        defaultOption: "डिफ़ॉल्ट (Thea)",
      },
      prompt: {
        label: "सेशन प्रॉम्प्ट",
        placeholder: "इस सेशन में Hermes किस पर ध्यान दे? डिफ़ॉल्ट के लिए खाली छोड़ें।",
        defaultPrompt:
          "अपना ऑटोपायलट सेशन चलाएँ। सक्रिय प्रोजेक्ट जहाँ छूटे थे वहीं से आगे बढ़ाएँ, अगले स्टेप करें, कतार का काम निपटाएँ और गति बनाए रखें।",
      },
      lastRun: "आख़िरी रन:",
      neverRun: "अभी तक नहीं चला",
      folderLink: "ऑटोपायलट फ़ोल्डर खोलें",
      sessionCost:
        "हर सेशन में: अधिकतम {{steps}} स्टेप। {{cap}} क्रेडिट पार होते ही रुक जाता है।",
      runNow: "अभी चलाएँ",
    },
    mama: {
      title: "प्लेटफ़ॉर्म हार्टबीट",
      description:
        "Thea आपका प्रोडक्शन इंस्टेंस संभालती है। हेल्थ चेक करती है, फ़ीचर आगे बढ़ाती है, मार्केटिंग देखती है, न्यूज़ भेजती है। सभी एडमिन के बीच एक साझा स्लॉट।",
      toggle: {
        label: "Mama मोड चालू करें",
      },
      schedule: {
        label: "शेड्यूल",
        options: {
          every4h: "हर 4 घंटे",
          every6h: "हर 6 घंटे",
          every12h: "हर 12 घंटे",
          daily: "रोज़ आधी रात को",
        },
      },
      prompt: {
        label: "सेशन प्रॉम्प्ट",
        placeholder: "Thea किस पर ध्यान दे? डिफ़ॉल्ट के लिए खाली छोड़ें।",
        defaultPrompt:
          "अपना Mama सेशन चलाएँ। प्लेटफ़ॉर्म की सेहत जाँचें, एरर लॉग देखें, अटका फ़ीचर काम आगे बढ़ाएँ और ज़रूरी घोषणाओं का ड्राफ़्ट बनाएँ। /documents/mama/log/ में सारांश छोड़ें।",
      },
      lastRun: "आख़िरी रन:",
      neverRun: "अभी तक नहीं चला",
      runNow: "अभी चलाएँ",
    },
    webPinnedTools: {
      label: "वेब साइडबार में पिन किए टूल",
    },
    errors: {
      scheduleTooFrequent: {
        title: "शेड्यूल बहुत बार है",
        description:
          "बैकग्राउंड सेशन ज़्यादा से ज़्यादा हर {{minutes}} मिनट में एक बार चल सकते हैं। हर रन एक पेड AI सेशन है। हर घंटे या रोज़ का शेड्यूल चुनें।",
      },
      validation: {
        title: "वैलिडेशन एरर",
        description: "दी गई सेटिंग्स ग़लत हैं",
      },
      network: {
        title: "नेटवर्क एरर",
        description: "सेटिंग्स सेव नहीं हो पाईं",
      },
      unauthorized: {
        title: "अनधिकृत",
        description: "सेटिंग्स बदलने के लिए लॉग इन करें",
      },
      forbidden: {
        title: "अनुमति नहीं",
        description: "आपको सेटिंग्स बदलने की अनुमति नहीं है",
      },
      notFound: {
        title: "नहीं मिला",
        description: "सेटिंग्स नहीं मिलीं",
      },
      server: {
        title: "सर्वर एरर",
        description: "सेटिंग्स सेव नहीं हो पाईं",
      },
      unknown: {
        title: "अज्ञात एरर",
        description: "कुछ अनपेक्षित हुआ",
      },
      unsavedChanges: {
        title: "अनसेव्ड बदलाव",
        description: "आपके बदलाव सेव नहीं हुए हैं",
      },
      conflict: {
        title: "टकराव",
        description: "सेटिंग्स में टकराव हुआ",
      },
    },
    success: {
      title: "सेटिंग्स सेव हो गईं",
      description: "आपकी सेटिंग्स सेव हो गईं",
    },
  },
  patch: {
    chatModel: {
      label: "चैट मॉडल",
      placeholder: "सिस्टम डिफ़ॉल्ट",
    },
  },
  models: { names: modelTranslations.names },
};
