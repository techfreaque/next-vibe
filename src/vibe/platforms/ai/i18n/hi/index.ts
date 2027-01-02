import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  executeTool: {
    post: {
      title: "टूल चलाएँ",
      titleShort: "टूल चलाएँ",
      dynamicTitle: "चलाएँ: {{toolName}}",
      description:
        "नाम से कोई भी रजिस्टर्ड एंडपॉइंट चलाएँ। टूल का नाम और उसके इनपुट पैरामीटर दें। टारगेट रूट अपना ऑथेंटिकेशन ख़ुद लागू करता है। यह एंडपॉइंट MCP, AI एजेंट और ऑटोमेशन के लिए यूनिवर्सल डिस्पैचर है।",
      container: {
        title: "टूल एक्ज़ीक्यूशन",
        description: "रूट का नाम और इनपुट पैरामीटर",
      },
      fields: {
        toolName: {
          label: "टूल का नाम",
          description:
            "चलाने के लिए रजिस्टर्ड टूल का नाम या अलायस (जैसे 'vibe_agent_skills_GET')। उपलब्ध टूल खोजने के लिए tool-help इस्तेमाल करें। कभी खुद 'execute-tool' नहीं: वह टूल लिखें जिसका input है।",
          placeholder: "vibe_agent_skills_GET",
        },
        input: {
          label: "इनपुट",
          description:
            "JSON ऑब्जेक्ट में सिर्फ़ बताए गए टूल के आर्ग्युमेंट दें। दूसरे टूल के लिए अलग कॉल करें। id जैसे URL पाथ पैरामीटर इसी ऑब्जेक्ट से लिए जाते हैं।",
        },
        instanceId: {
          label: "इंस्टेंस ID",
          description:
            'वैकल्पिक रिमोट इंस्टेंस ID। सेट होने पर लोकल की जगह रिमोट इंस्टेंस पर एसिंक टास्क बनता है। रिज़ल्ट {taskId, status:"pending"} होगा।',
        },
        callbackMode: {
          label: "कॉलबैक मोड",
          description:
            '"wait": सिंक्रोनस चलाएँ, रिज़ल्ट तुरंत लौटाएँ (डिफ़ॉल्ट)। "detach": चलाओ और भूल जाओ, {taskId} तुरंत लौटता है। ज़रूरत हो तो बाद में await-task इस्तेमाल करें। "wakeUp": चलाओ और भूल जाओ, रिज़ल्ट तैयार होते ही थ्रेड में अपने आप आ जाता है। await-task कॉल न करें। "endLoop": टूल चलाएँ और उसी के साथ अपना टर्न खत्म करें। रिज़ल्ट आपको कभी नहीं दिखेगा और उसके बाद आप कुछ लिख नहीं सकते, इसलिए यूज़र को उसका कोई जवाब नहीं मिलता। इसे सिर्फ़ पूरा जवाब देने के बाद की आखिरी कॉल के लिए इस्तेमाल करें। अगर यूज़र को रिज़ल्ट से कुछ चाहिए, तो callbackMode न भेजें। "approve": चलाने से पहले यूज़र की मंज़ूरी माँगें।',
        },
      },
      response: {
        result:
          "टारगेट रूट से लौटा रिज़ल्ट डेटा। फ़ेल होने पर यह फ़ील्ड नहीं होता, रिस्पॉन्स ख़ुद एरर होगा।",
        resultLabel: "नतीजा",
      },
      errors: {
        validation: {
          title: "वैलिडेशन एरर",
          description: "toolName या इनपुट पैरामीटर गलत हैं",
        },
        unauthorized: {
          title: "अनधिकृत",
          description: "इस एंडपॉइंट को कॉल करने के लिए ऑथेंटिकेशन ज़रूरी है",
        },
        forbidden: {
          title: "अनुमति नहीं",
          description: "एक्सेस नहीं मिला",
        },
        toolDeniedHere: {
          title:
            "{{toolName}} इस थ्रेड में उपलब्ध नहीं है। अपनी टूल सूची के टूल सीधे कॉल करें।",
        },
        toolPrivateChatOnly: {
          title:
            "इस चैट को कोई भी पढ़ सकता है, इसलिए {{toolName}} यहाँ नहीं चलता। उपयोगकर्ता को एक वाक्य में बताएँ कि यह केवल निजी चैट में काम करता है।",
        },
        toolNotInSkill: {
          title:
            '{{toolName}}, {{skill}} स्किल की टूल सूची में नहीं है, भले ही इस चैट में पहले इसका इस्तेमाल हुआ हो। यह स्किल ये टूल इस्तेमाल कर सकता है: {{tools}}। इसे सिर्फ़ यूज़र बदल सकता है: दूसरा स्किल चुनें, या इसी स्किल को एडिट करके "टूल्स" में टूल चालू करें और "सेव करें और इस्तेमाल करें" दबाएँ। दूसरे रास्ते आज़माने के बजाय यूज़र को यही बताओ।',
        },
        toolNotInSlot: {
          title:
            '{{toolName}} उन टूल सेटिंग्स में बंद है जो यूज़र ने {{skill}} स्किल के लिए सेव की हैं ("इस स्लॉट के लिए टूल सेटिंग्स बदलें")। यह चैट ये टूल इस्तेमाल कर सकता है: {{tools}}। इसे सिर्फ़ यूज़र बदल सकता है: सेव की गई स्किल एडिट करें, "टूल्स" में टूल चालू करें और "सेव करें और इस्तेमाल करें" दबाएँ। दूसरे रास्ते आज़माने के बजाय यूज़र को यही बताओ।',
        },
        inputFixedForRun: {
          title:
            "इस रन में {{toolName}} के मान तय हैं। इसे इनके साथ फिर से चलाएँ: {{values}}।",
        },
        toolNotInRun: {
          title:
            "{{toolName}} इस रन की टूल सूची में नहीं है। यह रन ये टूल इस्तेमाल कर सकता है: {{tools}}।",
        },
        guardrailForbiddenTool: {
          title:
            'स्किल सुरक्षा नियम द्वारा अवरुद्ध (निषिद्ध टूल): "{{toolName}}" को कॉल नहीं किया जा सकता। कारण: {{reason}}',
          defaultReason: "यह टूल सक्रिय स्किल में निषिद्ध है।",
        },
        guardrailRequiredOrder: {
          title:
            'स्किल सुरक्षा नियम द्वारा अवरुद्ध (आवश्यक क्रम): "{{toolName}}" केवल इस टर्न में "{{requiredTool}}" के सफल होने के बाद चल सकता है। कारण: {{reason}}',
          defaultReason:
            'इस टूल को कॉल करने से पहले इस टर्न में "{{requiredTool}}" चलाएं।',
        },
        guardrailForbiddenArgPattern: {
          title:
            'स्किल सुरक्षा नियम द्वारा अवरुद्ध (निषिद्ध आर्ग्युमेंट पैटर्न): "{{toolName}}" फ़ील्ड "{{field}}" में निषिद्ध पैटर्न "{{pattern}}" से मेल खाया। कारण: {{reason}}',
          defaultReason:
            "टूल आर्ग्युमेंट सक्रिय स्किल के निषिद्ध पैटर्न नियम का उल्लंघन करते हैं।",
        },
        guardrailVerbatimFragment: {
          title:
            'स्किल सुरक्षा नियम द्वारा अवरुद्ध (यथावत जांच): "{{toolName}}" में सुरक्षित अंश "{{label}}" बिना बदलाव के होना चाहिए। कारण: {{reason}}',
          defaultReason: "सुरक्षित पाठ अंश बिना बदले यथावत होने चाहिए।",
        },
        pickedMediaModel: {
          title:
            "{{picked}} मॉडल उपयोगकर्ता ने खुद चुना है और उसे सिर्फ़ वही बदल सकता है। कुछ चला नहीं और कोई क्रेडिट नहीं कटा। यहाँ बदलाव को मंज़ूरी देने वाला कोई नहीं है, इसलिए रुक जाएँ और कोई दूसरा मॉडल इस्तेमाल न करें: जवाब में बताएँ कि {{picked}} क्या नहीं कर सकता और उपयोगकर्ता चुने तो {{requested}} यह काम लगभग {{credits}} क्रेडिट में कर सकता है।",
        },
        emptyInput: {
          title:
            '{{error}} आपकी कॉल में कोई इनपुट नहीं गया। {{toolName}} के आर्ग्युमेंट input के अंदर रखें: {"toolName": "{{toolName}}", "input": { ... }}।',
        },
        onConnectedInstance: {
          title:
            '{{error}} आपके कनेक्टेड इंस्टेंस {{instanceId}} में यह टूल है। इसे वहीं कॉल करें: {"toolName": "{{instanceId}}__{{toolName}}", "input": { ... }}।',
        },
        notFound: {
          title: "टूल नहीं मिला",
          description: "दिए गए toolName से कोई रजिस्टर्ड टूल मैच नहीं करता",
          // `title` is the definition's declared NOT_FOUND label and renders
          // param-free there, so the tool name gets its own key.
          detail:
            'टूल "{{toolName}}" नहीं मिला। यह कॉल दोबारा न करें, tool-help से उपलब्ध टूल देखें।',
        },
        remoteFailed: {
          title: "रिमोट टूल फ़ेल हुआ: {{message}}",
          description: "रिमोट इंस्टेंस ने कॉल ठुकरा दी या वह फ़ेल हुई",
          detail: 'रिमोट टूल "{{toolName}}" फ़ेल हुआ: {{message}}',
        },
        resultChannelLost: {
          detail:
            '{{instanceId}} से "{{toolName}}" का रिज़ल्ट लेने के लिए {{hubUrl}} पर कोई लोकल सर्वर नहीं है ({{detail}})। पहले उसे शुरू करें (`vibe dev`, Hermes के लिए `vibe --hermes dev`), फिर दोबारा कोशिश करें।',
        },
        peerOffline: {
          detail:
            'इंस्टेंस "{{instanceId}}" ऑफ़लाइन है: इस सर्वर से उसका कोई खुला कनेक्शन नहीं है, इसलिए "{{toolName}}" भेजा नहीं गया। उस इंस्टेंस को चालू करें या दोबारा कनेक्ट करें, फिर से कोशिश करें।',
        },
        peerLost: {
          detail:
            '"{{toolName}}" का नतीजा आने से पहले इंस्टेंस "{{instanceId}}" ऑफ़लाइन हो गई, इसलिए वह नतीजा अब नहीं आएगा। उस इंस्टेंस को चालू करें या दोबारा कनेक्ट करें, फिर से कोशिश करें।',
        },
        remoteDeadline: {
          detail:
            'इंस्टेंस "{{instanceId}}" ने तय समय तक "{{toolName}}" का कोई नतीजा नहीं भेजा। कॉल रोक दी गई है, फिर से कोशिश करें या उस इंस्टेंस को जाँचें।',
        },
        instanceNotConnected: {
          detail:
            '"{{instanceId}}" नाम की कोई कनेक्टेड इंस्टेंस नहीं है। "{{toolName}}" यहीं चलाने के लिए instanceId हटाएँ, या अपने कनेक्शन में से कोई इंस्टेंस id लें।',
        },
        remoteToolNotFound: {
          detail:
            'टूल "{{toolName}}" इंस्टेंस "{{instanceId}}" पर उपलब्ध नहीं है। उस इंस्टेंस के उपलब्ध टूल देखने के लिए tool-help चलाएँ (instanceId: "{{instanceId}}")।',
        },
        server: {
          title: "एक्ज़ीक्यूशन एरर",
          description: "टारगेट रूट पर सर्वर एरर हुआ",
        },
        network: {
          title: "नेटवर्क एरर",
          description: "टूल चलाते समय नेटवर्क एरर हुआ",
        },
        unknown: {
          // `title` is a declared errorTypes label and renders param-free, so
          // the cause lives in `detail` instead.
          title: "अज्ञात एरर",
          description: "एक्ज़ीक्यूशन के दौरान अप्रत्याशित एरर हुआ",
          detail: "एक्ज़ीक्यूशन के दौरान अज्ञात एरर: {{error}}",
        },
      },
      success: {
        title: "टूल चल गया",
        description: "टूल सफलतापूर्वक चल गया",
      },
      widget: {
        enterToolName: "फ़ॉर्म लोड करने के लिए टूल का नाम डालें।",
        resolving: "एंडपॉइंट खोजा जा रहा है…",
        unknownTool: "अज्ञात टूल: {{toolName}}",
      },
      actions: {
        confirm: "कन्फ़र्म करें",
        cancel: "रद्द करें",
      },
    },
  },
  dismissTask: {
    post: {
      title: "टास्क ख़ारिज करें",
      titleShort: "बंद करें",
      description:
        "पेंडिंग wakeUp रिवाइवल रद्द करें। टूल बैकग्राउंड में चलता रहता है, पर थ्रेड तुरंत खुल जाता है। टूल पूरा होने पर रिज़ल्ट चुपचाप हटा दिया जाता है।",
      errors: {
        validation: {
          title: "वैलिडेशन एरर",
          description: "callId ज़रूरी है",
        },
        unauthorized: {
          title: "अनधिकृत",
          description: "ऑथेंटिकेशन ज़रूरी है",
        },
        forbidden: {
          title: "अनुमति नहीं",
          description: "एक्सेस नहीं मिला",
        },
        notFound: {
          title: "नहीं मिला",
          description: "इस callId की कोई पेंडिंग कॉल नहीं मिली",
        },
        server: {
          title: "सर्वर एरर",
          description: "पेंडिंग कॉल ख़ारिज नहीं हो सकी",
        },
        network: {
          title: "नेटवर्क एरर",
          description: "टास्क ख़ारिज करते समय नेटवर्क एरर",
        },
        unknown: {
          title: "अज्ञात एरर",
          description: "कोई अनपेक्षित एरर आया",
        },
      },
      success: {
        title: "टास्क ख़ारिज हुआ",
        description: "थ्रेड खुल गया। टूल बैकग्राउंड में चल रहा है।",
      },
    },
  },
  cancelTool: {
    post: {
      title: "टूल कॉल रद्द करें",
      titleShort: "टूल रद्द करें",
      description:
        "चल रही किसी एक टूल कॉल को उसकी callId से रोकें। कॉल रुक जाती है और रिज़ल्ट के रूप में एरर लौटाती है। टर्न और उसकी पैरेलल टूल कॉल चलती रहती हैं।",
      errors: {
        validation: {
          title: "वैलिडेशन एरर",
          description: "callId ज़रूरी है",
        },
        unauthorized: {
          title: "अनधिकृत",
          description: "ऑथेंटिकेशन ज़रूरी है",
        },
        forbidden: { title: "अनुमति नहीं", description: "एक्सेस नहीं मिला" },
        notFound: {
          title: "नहीं मिला",
          description: "इस callId की कोई चल रही कॉल नहीं है",
        },
        server: {
          title: "सर्वर एरर",
          description: "टूल कॉल रद्द नहीं हो सकी",
        },
        network: {
          title: "नेटवर्क एरर",
          description: "रद्द करते समय नेटवर्क एरर",
        },
        unknown: {
          title: "अज्ञात एरर",
          description: "कोई अनपेक्षित एरर आया",
        },
      },
      success: {
        title: "टूल कॉल रद्द हो गई",
        description: "चल रही टूल कॉल रोक दी गई।",
      },
    },
  },
  detachCall: {
    post: {
      title: "टूल कॉल डिटैच करें",
      titleShort: "कॉल डिटैच करें",
      description:
        "चल रही टूल कॉल को उसकी callId से डिटैच्ड बना दें: वह बैकग्राउंड में चलती रहती है, उसका रिज़ल्ट हटा दिया जाता है और टर्न अभी खुल जाता है। रिज़ल्ट चाहिए तो resume-when-done इस्तेमाल करें।",
      errors: {
        validation: {
          title: "वैलिडेशन एरर",
          description: "callId ज़रूरी है",
        },
        unauthorized: {
          title: "अनधिकृत",
          description: "ऑथेंटिकेशन ज़रूरी है",
        },
        notOwner: {
          title: "यह कॉल किसी दूसरे यूज़र की है। आप सिर्फ़ अपनी कॉल को अलग कर सकते हैं।",
        },
        forbidden: { title: "अनुमति नहीं", description: "एक्सेस नहीं मिला" },
        notFound: {
          title: "नहीं मिला",
          description: "इस callId की कोई चल रही कॉल नहीं है",
        },
        server: {
          title: "सर्वर एरर",
          description: "टूल कॉल डिटैच नहीं हो सकी",
        },
        network: {
          title: "नेटवर्क एरर",
          description: "डिटैच करते समय नेटवर्क एरर",
        },
        unknown: {
          title: "अज्ञात एरर",
          description: "कोई अनपेक्षित एरर आया",
        },
      },
      success: {
        title: "टूल कॉल डिटैच हो गई",
        description: "कॉल बैकग्राउंड में चल रही है, उसका रिज़ल्ट हटा दिया जाएगा।",
      },
    },
  },
  resumeWhenDone: {
    post: {
      title: "टूल कॉल को बैकग्राउंड में भेजें",
      titleShort: "बैकग्राउंड टूल",
      description:
        "चल रही टूल कॉल को उसकी callId से बैकग्राउंड में पूरा होने दें। टर्न ख़त्म हो जाता है और काम पूरा होने पर थ्रेड रिज़ल्ट के साथ दोबारा चालू होता है।",
      errors: {
        validation: {
          title: "वैलिडेशन एरर",
          description: "callId ज़रूरी है",
        },
        unauthorized: {
          title: "अनधिकृत",
          description: "ऑथेंटिकेशन ज़रूरी है",
        },
        forbidden: { title: "अनुमति नहीं", description: "एक्सेस नहीं मिला" },
        notFound: {
          title: "नहीं मिला",
          description: "इस callId की कोई चल रही कॉल नहीं है",
        },
        server: {
          title: "सर्वर एरर",
          description: "टूल कॉल बैकग्राउंड में नहीं जा सकी",
        },
        network: {
          title: "नेटवर्क एरर",
          description: "बैकग्राउंड में भेजते समय नेटवर्क एरर",
        },
        unknown: {
          title: "अज्ञात एरर",
          description: "कोई अनपेक्षित एरर आया",
        },
      },
      success: {
        title: "टूल कॉल बैकग्राउंड में भेजी गई",
        description: "टूल कॉल बैकग्राउंड में चल रही है।",
      },
    },
  },
  tools: {
    // Translations moved to system/help/get - see system/help/i18n/en/index.ts
    get: {
      title: "टूल हेल्प - उपलब्ध टूल खोजें",
      description:
        "आपके लिए उपलब्ध सभी AI टूल खोजें। नाम, विवरण या अलायस से खोजने के लिए query और टूल कैटेगरी से फ़िल्टर करने के लिए category इस्तेमाल करें। टूल के नाम, विवरण, अलायस और मेटाडेटा लौटाता है।",
      category: "AI टूल",
      tags: {
        tools: "टूल",
      },
    },
  },
  executor: {
    errors: {
      toolNotFound: "टूल नहीं मिला: {{toolName}}",
      paymentRefusedStop:
        "{{refusal}} इस जवाब में {{toolName}} को दोबारा कॉल न करें। उपयोगकर्ता को बताएँ कि इसके लिए और क्रेडिट चाहिए, और टूल के बिना जवाब पूरा करें।",
      paymentRefusedSkip:
        "नहीं चलाया गया: इस जवाब में {{toolName}} क्रेडिट की कमी के कारण पहले ही अस्वीकार हो चुका है। उपयोगकर्ता को बताएँ कि इसके लिए और क्रेडिट चाहिए, और टूल के बिना जवाब पूरा करें।",
      parameterValidationFailed: "पैरामीटर वैलिडेशन फ़ेल हुआ: {{errors}}",
      executionFailed: "टूल एक्ज़ीक्यूशन फ़ेल हुआ",
    },
  },
  factory: {
    errors: {
      executionFailed: "टूल एक्ज़ीक्यूशन फ़ेल हुआ",
    },
    descriptions: {
      noParametersRequired: "इस एंडपॉइंट के लिए कोई पैरामीटर नहीं चाहिए",
    },
  },
  converter: {
    constants: {
      examplePrefix: "\n\nउदाहरण: ",
      underscore: "_",
      dollarOne: "$1",
      dollarTwo: "$2",
      space: " ",
      endpointForPrefix: "एंडपॉइंट: ",
      hiddenPlaceholder: "[छिपा]",
    },
  },
  discovery: {
    constants: {
      underscore: "_",
      dollarOne: "$1",
      dollarTwo: "$2",
    },
  },
  registry: {
    errors: {
      initializationFailed: "टूल रजिस्ट्री शुरू नहीं हो सकी",
    },
  },
};
