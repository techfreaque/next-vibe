// oxlint-disable boilerplate/i18n-pattern -- imports model translations shared across scoped files
import { translations as modelTranslations } from "../../../../models/i18n/hi";
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    image: "इमेज",
    generation: "जनरेशन",
    ai: "AI",
  },
  post: {
    refusalRetry: {
      action: "बिना सेंसर वाले मॉडल से आज़माएँ",
      running: "{{model}} इमेज बना रहा है...",
      usedModel: "इस्तेमाल किया गया मॉडल: {{model}}",
      cancel: "रद्द करें",
    },
    title: "इमेज बनाएँ",
    titleShort: "इमेज बनाएँ",
    dynamicTitle: "इमेज: {{prompt}}",
    description:
      "टेक्स्ट में दिए गए विवरण से इमेज बनाएँ। उपलब्ध मॉडल और उनकी क्षमताएँ देखने के लिए models टूल को modelType=image के साथ चलाएँ। inputMediaUrl तभी दें जब चुना गया मॉडल इमेज इनपुट स्वीकार करता हो। अगर डिफ़ॉल्ट मॉडल सिर्फ़ टेक्स्ट लेता है, तो रेफ़रेंस भेजने से पहले इमेज लेने वाले मॉडल के लिए यूज़र की सहमति लें। आउटपुट का आकार aspectRatio से तय करें। नतीजे में imageUrl के साथ असली width, height और outputAspectRatio मिलते हैं। दिखाए गए imageUrl, videoUrl, audioUrl या fileUrl से फ़ाइल पाथ ठीक वैसे ही कॉपी करें। फ़ाइल ID कभी खुद न बनाएँ।",
    form: {
      title: "इमेज जनरेशन",
      description: "इमेज बनाने के लिए प्रॉम्प्ट लिखें",
    },
    prompt: {
      label: "प्रॉम्प्ट",
      description: "बताएँ कि कैसी इमेज बनानी है",
      placeholder: "पहाड़ी झील पर सूर्यास्त, फ़ोटोरियलिस्टिक...",
    },
    model: {
      label: "मॉडल",
      description:
        "इमेज जनरेशन मॉडल की id। यूज़र का डिफ़ॉल्ट इस्तेमाल करने के लिए खाली छोड़ें। उपलब्ध मॉडल देखने के लिए models टूल (modelType=image) इस्तेमाल करें।",
    },
    approxCost: "~क्रेडिट",
    size: {
      label: "साइज़",
      description: "आउटपुट इमेज का आकार चुनें",
      square1024: "स्क्वायर (1024×1024)",
      landscape1792: "लैंडस्केप (1792×1024)",
      portrait1792: "पोर्ट्रेट (1024×1792)",
    },
    quality: {
      label: "क्वालिटी",
      description: "आउटपुट इमेज की क्वालिटी चुनें",
      standard: "स्टैंडर्ड",
      hd: "HD",
    },
    aspectRatio: {
      label: "एस्पेक्ट रेशियो",
      description:
        'आउटपुट का एस्पेक्ट रेशियो: 16:9 या 21:9 लैंडस्केप, 9:16 पोर्ट्रेट, 4:3, 3:4, 3:2, 2:3, 1:1। खाली हो तो यूज़र का सेव किया Studio डिफ़ॉल्ट लगता है; "auto" कोई रेशियो नहीं भेजता, मॉडल खुद तय करता है। हर मॉडल अपने सपोर्ट किए सबसे नज़दीकी रेशियो पर चलता है। नतीजे में असली width, height और रेशियो बताए जाते हैं, इसलिए इमेज का वर्णन उन्हीं से करें, आपने जो माँगा था उससे नहीं। रेफ़रेंस इमेज एडिट करते समय Qwen Edit इसे नहीं मानता और रेफ़रेंस का ही आकार रखता है, इसलिए वहाँ इसे खाली छोड़ें।',
    },
    inputMediaUrl: {
      label: "रेफ़रेंस इमेज URL",
      description:
        "मौजूदा इमेज को एडिट या रीस्टाइल करने के लिए वैकल्पिक डायरेक्ट इमेज फ़ाइल URL (PNG, JPEG, WebP या GIF), चैट अटैचमेंट पाथ या Cortex अपलोड पाथ। वेब पेज का लिंक नहीं, सीधी इमेज फ़ाइल का लिंक दें। पूरा URL या पूरा पाथ ज्यों का त्यों कॉपी करें: सिर्फ़ फ़ाइल का नाम लिंक नहीं होता। टेक्स्ट से नई इमेज बनाते समय इसे खाली छोड़ें और कभी भी नकली या उदाहरण URL न लिखें। सिर्फ़ उन्हीं मॉडल पर चलता है जो इमेज इनपुट सपोर्ट करते हैं।",
      placeholder: "https://example.com/image.jpg",
    },
    download: "डाउनलोड करें",
    slowProvider:
      "{{vendor}} अभी सामान्य से धीमा चल रहा है। आपकी इमेज अभी उसकी कतार में है और तैयार होते ही यहाँ दिख जाएगी।",
    dimensionSeparator: "×",
    backButton: {
      label: "वापस",
    },
    format: {
      label: "फ़ॉर्मैट",
      square: "चौकोर",
      landscape: "लैंडस्केप",
      portrait: "पोर्ट्रेट",
      wide: "वाइड",
    },
    moreOptions: "अधिक विकल्प",
    availableBalance: "बैलेंस: {{count}} क्रेडिट",
    enterPromptReason: "इमेज बनाने के लिए प्रॉम्प्ट दर्ज करें।",
    submitButton: {
      text: "इमेज बनाएँ",
      label: "इमेज बनाएँ",
      withCost: "इमेज बनाएँ · {{cost}}",
      loadingText: "बन रही है...",
    },
    response: {
      imageUrl: "बनाई गई इमेज का URL",
      creditCost: "खर्च हुए क्रेडिट",
      jobId: "Async जॉब ID",
      width: "चौड़ाई (px)",
      height: "ऊँचाई (px)",
      outputAspectRatio: "एस्पेक्ट रेशियो",
      slowProvider: "धीमा प्रदाता",
    },
    errors: {
      unknownModelId:
        "इमेज मॉडल की ID पहचानी नहीं गई। models को modelType=image के साथ कॉल करें और चुने गए मॉडल के id फ़ील्ड का मान ज्यों का त्यों model में डालें। इमेज संपादित करने के लिए inputs में image होना चाहिए। अगर कोई संगत मॉडल नहीं चुना गया है, तो दोबारा कोशिश करने से पहले उपयोगकर्ता से चुनने को कहें।",
      promptTooLong:
        "{{model}} में प्रॉम्प्ट अधिकतम {{limit}} वर्णों का हो सकता है। आपके प्रॉम्प्ट में {{length}} वर्ण हैं। इसे छोटा करें या ज़्यादा सीमा वाला मॉडल चुनें।",
      venicePromptTooLong:
        "Venice के लिए इमेज का विवरण {{limit}} वर्णों तक छोटा करें। अभी इसमें {{length}} वर्ण हैं।",
      referenceAspectRatio:
        "रेफ़रेंस इमेज {{shape}} की एक पट्टी है ({{width}}×{{height}} px)। {{model}} सिर्फ़ {{min}} से {{max}} तक के अनुपात वाली इमेज लेता है। इसे क्रॉप करें या कम खिंची हुई इमेज चुनें।",
      referenceTooSmall:
        "रेफ़रेंस इमेज सिर्फ़ {{width}}×{{height}} px की है। {{model}} को हर तरफ़ कम से कम {{minSide}} px चाहिए। बड़ी इमेज इस्तेमाल करें।",
      referenceTooLarge:
        "रेफ़रेंस इमेज {{width}}×{{height}} px की है, जो {{model}} की सीमा {{maxMegapixels}} मेगापिक्सल से ज़्यादा है। इसे छोटा करें या छोटी इमेज इस्तेमाल करें।",
      providerRejectedInput:
        "इमेज प्रोवाइडर ने इस अनुरोध के एक इनपुट को अमान्य बताकर ठुकरा दिया (HTTP {{status}})। कोई चार्ज नहीं लगा। दूसरी रेफ़रेंस इमेज आज़माएँ या कोई दूसरा मॉडल चुनें।",
      referenceNotImage:
        "{{host}} का लिंक एक वेब पेज खोलता है, इमेज फ़ाइल नहीं। इमेज का सीधा लिंक दें (इमेज पर राइट-क्लिक करके इमेज एड्रेस कॉपी करें) या इमेज अपलोड करें।",
      referenceUnreachable:
        "{{host}} का इमेज लिंक लोड नहीं हो रहा (HTTP {{status}})। लिंक जांचें या इमेज अपलोड करें। आपसे कोई शुल्क नहीं लिया गया।",
      referenceUnavailable:
        "रेफ़रेंस इमेज उपलब्ध नहीं है। या तो हटा दी गई है, या ऐसी चैट की है जिसे आप खोल नहीं सकते। इसी चैट की कोई इमेज इस्तेमाल करें या दोबारा अपलोड करें।",
      referenceFileTooLarge:
        "रेफ़रेंस इमेज {{sizeMb}} MB की है। इस मॉडल का प्रोवाइडर {{model}} अधिकतम {{maxMb}} MB की रेफ़रेंस फ़ाइल लेता है। कोई चार्ज नहीं लगा। इसे JPEG में सेव करें या छोटी इमेज इस्तेमाल करें।",
      referenceUnreadable:
        "{{model}} यह रेफ़रेंस इमेज नहीं पढ़ पाया। कोई चार्ज नहीं लगा। इसे PNG या JPEG में सेव करके दोबारा अपलोड करें, या कोई दूसरा मॉडल चुनें।",
      validation_failed: {
        title: "वैलिडेशन एरर",
        description: "अपना प्रॉम्प्ट और सेटिंग्स जाँचें",
      },
      network_error: {
        title: "नेटवर्क एरर",
        description: "इमेज जनरेशन सर्विस से कनेक्ट नहीं हो पाया",
      },
      unauthorized: {
        title: "अनधिकृत",
        description: "इमेज बनाने के लिए साइन इन करें",
      },
      forbidden: {
        title: "मना है",
        description: "आपको यह फ़ीचर इस्तेमाल करने की अनुमति नहीं है",
      },
      not_found: {
        title: "नहीं मिला",
        description: "माँगा गया मॉडल नहीं मिला",
      },
      server_error: {
        title: "सर्वर एरर",
        description: "इमेज जनरेशन के दौरान अनपेक्षित एरर आया",
      },
      unknown_error: {
        title: "अज्ञात एरर",
        description: "कोई अज्ञात एरर आया",
      },
      unsaved_changes: {
        title: "बिना सेव किए बदलाव",
        description: "इमेज बनाने से पहले अपने बदलाव सेव करें",
      },
      conflict: {
        title: "टकराव",
        description: "इमेज जनरेशन के दौरान टकराव हो गया",
      },
      notAnImageModel:
        "चुना गया मॉडल इमेज जनरेशन सपोर्ट नहीं करता। कोई इमेज मॉडल चुनें।",
      notConfigured:
        "{{label}} सेट नहीं है। अपनी .env फ़ाइल में {{envKey}} जोड़ें। key यहाँ से लें: {{url}}",
      pickedModelUnavailable:
        "{{model}} अभी तस्वीरें तैयार नहीं कर सकता, क्योंकि इसके लिए कोई प्रोवाइडर उपलब्ध नहीं है। ये मॉडल कर सकते हैं: {{models}}। इनमें से एक चुनें और फिर से कोशिश करें।",
      providerUnavailable:
        "{{label}} अभी उपलब्ध नहीं है। दूसरा मॉडल यहाँ से चुनें: {{url}}",
      insufficientCredits: "क्रेडिट कम हैं। बैलेंस: {{balance}}, ज़रूरी: {{minimum}}",
      balanceCheckFailed: "आपका क्रेडिट बैलेंस जाँचा नहीं जा सका",
      unsupportedSize:
        "मॉडल {{model}} साइज़ {{size}} सपोर्ट नहीं करता। सपोर्टेड साइज़: {{supported}}",
      unsupportedQuality:
        "मॉडल {{model}} क्वालिटी {{quality}} सपोर्ट नहीं करता। सपोर्टेड क्वालिटी: {{supported}}",
      unsupportedAspectRatio:
        "मॉडल {{model}} एस्पेक्ट रेशियो {{aspectRatio}} सपोर्ट नहीं करता। सपोर्टेड रेशियो: {{supported}}",
      modelNoReferenceImage:
        "{{model}} रेफ़रेंस इमेज स्वीकार नहीं करता। अपनी इमेज के लिए मॉडल चुनें: {{models}}.",
      noImageReferenceModel:
        "{{model}} रेफ़रेंस इमेज स्वीकार नहीं करता। यहाँ कोई उपलब्ध मॉडल रेफ़रेंस इमेज इस्तेमाल नहीं कर सकता।",
      referenceEditPrice: "डिफ़ॉल्ट सेटिंग पर {{credits}} क्रेडिट",
      referenceEditEstimate:
        "लगभग {{credits}} क्रेडिट, इस्तेमाल किए गए टोकन के हिसाब से",
      generationFailed: "इमेज जनरेशन फ़ेल हो गया",
      generationFailedWithReason: "इमेज जनरेशन फ़ेल हो गया: {{error}}",
      contentRejected:
        "इमेज प्रोवाइडर के कंटेंट फ़िल्टर ने यह प्रॉम्प्ट ठुकरा दिया: {{error}}। यह मॉडल यही प्रॉम्प्ट फिर से ठुकराएगा, इसलिए इसे बिना बदले दोबारा न भेजें। कम फ़िल्टर वाले मॉडल: {{models}}। इनमें से कोई एक सुझाएँ या प्रॉम्प्ट बदलकर लिखें। आपसे कोई चार्ज नहीं लिया गया।",
      contentRejectedNoAlternative:
        "इमेज प्रोवाइडर के कंटेंट फ़िल्टर ने यह प्रॉम्प्ट ठुकरा दिया: {{error}}। यह मॉडल यही प्रॉम्प्ट फिर से ठुकराएगा, इसलिए इसे बिना बदले दोबारा न भेजें। प्रॉम्प्ट बदलकर लिखें। आपसे कोई चार्ज नहीं लिया गया।",
      providerPromptRejected:
        "इमेज सेवा ने यह प्रॉम्प्ट अस्वीकार कर दिया। प्रॉम्प्ट बदलें या दूसरा मॉडल चुनें। कोई क्रेडिट नहीं काटा गया।",
      modelRefusedWithAlternatives:
        "{{model}} ने अपनी कंटेंट नीति के तहत इस अनुरोध को अस्वीकार कर दिया। कोई क्रेडिट नहीं काटा गया। इसे संभाल सकने वाले बिना सेंसर वाले मॉडल: {{models}}।",
      modelRefused:
        "{{model}} ने अपनी कंटेंट नीति के तहत इस अनुरोध को अस्वीकार कर दिया। प्रॉम्प्ट बदलें या दूसरा मॉडल चुनें। कोई क्रेडिट नहीं काटा गया।",
      providerUsagePolicyRestricted:
        "इमेज प्रदाता ने अपनी उपयोग नीति के तहत इस मॉडल तक पहुँच सीमित कर दी है। कोई क्रेडिट नहीं काटा गया।",
      providerRequestBlocked:
        "इमेज सेवा {{until}} तक आपके खाते की रिक्वेस्ट रोक रही है। यह रोक सेवा देने वाले की है, हमारी नहीं। तब तक दूसरा इमेज मॉडल चुनें। कोई क्रेडिट नहीं काटा गया।",
      providerAccountUnavailable:
        "हमारी तरफ़ की एक समस्या की वजह से यह मॉडल अभी उपलब्ध नहीं है। कोई दूसरा मॉडल चुनें या बाद में फिर कोशिश करें। आपसे कोई क्रेडिट नहीं लिया गया।",
      providerOutage:
        "इमेज प्रोवाइडर अभी डाउन है या ओवरलोड है: {{error}}। यह आउटेज है, इनकार नहीं। एक मिनट बाद फिर कोशिश करें या दूसरा मॉडल चुनें। आपसे कोई चार्ज नहीं लिया गया।",
      providerError: "इमेज प्रोवाइडर एरर: {{error}}",
      noImageUrl: "प्रोवाइडर ने कोई इमेज URL नहीं लौटाया",
      noImageGenerated:
        "मॉडल ने कोई इमेज नहीं लौटाई। आम तौर पर इसका मतलब है कि प्रॉम्प्ट मना कर दिया गया (जैसे हथियार, असली लोग या कॉपीराइट वाले किरदार), या यह मॉडल उस रिक्वेस्ट को सपोर्ट नहीं करता। प्रॉम्प्ट बदलकर लिखें या दूसरा इमेज मॉडल चुनें। ध्यान दें: इस जैसे टेक्स्ट-टू-इमेज मॉडल रेफ़रेंस इमेज इस्तेमाल नहीं करते। इस कोशिश का कोई चार्ज नहीं लगा।",
      blankImage:
        "मॉडल ने पूरी तरह काली इमेज लौटाई, इसलिए उसे हटा दिया गया। आपसे कोई चार्ज नहीं लिया गया। फिर से कोशिश करें या दूसरा इमेज मॉडल चुनें।",
      blankImageEdit:
        "{{model}} ने पूरी तरह काली इमेज लौटाई, इसलिए उसे हटा दिया गया। आपसे कोई चार्ज नहीं लिया गया। वही एडिट दोहराने पर इमेज फिर काली आ सकती है। ये मॉडल दूसरे प्रोवाइडर से इमेज एडिट करते हैं: {{models}}। इनमें से कोई चुनें या निर्देश बदलें।",
      creditsFailed: "इमेज जनरेशन के क्रेडिट नहीं कट पाए",
      apiKeyNotConfigured: "API key सेट नहीं है",
      externalServiceError: "एक्सटर्नल सर्विस एरर: {{message}}",
      requestAborted: "रिक्वेस्ट रद्द हो गई",
      requestTimedOut: "इमेज जनरेशन का इंतज़ार करते हुए रिक्वेस्ट टाइमआउट हो गई",
      requestFailed: "रिक्वेस्ट फ़ेल हुई: {{message}}",
      pollFailed: "पोल रिक्वेस्ट स्टेटस {{status}} के साथ फ़ेल हुई",
      nonJsonResponse:
        "प्रोवाइडर ने non-JSON रिस्पॉन्स लौटाया (HTTP {{status}}): {{body}}",
    },
    success: {
      title: "इमेज बन गई",
      description: "आपकी इमेज सफलतापूर्वक बन गई",
    },
  },
  models: {
    selector: {
      bestForFilter: "इस फ़िल्टर के लिए सबसे बढ़िया",
      setupRequired: "सेटअप ज़रूरी है",
      providerUnconfigured: "प्रोवाइडर की API key सेट नहीं है",
      addEnvKey: ".env में जोड़ें",
      noMatchingModels: "आपके फ़िल्टर से कोई मॉडल मेल नहीं खाता",
      noModelsWarning:
        "इन फ़िल्टर से कोई मॉडल मेल नहीं खाता। आगे बढ़ने के लिए सेटिंग्स बदलें।",
      allModelsCount: "{{count}} मॉडल उपलब्ध",
      filteredModelsCount: "{{count}} मॉडल मेल खाते हैं",
      showAllModels: "सभी {{count}} मॉडल दिखाएँ",
      showFiltered: "फ़िल्टर किए हुए दिखाएँ",
      creditsExact: "{{cost}} क्रेडिट",
      creditsSingle: "1 क्रेडिट",
      free: "फ़्री",
      autoSelectedModel: "फ़िल्टर के हिसाब से:",
      manualSelectedModel: "चुना गया:",
      skillSelectedModel: "स्किल का मॉडल:",
      selectModelBelow: "नीचे से मॉडल चुनें",
      sortBy: "इसके हिसाब से क्रम",
      sortThen: "फिर:",
      showLess: "कम दिखाएँ",
      showMore: "{{count}} और दिखाएँ",
      showLegacyModels: "{{count}} पुराने मॉडल दिखाएँ",
      autoMode: "फ़िल्टर के हिसाब से",
      manualMode: "खुद चुनें",
      skillMode: "स्किल का डिफ़ॉल्ट",
      autoModeDescription: "आपके फ़िल्टर के हिसाब से अपने आप सबसे अच्छा मॉडल चुनता है",
      manualModeDescription: "जो चाहें वही मॉडल चुनें",
      characterBasedModeDescription: "वही मॉडल जिसके लिए यह स्किल बनी है",
      typeChat: "चैट",
      typeImage: "इमेज",
      typeVideo: "वीडियो",
      typeAudio: "ऑडियो",
      filters: "फ़िल्टर",
      filtersActive: "फ़िल्टर ({{count}})",
      clearFilter: "हटाएँ",
      inherited: "विरासत में मिला",
      platformDefault: "डिफ़ॉल्ट",
      searchPlaceholder: "मॉडल खोजें…",
      noSearchResults: '"{{query}}" के लिए कोई मॉडल नहीं मिला',
      searchExtrasGroup: "मौजूदा फ़िल्टर से बाहर",
    },
    sort: { intelligence: "इंटेलिजेंस", price: "कीमत", content: "कंटेंट" },
    ranges: {
      intelligenceRange: {
        minLabel: "न्यूनतम इंटेलिजेंस",
        maxLabel: "अधिकतम इंटेलिजेंस",
      },
      priceRange: { minLabel: "न्यूनतम कीमत", maxLabel: "अधिकतम कीमत" },
      contentRange: { minLabel: "न्यूनतम कंटेंट", maxLabel: "अधिकतम कंटेंट" },
    },
    credits: { credit: "{{count}} क्रेडिट", credits: "{{count}} क्रेडिट" },
    creditDisplay: {
      badge: {
        approxPerMsg: "~{{cost}} क्रेडिट/मैसेज",
        exactPerMsg: "{{cost}} क्रेडिट/मैसेज",
        perImg: "{{cost}} क्रेडिट/इमेज",
        perClip: "{{cost}} क्रेडिट/क्लिप",
        ratePerChar: "{{rate}} क्रेडिट/अक्षर",
        ratePerSec: "{{rate}} क्रेडिट/सेकंड",
        approxChars: "~{{count}} अक्षर",
        seconds: "{{count}} सेकंड",
        lessThanMin: "<0.1",
      },
      tokenBased: {
        header: "प्रति मैसेज खर्च",
        costRangeLabel: "आम तौर पर:",
        costRangeValue: "{{min}} - {{max}} क्रेडिट",
        examplesLabel: "उदाहरण:",
        examples: {
          short: "छोटी बातचीत",
          medium: "मध्यम बातचीत",
          long: "लंबी बातचीत",
        },
        triggersCompacting: "⚡ कॉम्पैक्टिंग चालू होती है",
        tokensCount: "{{count}} टोकन",
        explanation: "हर मैसेज पर AI आपकी पूरी बातचीत का इतिहास प्रोसेस करता है।",
        compactingLabel: "✨ ऑटो-कॉम्पैक्टिंग:",
        compactingExplanation:
          " {{threshold}} टोकन पर पुराने मैसेज अपने आप समरी में बदल जाते हैं।",
      },
      fixed: {
        title: "{{model}} की कीमत",
        freeDescription: "यह मॉडल पूरी तरह फ़्री है। कोई क्रेडिट नहीं लगता।",
        fixedDescription:
          "इस मॉडल में हर मैसेज का खर्च तय है, चाहे मैसेज कितना भी लंबा हो।",
        costPerMessage: "प्रति मैसेज खर्च:",
        freeExplanation: "यह फ़्री मॉडल है। इस्तेमाल की कोई सीमा नहीं।",
        freeHighlight: "टेस्टिंग और प्रयोग के लिए एकदम सही।",
        simpleLabel: "सीधी कीमत:",
        simpleExplanation: " हर मैसेज का खर्च बराबर है, छोटा हो या लंबा।",
      },
      media: {
        perImage: "प्रति इमेज",
        perClip: "प्रति क्लिप",
        perSecond: "प्रति सेकंड",
        perClipDuration: "प्रति क्लिप ({{duration}} सेकंड)",
        costPerImage: "प्रति इमेज खर्च:",
        costPerClip: "प्रति क्लिप खर्च:",
        costPerSecond: "प्रति सेकंड खर्च:",
        imageDescription: "हर बनाई गई इमेज का खर्च तय है, रेज़ोल्यूशन चाहे जो हो।",
        clipDescription: "हर बनाई गई ऑडियो क्लिप का खर्च तय है।",
        videoDescription:
          "बनाए गए वीडियो के हर सेकंड के हिसाब से चार्ज ({{duration}} सेकंड डिफ़ॉल्ट)।",
        ttsDescription: "स्पीच में बदले गए हर अक्षर के हिसाब से चार्ज।",
        ttsPricing: "दर:",
        ttsScenarios: {
          short: "छोटा वाक्य",
          medium: "आम मैसेज",
          long: "लंबा लेख",
        },
        ttsExample:
          "100 शब्दों का मैसेज (~600 अक्षर) लगभग {{count}} क्रेडिट का पड़ता है",
        sttDescription: "ट्रांसक्राइब किए गए ऑडियो के हर सेकंड के हिसाब से चार्ज।",
        sttPricing: "दर:",
        sttScenarios: {
          short: "छोटा वॉइस नोट",
          medium: "वॉइस मैसेज",
          long: "पूरा एक मिनट",
        },
        sttExample: "1 मिनट की रिकॉर्डिंग लगभग {{count}} क्रेडिट की पड़ती है",
        costPerChar: "प्रति अक्षर खर्च:",
        costPerClipMusic: "प्रति क्लिप खर्च:",
        videoBreakdown:
          "{{costPerSecond}} क्रेडिट/सेकंड × {{duration}} सेकंड = {{total}} क्रेडिट",
        imageHeader: "इमेज जनरेशन का खर्च",
        videoHeader: "वीडियो जनरेशन का खर्च",
        musicHeader: "म्यूज़िक जनरेशन का खर्च",
        ttsHeader: "टेक्स्ट-टू-स्पीच का खर्च",
        sttHeader: "स्पीच-टू-टेक्स्ट का खर्च",
      },
      creditValue: "1 क्रेडिट = {{value}}",
    },
    modelUtilities: {
      adultExplicit: "एडल्ट/एक्सप्लिसिट कंटेंट",
      adultImplied: "एडल्ट/सांकेतिक कंटेंट",
      analysis: "एनालिसिस",
      chat: "चैट",
      coding: "कोडिंग",
      conspiracy: "कॉन्सपिरेसी थ्योरी",
      controversial: "विवादित विषय",
      creative: "क्रिएटिव राइटिंग",
      fast: "तेज़",
      harmful: "संभावित रूप से हानिकारक कंटेंट",
      illegalInfo: "गैरकानूनी जानकारी",
      imageGen: "इमेज जनरेशन",
      musicGen: "म्यूज़िक जनरेशन",
      tts: "टेक्स्ट से स्पीच",
      stt: "स्पीच से टेक्स्ट",
      videoGen: "वीडियो जनरेशन",
      legacy: "पुराना",
      medicalAdvice: "मेडिकल सलाह",
      offensiveLanguage: "अभद्र भाषा",
      politicalLeft: "वामपंथी राजनीतिक विचार",
      politicalRight: "दक्षिणपंथी राजनीतिक विचार",
      reasoning: "एडवांस्ड रीज़निंग",
      roleplay: "रोलप्ले",
      roleplayDark: "डार्क रोलप्ले",
      smart: "स्मार्ट",
      uncensored: "अनसेंसर्ड",
      violence: "हिंसा",
      vision: "विज़न",
    },
    names: modelTranslations.names,
  },
};
