import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    models: "मॉडल",
  },
  endpointCategories: {
    ai: "AI",
  },
  enums: {
    modelType: {
      text: "टेक्स्ट",
      image: "इमेज",
      video: "वीडियो",
      audio: "ऑडियो",
    },
    content: {
      mainstream: "मेनस्ट्रीम",
      open: "ओपन",
      uncensored: "अनसेंसर्ड",
    },
    intelligence: {
      quick: "तेज़",
      smart: "स्मार्ट",
      brilliant: "बेहतरीन",
    },
  },
  get: {
    title: "मॉडल कैटलॉग",
    titleShort: "मॉडल कैटलॉग",
    description:
      "सारे AI मॉडल ब्राउज़ करें। टाइप (टेक्स्ट/इमेज/वीडियो/ऑडियो), कंटेंट लेवल और इंटेलिजेंस से फ़िल्टर करें। वीडियो मॉडल के लिए: supportedDurations में क्लिप की मान्य लंबाई (सेकंड में) होती है, supportedAspectRatios में मान्य रेशियो, supportedFrameImages में मंज़ूर फ़्रेम इनपुट (first_frame = इमेज-टू-वीडियो, last_frame = आख़िरी इमेज की तरफ़ एनिमेट करना), allowedPassthroughParameters में वे अतिरिक्त विकल्प जो मॉडल लेता है (जैसे negative_prompt, cfg_scale), और generateAudio बताता है कि मॉडल वीडियो में ऑडियो बनाता है या नहीं। generate_video कॉल करते समय मॉडल id को model पैरामीटर में दें। AI मॉडल को हर पेज पर 40 मॉडल मिलते हैं: संकेत में कुल संख्या होती है, अगले मॉडल page से मिलते हैं।",
    dynamicTitle: "{{count}} मॉडल",
    dynamicTitleNone: "कोई मॉडल नहीं मिला",
    searchWords: {
      imageEditing: "एडिट एडिटिंग बदलना फ़ोटो तस्वीर इमेज",
    },
    hints: {
      page: "{{count}} में से मॉडल {{from}} से {{to}}। बाकी के लिए page को {{next}} करें या खोज को छोटा करें।",
      lastPage: "{{count}} में से मॉडल {{from}} से {{to}}। यह आख़िरी पेज है।",
      none: "“{{query}}” से कोई मॉडल मेल नहीं खाता ({{count}} में खोजा गया)। एक ही शब्द आज़माएँ, जैसे नाम या बनाने वाली कंपनी, या बिना शब्द के खोजें: टाइप इमेज और इनपुट इमेज चुनने पर इमेज एडिट करने वाले सभी मॉडल दिखते हैं।",
      noneInFilters:
        "इन सभी फ़िल्टर पर एक साथ कोई मॉडल खरा नहीं उतरता। इनमें से एक हटाएँ।",
      closest:
        "“{{query}}” के हर शब्द से मेल खाने वाला कोई मॉडल नहीं है। ये सबसे करीब हैं।",
    },

    fields: {
      query: {
        label: "सर्च",
        description:
          "मॉडल के नाम, बनाने वाली कंपनी या उसके काम के शब्द, जैसे 'gemini', 'coding', 'uncensored', 'इमेज एडिटिंग', 'image-to-video'। सभी शब्द खोजे जाते हैं और सबसे अच्छे नतीजे दिखते हैं। सिर्फ़ टाइप और इनपुट से सूची देखने के लिए खाली छोड़ें।",
        placeholder: "जैसे GPT, Gemini, कोडिंग, बिना सेंसर…",
      },
      modelType: {
        label: "टाइप",
        description:
          "मॉडल टाइप से फ़िल्टर करें: text (चैट/LLM), image (इमेज जनरेशन), video, या audio (TTS/STT/म्यूज़िक)। सभी टाइप के लिए खाली छोड़ें।",
        placeholder: "सभी टाइप",
      },
      inputType: {
        label: "इनपुट",
        description:
          "सिर्फ़ वे मॉडल जो इस तरह का इनपुट लेते हैं। टाइप और इनपुट, दोनों में इमेज चुनने पर वे मॉडल दिखते हैं जो मौजूदा इमेज को एडिट कर सकते हैं।",
        placeholder: "कोई भी इनपुट",
      },
      contentLevel: {
        label: "कंटेंट लेवल",
        description:
          "कंटेंट पॉलिसी से फ़िल्टर करें। मेनस्ट्रीम = स्टैंडर्ड सेफ़्टी फ़िल्टर। ओपन = कम पाबंदियाँ। अनसेंसर्ड = प्लेटफ़ॉर्म पर शून्य सेंसरशिप।",
        placeholder: "सभी स्तर",
      },
      intelligence: {
        label: "इंटेलिजेंस",
        description:
          "न्यूनतम इंटेलिजेंस टियर। Quick = तेज़ और किफ़ायती। Smart = संतुलित क्वालिटी। Brilliant = गहरी सोच।",
        placeholder: "सभी स्तर",
      },
      page: {
        label: "पेज",
        description:
          "40 मॉडल वाला कौन सा पेज चाहिए, गिनती 1 से शुरू। पहले पेज के लिए खाली छोड़ें।",
      },
    },

    response: {
      models: "मॉडल",
      totalCount: "कुल",
      matchedCount: "मेल खाए",
      currentPage: "पेज",
      totalPages: "पेज",
      hint: "हिंट",
      model: {
        id: "मॉडल ID",
        name: "नाम",
        provider: "प्रोवाइडर",
        type: "टाइप",
        engine: "वॉइस इंजन",
        description: "विवरण",
        contextWindow: "कॉन्टेक्स्ट",
        parameterCount: "पैरामीटर",
        intelligence: "इंटेलिजेंस",
        content: "कंटेंट",
        price: "कीमत (क्रेडिट)",
        priceUnit: "कीमत का आधार",
        supportsTools: "टूल",
        utilities: "क्षमताएँ",
        inputs: "इनपुट",
        outputs: "आउटपुट",
        supportedDurations: "अवधि (सेकंड)",
        supportedAspectRatios: "एस्पेक्ट रेशियो",
        supportedResolutions: "रेज़ोल्यूशन",
        supportedFrameImages: "फ़्रेम इमेज टाइप",
        generateAudio: "ऑडियो बनाता है",
        supportedSizes: "सटीक साइज़",
        allowedPassthroughParameters: "अतिरिक्त पैरामीटर",
      },
    },

    priceUnit: {
      characters: "प्रति {{amount}} अक्षर ({{per1k}} क्रेडिट प्रति 1,000 अक्षर)",
      audioSeconds: "प्रति {{amount}} सेकंड ऑडियो",
      image: "प्रति इमेज",
      clip: "प्रति क्लिप",
      clipSeconds: "प्रति {{seconds}} सेकंड की क्लिप",
      request: "प्रति अनुरोध",
      message: "प्रति मैसेज (~{{input}} इनपुट + {{output}} आउटपुट टोकन)",
    },
    errors: {
      server: {
        title: "सर्वर एरर",
        description: "मॉडल की लिस्ट नहीं मिल पाई। दोबारा कोशिश करें।",
      },
      network: {
        title: "नेटवर्क एरर",
        description: "नेटवर्क कनेक्शन फ़ेल हो गया। अपना कनेक्शन जाँचें।",
      },
      unknown: {
        title: "अज्ञात एरर",
        description: "कोई अनपेक्षित एरर आया।",
      },
      validation: {
        title: "वैलिडेशन एरर",
        description: "फ़िल्टर पैरामीटर गलत हैं।",
      },
      unauthorized: {
        title: "अनधिकृत",
        description: "मॉडल देखने के लिए लॉग इन करना ज़रूरी है।",
      },
      forbidden: {
        title: "मना है",
        description: "आपको इस रिसोर्स को एक्सेस करने की अनुमति नहीं है।",
      },
      notFound: {
        title: "नहीं मिला",
        description: "कोई मॉडल नहीं मिला।",
      },
      conflict: {
        title: "टकराव",
        description: "रिक्वेस्ट में टकराव है।",
      },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "आपके कुछ बदलाव सेव नहीं हुए हैं।",
      },
    },

    success: {
      title: "मॉडल लोड हो गए",
      description: "AI मॉडल की लिस्ट आ गई।",
    },

    browser: {
      subtitle: "प्लेटफ़ॉर्म का हर मॉडल, उसकी कीमत, कॉन्टेक्स्ट विंडो और कंटेंट लेवल के साथ।",
      adminSubtitle:
        "मौजूदा मॉडल, कीमत के साथ। एक ही इंजन की आवाज़ें एक कार्ड पर हैं, पुराने वर्शन मंज़ूर मॉडल में मिलेंगे।",
      voices: "{{count}} आवाज़ें",
      emptyTitle: "इन फ़िल्टर से कोई मॉडल मेल नहीं खाता",
      emptyHint: "दूसरा टाइप या कंटेंट लेवल आज़माएँ, या सर्च हटा दें।",
      clearFilters: "फ़िल्टर हटाएँ",
      toolCalls: "टूल कॉल",
      context: "{{size}} कॉन्टेक्स्ट",
      supportsTools: "✓ टूल",
      noModels: "आपके फ़िल्टर से कोई मॉडल मेल नहीं खाता।",
      allLabel: "सभी",
      free: "फ़्री",
      credits: "~{{cost}} क्रेडिट",
      ctx: "कॉन्टेक्स्ट",
    },
  },
};
