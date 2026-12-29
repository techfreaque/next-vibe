import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "जानकारी",
  enums: {
    provider: {
      AUTO: "ऑटो (सुझाया गया)",
      BRAVE: "Brave Search",
      MOJEEK: "Mojeek",
      YEP: "Yep",
      KAGI: "Kagi FastGPT",
    },
  },
  get: {
    title: "वेब पर सर्च करें",
    titleShort: "वेब सर्च",
    dynamicTitle: "सर्च: {{query}}",
    description:
      "ताज़ा जानकारी, खबरें, तथ्य या हाल की घटनाओं के लिए इंटरनेट पर खोजें। सर्च इंजन के संकेत provider पैरामीटर में हैं; कुछ न चुनने पर Auto चलता है, जो गड़बड़ी होने पर अगले इंजन पर चला जाता है। विवादित या राजनीतिक रूप से गर्म सवालों में diverse को true करें, ताकि दो स्वतंत्र इंडेक्स (Brave और Mojeek) के नतीजे मिलाए जाएँ।",
    form: {
      title: "वेब सर्च",
      description: "अपने पसंदीदा प्रोवाइडर से वेब पर सर्च करें",
    },
    submitButton: {
      label: "सर्च करें",
      loadingText: "खोज रहे हैं...",
    },
    backButton: {
      label: "वापस",
    },
    fields: {
      query: {
        title: "सर्च क्वेरी",
        description: "साफ़ और खास सर्च क्वेरी। सवालों की जगह कीवर्ड इस्तेमाल करें।",
        placeholder: "अपनी सर्च क्वेरी लिखें...",
      },
      provider: {
        title: "सर्च प्रोवाइडर",
        description:
          "सर्च इंजन। सवाल को किसी खास इंजन की ज़रूरत न हो तो खाली छोड़ें, Auto चलेगा। Brave: चौड़ा और ताज़ा, खबरों, ताज़ा घटनाओं और मुख्यधारा के स्रोतों के लिए बेहतर। Mojeek: पूरी तरह स्वतंत्र ब्रिटिश इंडेक्स, कोई पर्सनलाइज़ेशन नहीं, SEO कचरा कम, खास या अलग सोच वाले स्रोतों के लिए अच्छा। Yep: Ahrefs का बड़ा स्वतंत्र क्रॉल, खास साइटों, प्रोडक्ट और लॉन्ग-टेल विषयों में मज़बूत। Kagi: एक सारांश वाला झटपट जवाब। यूज़र ने सेटिंग्स में जो इंजन सेव किया है, वह हमेशा आपकी पसंद से ऊपर रहता है।",
        options: {
          auto: "ऑटो (सुझाया गया)",
          brave: "Brave Search",
          mojeek: "Mojeek",
          yep: "Yep",
          kagi: "Kagi FastGPT",
        },
      },
      diverse: {
        title: "विविध स्रोत",
        description:
          "दो स्वतंत्र इंडेक्स (Brave और Mojeek, बैकअप में Yep) को साथ-साथ खंगालता है, नतीजे मिलाता है और दोहराव हटाता है। विवादित या राजनीतिक रूप से गर्म सवालों के लिए। हर इंजन पर एक सर्च का खर्च आता है।",
      },
      maxResults: {
        title: "अधिकतम नतीजे",
        description: "कितने नतीजे लौटाने हैं (1-10)। Kagi पर लागू नहीं।",
      },
      includeNews: {
        title: "खबरें शामिल करें",
        description: "ताज़ा घटनाओं के लिए खबरों के नतीजे जोड़ें। सिर्फ़ Brave।",
      },
      freshness: {
        title: "ताज़गी",
        description:
          "नतीजों को कितने नए हैं, उसके हिसाब से फ़िल्टर करें। Kagi पर लागू नहीं।",
        options: {
          day: "पिछला दिन",
          week: "पिछला हफ़्ता",
          month: "पिछला महीना",
          year: "पिछला साल",
        },
      },
    },
    response: {
      provider: {
        title: "प्रोवाइडर",
        description: "कौन-सा सर्च प्रोवाइडर इस्तेमाल हुआ",
      },
      output: {
        title: "AI का जवाब",
        description: "AI से बनी समरी (सिर्फ़ Kagi)",
        merged: "{{engines}} के नतीजे एक साथ।",
        notWaitedFor:
          "{{engines}} से अभी जवाब नहीं आया, इसलिए उसके नतीजे यहाँ नहीं हैं।",
      },
      results: {
        title: "नतीजे",
        description: "वेब सर्च के नतीजे",
        result: "नतीजा",
        item: {
          title: "सर्च नतीजा",
          description: "एक सर्च नतीजा",
          url: "URL",
          snippet: "स्निपेट",
          age: "उम्र",
          source: "सोर्स",
        },
      },
    },
    widget: {
      aiDefaultLabel: "AI का डिफ़ॉल्ट:",
      switchTo: "बदलें",
      separatorDot: "·",
      via: "{{provider}} से",
      braveBanner: "आपका AI किसी दूसरे सर्च इंजन से खोज रहा है",
      kagiBanner: "आपका AI किसी दूसरे सर्च इंजन से खोज रहा है",
      useBrave: "Brave इस्तेमाल करें",
      mojeekBanner: "आपका AI किसी दूसरे सर्च इंजन से खोज रहा है",
      yepBanner: "आपका AI किसी दूसरे सर्च इंजन से खोज रहा है",
      useMojeek: "Mojeek इस्तेमाल करें",
      useYep: "Yep इस्तेमाल करें",
      useKagi: "Kagi इस्तेमाल करें",
    },
    errors: {
      queryEmpty: {
        title: "सर्च क्वेरी ज़रूरी है",
        description: "कोई सर्च क्वेरी दें",
      },
      queryTooLong: {
        title: "सर्च क्वेरी बहुत लंबी है (अधिकतम {{maxLength}} अक्षर)",
        description: "क्वेरी 400 अक्षर या उससे कम होनी चाहिए",
      },
      noProvider: {
        title: "कोई सर्च प्रोवाइडर उपलब्ध नहीं है",
        description:
          "कोई सर्च API key सेट नहीं है। अपनी .env फ़ाइल में Brave Search या Kagi सेट करें।",
      },
      noProviderAdmin: {
        title:
          "कोई सर्च प्रोवाइडर सेट नहीं है। अपनी .env फ़ाइल में BRAVE_SEARCH_API_KEY, MOJEEK_API_KEY, YEP_API_KEY या KAGI_API_KEY जोड़ें।",
        description:
          "Brave Search: https://api.search.brave.com/app/keys | Kagi: https://kagi.com/settings?p=api",
      },
      noProviderUser: {
        title: "वेब सर्च अभी उपलब्ध नहीं है।",
        description: "एडमिन ने अभी तक कोई सर्च प्रोवाइडर सेट नहीं किया है।",
      },
      providerUnavailable: {
        title: "सर्च प्रोवाइडर उपलब्ध नहीं है",
        description:
          "चुना गया सर्च प्रोवाइडर सेट नहीं है। दूसरा प्रोवाइडर चुनें या ऑटो इस्तेमाल करें।",
      },
      timeout: {
        title: "सर्च रिक्वेस्ट टाइमआउट हो गई",
        description: "सर्च पूरी होने में बहुत समय लगा",
      },
      searchFailed: {
        title: "सर्च फ़ेल हो गई",
        description: "सर्च करते समय एरर आया",
      },
      validation: {
        title: "गलत सर्च",
        description: "अपने सर्च पैरामीटर जाँचें और दोबारा कोशिश करें",
      },
      internal: {
        title: "कुछ गड़बड़ हो गई",
        description: "आपकी सर्च पूरी नहीं हो पाई। दोबारा कोशिश करें",
      },
    },
    success: {
      title: "सर्च सफल",
      description: "वेब सर्च सफलतापूर्वक पूरी हुई",
    },
  },
  tags: {
    search: "सर्च",
    web: "वेब",
    internet: "इंटरनेट",
  },
};
