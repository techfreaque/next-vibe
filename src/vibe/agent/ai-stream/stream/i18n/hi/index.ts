// oxlint-disable boilerplate/i18n-pattern -- imports model translations shared across scoped files
import { translations as modelTranslations } from "../../../../models/i18n/hi";
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  "claude-code": "Claude Code",
  codex: "Codex",
  antigravity: "Antigravity",
  "open-code": "OpenCode",
  inferenceAccess: {
    idTitle: "प्रदाता के पास अपनी पहचान सत्यापित करें",
    capTitle: "प्रदाता की क्रेडिट सीमा पूरी हो गई है",
    idReason:
      "चोरी के कार्डों से क्रेडिट खरीदे गए हैं। आपका जुड़ा हुआ प्रदाता इस अनुरोध को चलाने से पहले आपकी पहचान सत्यापित करेगा।",
    capReason:
      "चोरी के कार्डों से होने वाली धोखाधड़ी रोकने के लिए जुड़े हुए प्रदाता ने क्रेडिट खर्च पर कुछ समय के लिए सीमा लगाई है। इस अनुरोध के लिए उस सीमा में पर्याप्त क्रेडिट नहीं बचे हैं।",
    remaining: "इस सीमा के भीतर बचे क्रेडिट: {{credits}}",
    unlocks: "सीमा {{date}} को हटेगी",
    text: "{{details}}\n{{action}}\n{{url}}",
  },
  guestTerms: {
    before: "मैसेज भेजकर आप",
    link: "इस्तेमाल की शर्तें",
    after: " स्वीकार करते हैं।",
  },
  category: "एजेंट",
  tags: {
    streaming: "स्ट्रीमिंग",
    chat: "चैट",
    ai: "AI",
  },
  run: {
    post: {
      title: "AI एजेंट चलाएँ",
      titleShort: "एजेंट चलाएँ",
      dynamicTitle: "AI रन{{suffix}}: {{prompt}}",
      description:
        "कोई टास्क स्पेशलिस्ट AI एजेंट को सौंपें और उसका जवाब पाएँ। AI स्किल/पर्सोना बनाने या एडिट करने के लिए हमेशा skill='skill-creator' को सौंपें, खुद कभी न करें। skill + prompt दें; बाकी सब एजेंट संभालता है। क्रेडिट मॉडल के हिसाब से लगते हैं।",
      container: {
        title: "AI एजेंट रन",
        description: "हेडलेस AI एक्ज़ीक्यूशन के लिए प्री-कॉल और प्रॉम्प्ट कॉन्फ़िगर करें",
      },
      fields: {
        provider: {
          label: "अपनी सदस्यता",
          description:
            "क्रेडिट की जगह उस सदस्यता पर चलता है जिसमें आप इस कंप्यूटर पर साइन इन हैं। तब मॉडल का नाम उसी सदस्यता का मॉडल होता है।",
        },
        cwd: {
          missing: "{{cwd}} फ़ोल्डर मौजूद नहीं है।",
          label: "प्रोजेक्ट फ़ोल्डर",
          description:
            "वह फ़ोल्डर जिसमें आपकी अपनी सदस्यता वाला एजेंट काम करता है। खाली: उसका अलग काम का फ़ोल्डर। नाम वाला एजेंट इसे याद रखता है।",
        },
        sandbox: {
          label: "वह क्या कर सकता है",
          description:
            "आपकी अपनी सदस्यता वाला एजेंट इस कंप्यूटर पर क्या कर सकता है। नाम वाला एजेंट इसे याद रखता है।",
          options: {
            readOnly: "केवल पढ़ना",
            workspaceWrite: "फ़ोल्डर की फ़ाइलें बदलना",
            fullAccess: "इस कंप्यूटर पर सब कुछ",
          },
        },
        effort: {
          label: "सोचने की मेहनत",
          description:
            "काम शुरू करने से पहले मॉडल कितना सोचता है। ज़्यादा सोचने में ज़्यादा समय लगता है और सदस्यता या क्रेडिट ज़्यादा खर्च होते हैं।",
          options: {
            low: "कम",
            medium: "मध्यम",
            high: "ज़्यादा",
            xhigh: "बहुत ज़्यादा",
            max: "अधिकतम",
            ultra: "अल्ट्रा",
          },
        },
        promptFile: {
          label: "फ़ाइल से काम",
          description: "इस कंप्यूटर की वह फ़ाइल जिसमें काम लिखा है, जैसे लंबा विवरण।",
          invalid: "काम लिखें या फ़ाइल बताएं, दोनों नहीं।",
        },
        interactiveMode: {
          opened:
            "{{cli}} टर्मिनल में खुला है। अगर कॉल के साथ कोई टास्क है, तो नतीजा अपने आप आएगा।",
          label: "टर्मिनल में खोलें",
          description:
            "एजेंट को इस कंप्यूटर की टर्मिनल विंडो में खोलता है, जहां आप खुद उससे बात करते हैं।",
        },
        sessionName: "सत्र का नाम",
        freshSession: "नया सत्र शुरू करें",
        taskTitle: "कार्य का शीर्षक",
        favoriteId: {
          label: "पसंदीदा ID",
          description:
            "सेव किए गए पसंदीदा का slug (जैसे 'thea-cheap')। यह स्किल, मॉडल और टूल एक साथ लोड करता है और skill फ़ील्ड से पहले माना जाता है। स्किल का slug skill फ़ील्ड में लिखें।",
          placeholder: "thea-cheap",
        },
        model: {
          auto: "बचे हुए कोटे के अनुसार चुनें",
          label: "मॉडल (सिर्फ़ CLI)",
          description:
            "LLM को सीधे बदलें। सिर्फ़ CLI पर, बाकी प्लेटफ़ॉर्म favoriteId या skill इस्तेमाल करते हैं। तेज़: claude-haiku-4.5, gemini-2.5-flash। संतुलित: claude-sonnet-4.6, gpt-5। ताकतवर: claude-opus-4.7। फ़्री: qwen3_235b-free।",
        },
        skill: {
          label: "स्किल",
          description:
            "स्किल slug (जैसे 'thea', 'thea__uncensored')। पसंदीदा slug नहीं, उसके लिए favoriteId इस्तेमाल करें। AI पर्सोना और सिस्टम प्रॉम्प्ट तय करता है। स्किल बनाने/एडिट करने के लिए 'skill-creator' इस्तेमाल करें।",
          placeholder: "default",
        },
        prompt: {
          label: "प्रॉम्प्ट",
          description:
            "AI के लिए मुख्य निर्देश या सवाल। सटीक रहें: preCalls के नतीजे दिए हों तो AI उन्हें कॉन्टेक्स्ट की तरह इस्तेमाल करेगा। ज़रूरी फ़ाइलों के लिंक इसी टेक्स्ट में डालें।",
          placeholder: "अपना प्रॉम्प्ट लिखें...",
        },
        instructions: {
          label: "अतिरिक्त सिस्टम निर्देश",
          description:
            "सिस्टम प्रॉम्प्ट में जुड़ने वाले वैकल्पिक अतिरिक्त निर्देश। फ़ॉर्मेट, लहजा या आउटपुट की लंबाई तय करने के लिए (जैसे 'Be concise. JSON only.')।",
          placeholder: "संक्षिप्त रहें। अधिकतम एक पैराग्राफ़।",
        },
        preCalls: {
          label: "प्री-कॉल",
          description:
            "प्रॉम्प्ट से पहले चलने वाले टूल कॉल। नतीजे कॉन्टेक्स्ट के तौर पर जुड़ते हैं। उपलब्ध टूल और उनके आर्ग्युमेंट खोजने के लिए tool-help इस्तेमाल करें।",
          routeId: {
            label: "टूल ID",
            description:
              "बुलाने वाले टूल का alias या पूरा नाम (जैसे 'web-search', 'agent_skills_GET')। टूल खोजने के लिए tool-help इस्तेमाल करें।",
            placeholder: "web-search",
          },
          args: {
            label: "आर्ग्युमेंट",
            description:
              'टूल के लिए सीधे key-value आर्ग्युमेंट: urlPathParams और body फ़ील्ड को एक ऑब्जेक्ट में मिलाएँ (जैसे {"query": "latest news", "maxResults": 5})।',
          },
        },
        availableTools: {
          label: "चलाने की अनुमति",
          description:
            "इस रन में चलाने के लिए अनुमत टूल। [] = सिर्फ़ टेक्स्ट: कोई टूल नहीं, मॉडल बस लिखता है (ड्राफ़्ट के लिए)। सूची = केवल इन टूल (और पिन किए गए टूल) तक निष्पादन सीमित करें। स्किल या पसंदीदा के टूल इस्तेमाल करने के लिए छोड़ दें या null दें।",
          toolId: {
            label: "टूल ID",
            description:
              "टूल का alias या पूरा नाम (जैसे 'execute-tool', 'tool-help', 'web-search')",
          },
          requiresConfirmation: {
            label: "पुष्टि ज़रूरी",
            description: "इस टूल को चलाने से पहले यूज़र की पुष्टि के लिए रुकें",
          },
        },
        pinnedTools: {
          label: "कॉन्टेक्स्ट में (मॉडल इन्हें देखता है)",
          description:
            "मॉडल कॉन्टेक्स्ट में हमेशा लोड होने वाले टूल। सूची = ठीक यही टूल कॉन्टेक्स्ट में लोड करें (हमेशा चलाने योग्य)। स्किल या पसंदीदा के डिफ़ॉल्ट (या सीमित होने पर दिए गए availableTools) इस्तेमाल करने के लिए छोड़ दें या null दें।",
          toolId: {
            label: "टूल ID",
            description: "कॉन्टेक्स्ट में लोड करने वाले टूल का alias या पूरा नाम",
          },
          requiresConfirmation: {
            label: "पुष्टि ज़रूरी",
            description: "क्या इस टूल को चलाने से पहले यूज़र की पुष्टि चाहिए",
          },
        },
        maxTurns: {
          label: "अधिकतम टर्न",
          description:
            "इस रन के लिए मॉडल के अधिकतम स्टेप। चैट सेटिंग्स की सीमा इस्तेमाल करने के लिए खाली छोड़ें।",
        },
        appendThreadId: {
          label: "थ्रेड ID (जारी रखें)",
          description:
            "जारी रखने वाले मौजूदा थ्रेड का UUID। नया मैसेज उसी बातचीत में जुड़ता है। नया थ्रेड शुरू करने के लिए छोड़ दें।",
          placeholder: "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
        },
        rootFolderId: {
          label: "स्टोरेज फ़ोल्डर",
          description:
            "थ्रेड कहाँ स्टोर हो। वैल्यू: cron (Background, डिफ़ॉल्ट) में सभी ऑटोमेटेड रन रहते हैं (Dreamer, Autopilot, शेड्यूल्ड टास्क)। private आपका फ़ोल्डर है, shared टीम का, public सार्वजनिक फ़ोल्डर, और incognito कुछ स्टोर नहीं करता।",
          options: {
            background: "बैकग्राउंड",
            private: "प्राइवेट",
            shared: "शेयर्ड",
            public: "पब्लिक",
            incognito: "इनकॉग्निटो (कोई स्टोरेज नहीं)",
          },
        },
        subFolderId: {
          label: "सब-फ़ोल्डर ID",
          description:
            "रूट फ़ोल्डर के अंदर के सब-फ़ोल्डर का वैकल्पिक UUID। सिर्फ़ हाथ से व्यवस्थित करने के लिए: ai-run को प्रोग्राम से या AI टूल से बुलाते समय इसे न दें। सभी ऑटोमेटेड/एजेंट संदर्भों में खाली छोड़ें।",
          placeholder: "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
        },
        excludeMemories: {
          label: "मेमोरी बाहर रखें",
          description:
            "सेव की गई मेमोरी को कॉन्टेक्स्ट में न जोड़ें। पब्लिक बॉट या अलग-थलग टास्क के लिए इस्तेमाल करें। डिफ़ॉल्ट: false।",
        },
      },
      response: {
        endedEarly: "पहले ही रुक गया",
        text: "AI का जवाब (think-टैग हटाकर)। मॉडल ने कुछ न लिखा हो तो Null।",
        promptTokens: "खर्च हुए प्रॉम्प्ट टोकन (इनपुट लागत)",
        memoryRun: "मेमोरी रन",
        completionTokens: "बने कंप्लीशन टोकन (आउटपुट लागत)",
        creditCost: "इस रन के लिए लगे क्रेडिट। इनकॉग्निटो रन के लिए Null।",
        threadId:
          "वह थ्रेड UUID जिसमें रन स्टोर हुआ। rootFolderId 'incognito' था तो Null। बातचीत को appendThreadId से जारी रखने के लिए इसे इस्तेमाल करें।",
        lastAiMessageId:
          "आख़िरी असिस्टेंट मैसेज का UUID। ब्रांचिंग या जवाब का हवाला देने के काम आता है।",
        threadTitle: "इस थ्रेड का अपने आप बना शीर्षक",
        threadCreatedAt: "थ्रेड बनने का टाइमस्टैम्प (ISO 8601)",
        preCallResults: {
          title: "प्री-कॉल के नतीजे",
          routeId: "जो टूल बुलाया गया",
          succeeded: "कॉल सफल रहा या नहीं",
          errorMessage: "कॉल फ़ेल होने पर एरर मैसेज",
        },
      },
      errors: {
        validation: {
          title: "वैलिडेशन एरर",
          description: "पैरामीटर गलत दिए गए",
        },
        unauthorized: {
          title: "अनधिकृत",
          description: "ऑथेंटिकेशन ज़रूरी है",
        },
        forbidden: {
          title: "प्रतिबंधित",
          description: "एक्सेस अस्वीकृत",
        },
        notFound: {
          title: "नहीं मिला",
          description: "रूट या रिसोर्स नहीं मिला",
        },
        internal: {
          title: "सर्वर एरर",
          description: "AI रन के दौरान आंतरिक सर्वर एरर",
        },
        network: {
          title: "नेटवर्क एरर",
          description: "AI रन के दौरान नेटवर्क एरर",
        },
        unknown: {
          title: "अज्ञात एरर",
          description: "कोई अनपेक्षित एरर हुई",
        },
        unsaved: {
          title: "बिना सेव किए बदलाव",
          description: "बिना सेव बदलावों में टकराव",
        },
        conflict: {
          title: "टकराव",
          description: "डेटा में टकराव हुआ",
        },
      },
      skillNotFound:
        "'{{skill}}' नाम का कोई स्किल नहीं है। ये इस्तेमाल कर सकते हैं: {{skills}}। पूरी सूची {{skillsTool}} टूल दिखाता है। सेव किया हुआ पसंदीदा favoriteId में दें, skill में नहीं।",
      success: {
        title: "AI रन पूरा हुआ",
        description: "AI एजेंट सफलतापूर्वक पूरा हुआ",
      },
      backButton: {
        label: "वापस",
      },
    },
  },
  route: {
    errors: {
      invalidJson: "रिक्वेस्ट बॉडी में JSON गलत है",
      invalidRequestData: "रिक्वेस्ट डेटा गलत है ({{issue}})",
      nativeAgentLocalOnly:
        "{{model}} सिर्फ़ इसी मशीन पर, सामान्य चैट में चलता है। इन्कॉग्निटो या रिमोट कनेक्शन से यह उपलब्ध नहीं है।",
      modelAdminOnly: "{{model}} आपके अकाउंट पर उपलब्ध नहीं है। कोई दूसरा मॉडल चुनें।",
      unknownLinkedModel:
        "“{{model}}” नाम का मॉडल नहीं मिला, इसलिए आगे बढ़ने के लिए दूसरा मॉडल चुनें।",
      modelUnavailableHere:
        "{{model}} अभी उपलब्ध नहीं है। आगे बढ़ने के लिए कोई दूसरा मॉडल चुनें।",
      threadPostForbidden:
        "इस थ्रेड में पोस्ट करने का अधिकार नहीं है। जारी रखने के लिए नई चैट शुरू करें।",
      fileTypeNotAllowed: "फ़ाइल का प्रकार अनुमत नहीं: {{fileType}}",
      storedAttachmentUnavailable:
        "अटैच की गई एक फ़ाइल अब उपलब्ध नहीं है। उसे फिर से अटैच करें और भेजें।",
      fileNotSaved:
        "आपकी फ़ाइल सहेजी नहीं जा सकी, इसलिए कुछ भी नहीं भेजा गया। आपका टेक्स्ट अब भी मैसेज बॉक्स में है।",
      messageNotSaved:
        "आपका मैसेज सहेजा नहीं जा सका, इसलिए कुछ भी नहीं भेजा गया। आपका टेक्स्ट अब भी मैसेज बॉक्स में है। दोबारा कोशिश करें।",
      streamCreationFailed: "AI सर्विस से कनेक्ट नहीं हो सका। दोबारा कोशिश करें।",
      creditValidationFailed: "क्रेडिट बैलेंस जाँचा नहीं जा सका",
      noIdentifier: "कोई यूज़र या लीड पहचान नहीं दी गई",
      insufficientCredits:
        "क्रेडिट कम हैं: इस रिक्वेस्ट की लागत {{cost}} है, आपका बैलेंस {{balance}} है। टॉप अप करें या सस्ता मॉडल चुनें।",
      authenticationRequired:
        "स्थायी फ़ोल्डर इस्तेमाल करने के लिए लॉग इन करें। गुमनाम चैट के लिए इनकॉग्निटो मोड इस्तेमाल करें।",
    },
  },
  words: "सिर्फ़ कही गई बातें",
  everything: "सब कुछ सुनें",
  post: {
    storedAttachments: {
      label: "सेव की गई वीडियो और ऑडियो फ़ाइलें",
      description: "इस चैट में पहले से अपलोड की गई बड़ी फ़ाइलों के लिंक।",
    },
    attachmentAudioModes: {
      label: "हर ऑडियो में क्या सुनना है",
      description:
        "फ़ाइलें जिस क्रम में जोड़ी हैं, उसी क्रम में चुनें। खाली छोड़ने पर सब कुछ सुना जाएगा।",
    },
    title: "AI स्ट्रीम चैट",
    titleShort: "AI चैट",
    description:
      "किसी भी चैट मॉडल (Claude, GPT, Gemini, Llama और बाकी) से AI चैट जवाब स्ट्रीम करें। टेक्स्ट, वॉइस, फ़ाइल अटैचमेंट और एजेंटिक टूल इस्तेमाल सपोर्ट करता है।",
    form: {
      title: "AI चैट कॉन्फ़िगरेशन",
      description: "AI चैट के पैरामीटर और मैसेज कॉन्फ़िगर करें",
    },
    operation: {
      label: "कार्रवाई",
      description: "मैसेज की कार्रवाई का प्रकार",
      options: {
        send: "मैसेज भेजें",
        retry: "मैसेज दोबारा भेजें",
        edit: "मैसेज एडिट करें",
        answerAsAi: "AI की तरह जवाब दें",
      },
    },
    rootFolderId: {
      label: "रूट फ़ोल्डर",
      description: "मैसेज का रूट फ़ोल्डर संदर्भ",
    },
    subFolderId: {
      label: "सब-फ़ोल्डर",
      description: "रूट फ़ोल्डर के अंदर वैकल्पिक सब-फ़ोल्डर",
    },
    threadId: {
      label: "थ्रेड ID",
      description:
        "जिस थ्रेड में यह मैसेज भेजना है उसका UUID। मान्य UUID होना ज़रूरी है: न हो तो पहले थ्रेड बनाएँ।",
    },
    userMessageId: {
      label: "यूज़र मैसेज ID",
      description: "क्लाइंट का बनाया यूज़र मैसेज ID",
    },
    parentMessageId: {
      label: "पैरेंट मैसेज ID",
      description: "ब्रांचिंग/थ्रेडिंग के लिए पैरेंट मैसेज ID",
    },
    replacesMessageIds: {
      label: "बदले गए मैसेज",
      description:
        "जो मैसेज पहुँचे नहीं और जिनकी जगह यह मैसेज है। देर से पहुँचने पर उनका जवाब नहीं दिया जाता",
    },
    leafMessageId: {
      label: "लीफ़ मैसेज ID",
      description:
        "मौजूदा ब्रांच का लीफ़ मैसेज ID: URL पर निर्भर हुए बिना सक्रिय ब्रांच को ट्रैक करता है",
    },
    incognitoThreadTitle: {
      label: "इनकॉग्निटो थ्रेड का शीर्षक",
      description:
        "इनकॉग्निटो थ्रेड का मौजूदा शीर्षक: क्लाइंट भेजता है क्योंकि इनकॉग्निटो थ्रेड की सर्वर पर कोई पंक्ति नहीं होती",
    },
    incognitoThreadDescription: {
      label: "इनकॉग्निटो थ्रेड का विवरण",
      description: "इनकॉग्निटो थ्रेड का मौजूदा विवरण",
    },
    messageHistory: {
      label: "मैसेज हिस्ट्री",
      description: "इनकॉग्निटो मोड के लिए वैकल्पिक मैसेज हिस्ट्री",
    },
    content: {
      label: "मैसेज कंटेंट",
      description: "भेजे जाने वाले मैसेज का कंटेंट",
      placeholder: "अपना मैसेज लिखें...",
    },
    role: {
      label: "भूमिका",
      description: "मैसेज भेजने वाले की भूमिका",
    },
    model: {
      label: "मॉडल",
      description: "जनरेशन के लिए AI मॉडल",
    },
    skill: {
      label: "स्किल",
      description:
        'स्किल सूची से स्किल id या slug (वैकल्पिक रूप से slug__variant)। कोई नहीं के लिए छोड़ें या "default" दें। अज्ञात id डिफ़ॉल्ट पर लौट जाते हैं।',
    },
    systemPrompt: {
      label: "सिस्टम प्रॉम्प्ट",
      description: "वैकल्पिक सिस्टम निर्देश",
      placeholder: "सिस्टम प्रॉम्प्ट लिखें...",
    },
    timezone: {
      label: "टाइमज़ोन",
      description: "कैश-स्थिर टाइमस्टैम्प के लिए यूज़र का टाइमज़ोन",
    },
    imageSize: {
      label: "इमेज साइज़",
      description: "बनी इमेज का साइज़ (जैसे स्क्वेयर, लैंडस्केप, पोर्ट्रेट)",
    },
    imageQuality: {
      label: "इमेज क्वालिटी",
      description: "बनी इमेज की क्वालिटी सेटिंग (standard या hd)",
    },
    musicDuration: {
      label: "म्यूज़िक की अवधि",
      description: "बनी ऑडियो क्लिप की अवधि",
    },
    favoriteConfig: {
      label: "पसंदीदा कॉन्फ़िग",
      description:
        "सक्रिय पसंदीदा का पूरा कॉन्फ़िगरेशन: मॉडल चयन, टूल कॉन्फ़िग, कॉन्टेक्स्ट सेटिंग्स। null = कोई पसंदीदा सक्रिय नहीं, स्किल/सिस्टम डिफ़ॉल्ट इस्तेमाल करें।",
    },
    toolConfirmation: {
      label: "टूल पुष्टि",
      description: "यूज़र की ओर से टूल पुष्टि का जवाब",
      errors: {
        messageNotFound: "टूल मैसेज नहीं मिला",
        toolCallMissing: "ToolCall मेटाडेटा नहीं है",
      },
    },
    resumeToken: {
      label: "रिज्यूम टोकन",
      description: "रुकी हुई स्ट्रीम दोबारा शुरू करने का टोकन",
    },
    voiceMode: {
      language: "आवाज़ की भाषा",
      label: "वॉइस मोड",
      description: "वॉइस आधारित बातचीत का कॉन्फ़िगरेशन",
      enabled: {
        label: "वॉइस मोड चालू करें",
        description: "टेक्स्ट-टू-स्पीच के साथ वॉइस आधारित बातचीत चालू करें",
      },
    },
    audioInput: {
      language: "रिकॉर्डिंग की भाषा",
      title: "ऑडियो इनपुट",
      description: "वॉइस-टू-वॉइस मोड के लिए ऑडियो फ़ाइल अपलोड करें",
      file: {
        label: "ऑडियो फ़ाइल",
        description: "ट्रांसक्राइब और प्रोसेस होने वाली ऑडियो फ़ाइल",
      },
    },
    attachments: {
      label: "फ़ाइल अटैचमेंट",
      description: "मैसेज से जुड़ी फ़ाइलें (इमेज, दस्तावेज़ आदि)",
    },
    executionContext: {
      label: "एक्ज़ीक्यूशन कॉन्टेक्स्ट",
      description:
        "यह स्ट्रीम कैसे चलती है: लोकल, रिमोट रिले या इन्फ़रेंस-प्रोवाइडर। सामान्य चैट रिक्वेस्ट लोकल (डिफ़ॉल्ट) इस्तेमाल करती हैं।",
    },
    response: {
      title: "स्ट्रीम रिस्पॉन्स",
      description: "AI का बनाया स्ट्रीमिंग जवाब",
      success: "स्ट्रीम सफलतापूर्वक पूरी हुई",
      messageId: "मैसेज ID",
      threadId: "थ्रेड ID",
      totalTokens: "कुल इस्तेमाल हुए टोकन",
      finishReason: "पूरा होने का कारण",
      lastAiMessageContent: "आख़िरी AI मैसेज का कंटेंट",
      lastGeneratedMediaUrl: "बने मीडिया का URL",
      totalCreditsDeducted: "काटे गए क्रेडिट",
    },
    errors: {
      unauthorized: {
        title: "अनधिकृत",
        description: "AI स्ट्रीमिंग के लिए ऑथेंटिकेशन ज़रूरी है",
      },
      validation: {
        title: "वैलिडेशन एरर",
        description: "रिक्वेस्ट पैरामीटर गलत दिए गए",
      },
      server: {
        title: "सर्वर एरर",
        description: "आंतरिक सर्वर एरर हुई",
      },
      unknown: {
        title: "अज्ञात एरर",
        description: "कोई अज्ञात एरर हुई",
      },
      network: {
        title: "नेटवर्क एरर",
        description: "स्ट्रीमिंग के दौरान नेटवर्क एरर हुई",
      },
      connectionGone: {
        title: "कनेक्शन टूट गया",
        description:
          "आपका मैसेज नहीं पहुँचा: सर्वर से कनेक्शन टूट गया है। अपना इंटरनेट देखें और इसे फिर से भेजें।",
      },
      serviceUnavailable: {
        title: "रिमोट इंस्टेंस उपलब्ध नहीं",
        description: "जिस जुड़े हुए इंस्टेंस पर यह थ्रेड निर्भर है वह नहीं मिल सका",
      },
      forbidden: {
        title: "प्रतिबंधित",
        description: "AI स्ट्रीमिंग का एक्सेस प्रतिबंधित है",
      },
      notFound: {
        title: "नहीं मिला",
        description: "AI स्ट्रीमिंग एंडपॉइंट नहीं मिला",
      },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "कुछ बदलाव हैं जिन्हें पहले सेव करना होगा",
      },
      conflict: {
        title: "टकराव",
        description: "स्ट्रीमिंग के दौरान डेटा में टकराव हुआ",
      },
    },
    success: {
      title: "सफल",
      description: "AI स्ट्रीम सफलतापूर्वक बनी",
    },
  },
  enums: {
    role: {
      user: "यूज़र",
      assistant: "असिस्टेंट",
    },
  },
  debugView: {
    systemPromptTitle: "सिस्टम प्रॉम्प्ट",
    copied: "कॉपी हुआ!",
  },
  errorTypes: {
    streamError: "स्ट्रीम एरर",
  },
  error: {
    title: "स्ट्रीम एरर",
  },
  info: {
    waitsForApproval:
      "यह काम किसी इंसान का इंतज़ार कर रहा है। यह ऐसा टूल इस्तेमाल करना चाहता है जो पहले पूछता है। इसकी चैट में अनुमति दें या मना करें, फिर यह आगे बढ़ेगा।",
    turnEndedAfterTools:
      "मॉडल ने टूल चलाने के बाद यह चरण समाप्त कर दिया। सहेजे गए नतीजों के साथ नया चरण शुरू करने के लिए आगे बढ़ें।",
    streamInterrupted: "जनरेशन रोक दिया गया। अधूरा जवाब सेव कर लिया गया है।",
    billingFailed:
      "रुका: इस जवाब के लिए हम क्रेडिट नहीं काट सके। कुछ खोया नहीं, थोड़ी देर में अपना मैसेज फिर भेजें।",
    budgetExceeded:
      "रुका: इस बैकग्राउंड टास्क ने अपनी क्रेडिट सीमा छू ली। जारी रखने के लिए Task Budget Caps में सीमा बढ़ाएँ।",
    taskWatchdog:
      "रुका: टास्क वॉचडॉग ने इस रन को खत्म किया क्योंकि उसने समय, टर्न या टूल-कॉल की सीमा पार कर ली।",
    turnOutputLimit:
      "जवाब अपनी अधिकतम लंबाई तक पहुँच गया। बाकी जवाब पाने के लिए जारी रखें।",
    turnStepLimit: "AI {{steps}} स्टेप के बाद रुक गया। यहीं से जारी रखें।",
    runStepLimit:
      "AI {{steps}} स्टेप के बाद रुक गया, इस रन की सीमा इतनी ही थी। यहीं से जारी रखें या ज़्यादा सीमा के साथ इसे फिर से शुरू करें।",
    raiseTurnStepLimit: "चैट सेटिंग्स में स्टेप सीमा बढ़ाएँ",
    turnCreditLimit:
      "AI रुक गया: इस जवाब पर {{used}} क्रेडिट खर्च हो चुके हैं (सीमा: {{limit}})। यहीं से जारी रखें।",
    raiseTurnCreditLimit: "चैट सेटिंग्स में क्रेडिट सीमा बदलें",
    truncatedToolCall:
      "AI रुक गया: “{{tool}}” का कॉल लगातार दो बार मॉडल की आउटपुट सीमा पर कट गया, इसलिए कुछ भी सेव नहीं हुआ। जारी रखें, तो वह इसे छोटे हिस्सों में लिखेगा।",
    unavailableNextStep:
      "AI अगले चरण से पहले रुक गया: क्रेडिट जाँच पूरी नहीं हुई। कुछ भी खोया नहीं है। यहीं से जारी रखें।",
  },
  errors: {
    turnCreditLimitBeforeStart:
      "इस जवाब की तय सीमा में {{remaining}} क्रेडिट बचे हैं। अगले अनुरोध में करीब {{cost}} क्रेडिट लगेंगे। उसे शुरू करने के लिए सेटिंग में सीमा बदलें।",
    toolExecutionError: "कोई टूल ठीक से नहीं चल सका। दोबारा कोशिश करें।",
    toolExecutionErrorDetail: "टूल एरर: {{error}}",
    toolExecutionFailed: "टूल चलाना फ़ेल हुआ। दोबारा कोशिश करें।",
    toolDisabledByUser:
      "यह टूल यूज़र ने बंद कर दिया है। इसे दोबारा बुलाने की कोशिश न करें।",
    userDeclinedTool: "टूल का चलना रद्द हुआ।",
    userRefusedTool:
      "मना किया गया। कुछ भी चलाया या बदला नहीं गया। साफ़ तौर पर कहे बिना दोबारा कोशिश न करें।",
    streamError: "AI का जवाब पूरा नहीं हो सका। दोबारा कोशिश करें।",
    agentStopped: "एजेंट काम पूरा होने से पहले रुक गया: {{cause}}",
    answerNotSaved:
      "डेटाबेस की गड़बड़ी के कारण पूरा जवाब सेव नहीं हो सका ({{cause}})। दोबारा कोशिश करें।",
    pendingToolCall:
      "कोई टूल अभी बैकग्राउंड में चल रहा है। आगे बढ़ने से पहले उसके पूरा होने का इंतज़ार करें।",
    streamProcessingError: "AI का जवाब प्रोसेस नहीं हो सका। दोबारा कोशिश करें।",
    timeout: "AI ने जवाब देना बंद कर दिया। दोबारा कोशिश करें।",
    providerFirstTokenTimeout:
      "{{model}} अभी जवाब देने में बहुत समय ले रहा है। दोबारा कोशिश करें या दूसरा मॉडल चुनें।",
    providerStallTimeout:
      "{{model}} ने जवाब देना बंद कर दिया। दोबारा कोशिश करें या दूसरा मॉडल चुनें।",
    providerStallTimeoutPartial:
      "{{model}} जवाब के बीच में रुक गया। अब तक का जवाब सेव है: उसे जारी रखें, दोबारा कोशिश करें या दूसरा मॉडल चुनें।",
    antigravityToolPermissionDenied:
      "एक टूल को अनुमति नहीं मिली, इसलिए Antigravity ने काम रोक दिया।",
    noResponse: "AI ने कोई जवाब नहीं बनाया। दोबारा कोशिश करें।",
    creditBudgetReached:
      "क्रेडिट खत्म। आपका बैलेंस जहाँ खत्म हुआ वहीं जवाब रुक गया। जारी रखने के लिए टॉप अप करें।",
    emptyAnswer:
      "मॉडल ने बिना जवाब लिखे खत्म कर दिया। आपने सिर्फ़ वही दिया जो प्रोवाइडर ने लिया, प्लेटफ़ॉर्म की कोई फ़ीस नहीं। दोबारा कोशिश करें या दूसरा मॉडल चुनें।",
    contentFiltered:
      "इस जवाब को प्रोवाइडर के कंटेंट फ़िल्टर ने रोक दिया। कोई दूसरा मॉडल आज़माएँ।",
    contentFilteredByHost:
      "{{model}} चलाने वाले प्रदाता {{host}} ने अपनी सामग्री नीति के तहत इस अनुरोध को अस्वीकार कर दिया।",
    contentFilteredByHostFree:
      "{{model}} चलाने वाले प्रदाता {{host}} ने अपनी सामग्री नीति के तहत इस अनुरोध को अस्वीकार कर दिया। इस अनुरोध के लिए आपके कोई क्रेडिट नहीं कटे।",
    contextTooLong:
      "इस मॉडल की कॉन्टेक्स्ट विंडो के लिए बहुत लंबा। मैसेज छोटा करें, नई चैट शुरू करें, या बड़ी कॉन्टेक्स्ट विंडो वाला मॉडल चुनें।",
    providerRequestTextFirewall: "प्रदाता के फ़ायरवॉल ने अनुरोध का टेक्स्ट रोक दिया।",
    providerRequestTooLarge:
      "यह अनुरोध इस प्रदाता के लिए बहुत बड़ा है। बातचीत छोटी करें, बड़ी अटैचमेंट हटाएँ या मॉडल बदलें।",
    providerInvalidImage:
      "यह मॉडल चैट की एक इमेज नहीं पढ़ सका। उसे JPEG या PNG में फिर अपलोड करें या नई चैट शुरू करें।",
    imageTooLarge:
      "यह इमेज मॉडल की साइज़ सीमा से बड़ी है। छोटी इमेज भेजें और दोबारा कोशिश करें।",
    tooManyImages:
      "इस चैट में इतनी इमेज हैं जितनी यह मॉडल एक रिक्वेस्ट में नहीं लेता। Continue दबाएँ: नई इमेज उसे सीधे मिलेंगी, पुरानी इमेज टेक्स्ट विवरण बनकर।",
    malformedToolCall:
      "मॉडल ने गड़बड़ टूल कॉल भेजा, इसलिए वह चलाया नहीं गया। Continue दबाएँ, वह फिर कोशिश करेगा।",
    providerDurationLimit:
      "प्रदाता हर अनुरोध को तय समय सीमा पर रोक देता है, और यह जवाब उस सीमा तक पहुँच गया। अब तक लिखा गया टेक्स्ट सेव है। इसे पूरा करने के लिए Continue दबाएँ, या छोटा जवाब माँगें।",
    providerBusy:
      "यह मॉडल अभी ओवरलोड है। कुछ सेकंड में दोबारा कोशिश करें या दूसरा मॉडल चुनें।",
    modelRetired: "{{model}} बंद हो चुका है। जारी रखने के लिए दूसरा मॉडल चुनें।",
    modelUnavailable: "चुना हुआ AI मॉडल अभी उपलब्ध नहीं है। कोई दूसरा मॉडल आज़माएँ।",
    providerBillingUncertain:
      "प्रोवाइडर ने अनुरोध की लागत की पुष्टि किए बिना जवाब रोक दिया। फिर कोशिश करने से पहले अपना उपयोग देखें।",
    providerCreditsUnavailable:
      "इस मॉडल के प्रदाता के API क्रेडिट खत्म हो गए हैं। जारी रखने के लिए दूसरा मॉडल चुनें।",
    providerAccountHeld:
      "{{model}} अभी उपलब्ध नहीं है। दूसरा मॉडल चुनें या थोड़ी देर बाद फिर कोशिश करें। आपसे कोई शुल्क नहीं लिया गया।",
    providerModelFamilyPaused:
      "हमारे प्रोवाइडर ने {{family}} मॉडल {{until}} तक रोक दिए हैं। आगे बढ़ने के लिए दूसरा मॉडल चुनें। आपसे कोई शुल्क नहीं लिया गया।",
    providerModelDown:
      "हमारे प्रोवाइडर के मुताबिक {{model}} अभी कुछ समय के लिए बंद है। यह {{until}} के बाद वापस आ सकता है। आगे बढ़ने के लिए दूसरा मॉडल चुनें। आपसे कोई शुल्क नहीं लिया गया।",
    rateLimitExceeded: "बहुत ज़्यादा रिक्वेस्ट। थोड़ा रुकें और दोबारा कोशिश करें।",
    insufficientCredits: "इस रिक्वेस्ट को पूरा करने के लिए क्रेडिट कम हैं।",
    balanceStoppedBeforeAnswer:
      "जवाब से पहले ही क्रेडिट खत्म हो गए। जवाब लिखने में {{cost}} क्रेडिट लगेंगे, आपके पास {{balance}} हैं। टॉप अप करें या सस्ता मॉडल चुनें, फिर दोबारा भेजें।",
    balanceAnsweredEarly:
      "आपका बैलेंस लगभग खत्म हो गया है, इसलिए AI ने और टूल चलाना बंद किया और अब तक जो मिला उसी से जवाब दिया। टॉप अप करें, फिर “continue” लिखें ताकि वह वहीं से आगे बढ़े।",
    connectionFailed:
      "AI सर्विस से कनेक्ट नहीं हो सका। अपना कनेक्शन जाँचें और दोबारा कोशिश करें।",
    upstreamConnectionClosed:
      "AI प्रदाता जवाब के बीच में रुक गया: कनेक्शन टूट गया या सर्विस रीस्टार्ट हो गई। जो हिस्सा आया, वह ऊपर बना रहेगा। दोबारा कोशिश करने पर रिक्वेस्ट फिर से चलेगी, या कोई दूसरा मॉडल चुनें।",
    outputLimitBeforeAnswer:
      "मॉडल जवाब लिखने से पहले ही जनरेशन सीमा तक पहुँच गया। मॉडल के इस्तेमाल पर कोई प्लेटफ़ॉर्म शुल्क नहीं है। छोटा अनुरोध भेजें या कोई दूसरा मॉडल चुनें।",
    outputLimitBeforeAnswerBilled:
      "मॉडल जवाब लिखने से पहले ही अपनी आउटपुट सीमा तक पहुँच गया। इस बार क्रेडिट खर्च हुए। छोटा संदेश भेजें या दूसरा मॉडल चुनें।",
    emptyAnswerBilled:
      "मॉडल जवाब लिखने से पहले रुक गया। उसने जितना काम पूरा किया, उसके लिए क्रेडिट काटे गए। दोबारा कोशिश करें या दूसरा मॉडल चुनें।",
    emptyAnswerFree:
      "मॉडल ने बिना जवाब लिखे खत्म कर दिया। आपसे कोई शुल्क नहीं लिया गया। दोबारा कोशिश करें या दूसरा मॉडल चुनें।",
    outputLimitBeforeAnswerFree:
      "मॉडल जवाब लिखने से पहले ही जनरेशन सीमा तक पहुँच गया। आपसे कोई शुल्क नहीं लिया गया। छोटा अनुरोध भेजें या कोई दूसरा मॉडल चुनें।",
    reasoningBudgetExhausted:
      "मॉडल ने अपनी पूरी आउटपुट सीमा सोचने में ही खर्च कर दी और कोई जवाब नहीं लिखा। दोबारा कोशिश करें, छोटा जवाब माँगें या ज़्यादा आउटपुट सीमा वाला मॉडल चुनें।",
    invalidRequest: "रिक्वेस्ट गलत है। अपना इनपुट जाँचें और दोबारा कोशिश करें।",
    compactingStreamError:
      "कॉन्टेक्स्ट सीमा पूरी: आपकी बातचीत ऑटोमैटिक कॉम्पैक्टिंग के लिए बहुत लंबी है। पुराने मैसेज से ब्रांच करें, बड़ी कॉन्टेक्स्ट विंडो वाला मॉडल चुनें, या अपनी पसंदीदा सेटिंग्स में कॉन्टेक्स्ट विंडो बदलें।",
    compactingStreamErrorExpensive:
      "कॉन्टेक्स्ट सीमा पूरी ({{tokens}} टोकन)। कॉन्टेक्स्ट विंडो बढ़ाना संभव है पर महँगा पड़ सकता है। पहले पुराने मैसेज से ब्रांच करें या मॉडल बदलें।",
    compactingException:
      "बातचीत की हिस्ट्री कॉम्पैक्ट नहीं हो सकी। बातचीत के किसी पुराने बिंदु से ब्रांच करें या दूसरा मॉडल चुनें।",
    compactingRebuildFailed:
      "कॉम्पैक्ट करने के बाद बातचीत दोबारा नहीं बन सकी। पुराने मैसेज से ब्रांच करें।",
    unexpectedError: "अनपेक्षित एरर हुई: {{error}}। दोबारा कोशिश करें।",
  },
  modelRetiredNotice:
    "{{model}} बंद हो चुका है। उसकी जगह {{successor}} है। आपकी चैट हिस्ट्री यहीं है।",
  headless: {
    errors: {
      providerReason: "{{message}}: {{reason}}",
      unknownModel:
        "इस इंस्टॉलेशन में {{model}} नाम का कोई मॉडल नहीं है। आपकी सदस्यताओं में उपलब्ध: {{models}}।",
      noEffort: "{{model}} में effort की सेटिंग नहीं है। effort हटा दें।",
      effortUnsupported:
        "{{model}} में effort {{effort}} नहीं चलता। ये चलते हैं: {{efforts}}।",
      folderNeedsSubscription:
        "{{model}} इस कंप्यूटर के फ़ोल्डर में काम नहीं कर सकता। cwd और sandbox हटा दें, या अपनी सदस्यता इस्तेमाल करने के लिए provider चुनें।",
      missingModelOrSkill:
        "model, skill या provider ज़रूरी है: एक सीधे दें, या ऐसा favoriteId दें जिससे मॉडल तय हो सके",
      favoriteNotFound:
        "पसंदीदा उपलब्ध नहीं है। इस खाते का कोई पसंदीदा चुनें या favoriteId हटाकर कोई स्किल या मॉडल दें।",
      ambiguousModel: "या तो सीधा model दें या पसंदीदा/स्किल, दोनों नहीं",
    },
  },
  providers: {
    uncensoredHandler: {
      errors: {
        apiError: "Uncensored.ai API एरर ({{status}}): {{errorText}}",
      },
    },
  },
  onboarding: {
    signin: {
      title: "अपना सेटअप सुरक्षित रखें",
      subtitle: "इनकॉग्निटो चैट इसी ब्राउज़र में रहती हैं।",
      benefits: {
        sync: {
          title: "सभी डिवाइस पर सिंक",
          body: "आपका कंपैनियन, स्पेशलिस्ट और निजी चैट हर डिवाइस पर।",
        },
        keep: {
          title: "अपना काम कभी न खोएँ",
          body: "गेस्ट सेटअप सिर्फ़ इसी ब्राउज़र में रहता है। साइन इन करें तो वह बना रहता है।",
        },
        private: {
          title: "डिफ़ॉल्ट रूप से प्राइवेट",
          body: "आपका डेटा और फ़िल्टर का स्तर आपके हाथ में। हमेशा।",
        },
      },
      cta: "साइन इन करें या अकाउंट बनाएँ",
      continueAsGuest: "गेस्ट के तौर पर जारी रखें",
      note: "आप बाद में कभी भी मेनू से साइन इन कर सकते हैं।",
    },
    setup: {
      title: "अपना AI सेट करें",
      subtitle:
        "चुनिए आप किससे बात करेंगे। चाहें तो स्पेशलिस्ट जोड़ें। सब कुछ बाद में बदल सकते हैं।",
      arrivalTitle: "{{skill}} से शुरू करें",
      arrivalSubtitle:
        "इस चैट में {{skill}} जवाब देता है। बाकी सब आपका कंपैनियन संभालता है।",
      arrivalLabel: "आपका स्किल",
      arrivalBadge: "शामिल",
      companionLabel: "आपका कंपैनियन",
      specialistsLabel: "स्पेशलिस्ट जोड़ें",
      optional: "वैकल्पिक",
      start: "चैट शुरू करें",
      saving: "सेट हो रहा है...",
      failed: "आपका सेटअप सेव नहीं हो सका। कनेक्शन जाँचें और दोबारा कोशिश करें।",
      retry: "दोबारा कोशिश करें",
      noProviderAvailable:
        "कोई AI प्रोवाइडर कॉन्फ़िगर नहीं है। जारी रखने के लिए OPENROUTER_API_KEY जोड़ें या Claude Code (CLAUDE_CODE_ENABLED=true) चालू करें।",
    },
    usecases: {
      coding: "कोडिंग और टेक",
      research: "रिसर्च और एनालिसिस",
      writing: "लेखन और एडिटिंग",
      business: "बिज़नेस और रणनीति",
      creative: "क्रिएटिव और कहानियाँ",
      learning: "सीखना और पढ़ाई",
      health: "सेहत और करियर",
      controversial: "आज़ाद सोच",
      roleplay: "रोलप्ले और करैक्टर",
    },
  },
  mediaCompatibility: {
    attachmentBridge:
      "{{model}} इन अटैचमेंट के लिखित विवरण से काम कर सकता है। मूल फ़ाइलें इस्तेमाल करने के लिए मॉडल बदलें।",
    attachmentUnsupported: "{{model}} इन अटैचमेंट को खोल नहीं सकता।",
    imageTool:
      "{{model}} इमेज जनरेटर की मदद से तस्वीरें बना सकता है। चाहें तो सीधे इमेज मॉडल चुनें।",
    imageUnsupported:
      "{{model}} यहाँ तस्वीरें नहीं बना सकता। आगे बढ़ने के लिए इमेज मॉडल चुनें।",
    switchModel: "{{model}} पर जाएँ",
    openImageGenerator: "इमेज जनरेटर खोलें",
    providerMediaUnsupported:
      "प्रदाता इस मॉडल को अटैचमेंट नहीं भेज सका। मॉडल बदलकर फिर कोशिश करें।",
  },
  input: {
    placeholder: "मैसेज भेजें...",
    imagePlaceholder: "बनाने के लिए इमेज का वर्णन करें...",
    audioPlaceholder: "बनाने के लिए ऑडियो या म्यूज़िक का वर्णन करें...",
    noPermission: "आपको यहाँ पोस्ट करने की अनुमति नहीं है",
    signInToPost: {
      title: "पोस्ट करने के लिए फ़्री अकाउंट",
      description:
        "पब्लिक थ्रेड कोई भी पढ़ सकता है। थ्रेड शुरू करने या जवाब देने के लिए फ़्री अकाउंट चाहिए, और आप सीधे यहीं वापस आते हैं।",
    },
    creditsLoadFailed: {
      title: "आपका बैलेंस लोड नहीं हो सका।",
      retry: "दोबारा कोशिश करें",
    },
    noModel: {
      title: "कोई मॉडल नहीं चुना",
      description: "मैसेज बॉक्स में कोई मॉडल चुनें और फिर से कोशिश करें।",
    },
    keyboardShortcuts: {
      enter: "Enter",
      toSend: "भेजने के लिए",
      shiftEnter: "Shift+Enter",
      forNewLine: "नई लाइन के लिए",
      ctrlV: "Ctrl+V",
      orPasteFiles: "या फ़ाइलें पेस्ट करें",
    },
    speechInput: {
      transcribing: "ट्रांसक्राइब हो रहा है...",
    },
    stopTask: "{{name}} रोकें",
    attachments: {
      uploadFile: "फ़ाइलें जोड़ें",
      attachedFiles: "जुड़ी हुई फ़ाइलें",
      addMore: "और जोड़ें",
      removeFile: "{{name}} हटाएँ",
      unreadable: "आपका ब्राउज़र एक अटैचमेंट नहीं पढ़ सका। उसे हटाएँ और फ़ाइल दोबारा चुनें।",
      unreadableAtPick:
        "आपका ब्राउज़र यह फ़ाइल नहीं खोल सका। इसे फिर से चुनें या यह पेज अपने सामान्य ब्राउज़र में खोलें।",
    },
  },
  outOfCredits: {
    compact: {
      pastDue: "आपके प्लान का भुगतान बकाया है",
      pastDueDetail: "प्लान रिन्यू करने के लिए भुगतान की जानकारी देखें।",
      reviewPayment: "भुगतान देखें",
      balance: "आपके पास {{balance}} क्रेडिट बचे हैं।",
      pack: "क्रेडिट पैक खरीदें · {{price}}",
      freeUsed: "इस महीने के आपके मुफ़्त क्रेडिट ख़त्म हो गए",
      refillOn: "नए क्रेडिट {{date}} को मिलेंगे।",
      plan: "{{name}} लें: {{price}}/माह",
    },
    dismiss: "बंद करें",
    inFlight: { title: "एक जवाब अभी चल रहा है" },
    guest: {
      description:
        "फ़्री अकाउंट: हर महीने {{signedIn}} क्रेडिट, न्यूज़लेटर के साथ {{max}}। आप सीधे इसी चैट में लौटते हैं।",
      privacy: "ईमेल सिर्फ़ लॉगिन के लिए। न फ़ोन, न कार्ड, न थर्ड-पार्टी ट्रैकर।",
      signUp: "फ़्री साइन अप करें",
      haveAccount: "अकाउंट है?",
      logIn: "लॉग इन करें",
    },
    member: {
      title: "आपके क्रेडिट खत्म हो गए",
      shortTitle: "इस मैसेज के लिए क्रेडिट कम हैं",
    },
  },
  imageGen: {
    sizeSquare: "स्क्वेयर (1024×1024)",
    sizeLandscape: "लैंडस्केप (1792×1024)",
    sizePortrait: "पोर्ट्रेट (1024×1792)",
    qualityStandard: "स्टैंडर्ड",
    qualityHD: "HD",
  },
  audioGen: {
    durationShort: "छोटा (~8 सेकंड)",
    durationMedium: "मध्यम (~15 सेकंड)",
    durationLong: "लंबा (~30 सेकंड)",
  },
  voiceMode: {
    unconfiguredTitle: "वॉइस कॉन्फ़िगर नहीं है",
    unconfiguredDescription: "इस स्किल के लिए टेक्स्ट-टू-स्पीच उपलब्ध नहीं है।",
    callMode: "कॉल मोड",
    callModeDescription: "AI आवाज़ में जवाब देगा",
    tapToRecord: "रिकॉर्ड करने के लिए टैप करें",
    tapToPlay: "जवाब सुनने के लिए टैप करें",
    recording: {
      paused: "रुका हुआ",
      resume: "फिर शुरू करें",
      pause: "रोकें",
    },
    callOverlay: {
      listening: "सुन रहा है...",
    },
    actions: {
      cancel: "रद्द करें",
      toInput: "इनपुट में",
      sendVoice: "वॉइस भेजें",
      retry: "दोबारा कोशिश करें",
      download: "ऑडियो डाउनलोड करें",
      downloadHint: "फ़ाइल डाउनलोड करें और उसे अपने अगले मैसेज में जोड़ दें।",
    },
  },
  actions: {
    cancellingGeneration: "रद्द हो रहा है...",
    stopGeneration: "रोकें",
    sendMessage: "भेजें",
    openThread: "थ्रेड खोलें",
  },
  toolsButton: {
    title: "AI टूल",
    tools: "टूल",
  },
  config: {
    folders: {
      private: "प्राइवेट",
      shared: "शेयर्ड",
      public: "पब्लिक",
      background: "बैकग्राउंड",
      incognito: "इनकॉग्निटो",
      remote: "रिमोट",
    },
  },
  models: { names: modelTranslations.names },
};
