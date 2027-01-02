// oxlint-disable boilerplate/i18n-pattern -- imports model translations shared across scoped files
import { translations as modelTranslations } from "../../../../models/i18n/hi";
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  widget: {
    selectEndpoint: "endpoint चुनें...",
    searchEndpoints: "endpoints खोजें...",
    value: "{{value}}",
    selectEndpointHint: "पैरामीटर कॉन्फ़िगर करने के लिए कोई endpoint चुनें।",
    resolvingEndpoint: "endpoint खोजा जा रहा है...",
    preCallsDescription:
      "प्रॉम्प्ट से पहले चलाए गए टूल कॉल। नतीजे कॉन्टेक्स्ट के रूप में डाले जाते हैं।",
    addPreCall: "प्री-कॉल जोड़ें",
    preCalls: "प्री-कॉल",
    instructions: "निर्देश",
    instructionsTooltip: "सिस्टम निर्देश ओवरराइड",
    preCallsTooltip: "प्री-कॉल टूल एक्ज़ीक्यूशन",
    more: "और",
    moreTooltip: "एडवांस्ड विकल्प",
    ownPlan: "अपना प्लान",
    ownPlanTooltip: "अपने Claude, ChatGPT या Gemini प्लान पर चलाएं",
    emptyState: {
      title: "शुरू करने के लिए कोई स्किल या फ़ेवरेट चुनें",
      description:
        "नीचे के सिलेक्टर से कोई स्किल चुनें या सेव किया फ़ेवरेट लोड करें। मॉडल अपने आप तय हो जाता है।",
    },
    noResponse: "कोई जवाब नहीं",
    steps: "चरण: {{steps}}",
    notSaved: "सेव नहीं हुई: {{path}}। {{reason}}",
    cli: {
      submitting: "…",
      promptPrefix: "› ",
      skillPrefix: "स्किल ",
      promptHint: "enter: भेजें  ·  esc: बाहर निकलें  ·  tab: फ़ील्ड बदलें",
      promptPlaceholder: "अपना प्रॉम्प्ट डालें...",
      skillLabel: "स्किल: {{skill}}",
    },
  },
  answered: "जवाब मिला",
  noFinalAnswer: "अंतिम जवाब नहीं मिला",
  stoppedByProvider: "प्रोवाइडर ने रोक दिया",
  idle: "निष्क्रिय",
  running: "चल रहा है",
  completed: "पूरा हुआ",
  interrupted: "रोका गया",
  failed: "फ़ेल",
  start: "शुरू हुआ",
  message: "संदेश",
  tool: "टूल की गतिविधि",
  category: "एजेंट",
  tags: {
    tasks: "टास्क",
  },
  agent: {
    name: {
      label: "एजेंट का नाम",
      description:
        "वैकल्पिक परसिस्टेंट एजेंट नाम (1 से 40 अक्षर, अंक, डैश या अंडरस्कोर)। वही नाम दोबारा देने से बातचीत फिर शुरू होती है।",
    },
    title: "शीर्षक",
    status: "स्टेटस",
    cwd: "वर्किंग डायरेक्टरी",
    threadId: "बातचीत ID",
    model: "मॉडल",
    errors: {
      validation: {
        title: "वैलिडेशन एरर",
        description: "नाम, काम और विकल्प जांचें।",
      },
      unauthorized: {
        title: "अनधिकृत",
        description: "अपने एजेंटों के साथ काम करने के लिए साइन इन करें।",
      },
      internal: {
        title: "एक्ज़ीक्यूशन फ़ेल",
        description: "एजेंट शुरू नहीं हो सका या अचानक बंद हो गया।",
      },
      forbidden: {
        title: "अनुमति नहीं",
        description: "ये एजेंट किसी और के हैं।",
      },
      notFound: {
        title: "नहीं मिला",
        description: "एजेंट, ब्रीफ़ फ़ाइल या वर्किंग डायरेक्टरी नहीं मिली।",
      },
      network: {
        title: "नेटवर्क एरर",
        description: "मॉडल या उसका प्रदाता अभी उपलब्ध नहीं है।",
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
        description: "एजेंट अभी चल रहा है या उसने पिछले अनुरोध की पुष्टि नहीं की है।",
      },
      confined:
        "यह रन {{folder}} में काम करता है। यह जिस एजेंट को शुरू करता है, उसे वही फ़ोल्डर और एक्सेस मिलता है या उससे कम। केवल इसी के अंदर के पाथ दें, ज़्यादा एक्सेस वाला sandbox या टर्मिनल नहीं।",
      busy: "{{name}} अभी चल रहा है। agent-say से उसे संदेश भेजें, उसे रोकें या कोई दूसरा नाम चुनें।",
      missing:
        "इस इंस्टेंस पर {{name}} नाम का कोई एजेंट नहीं है। नाम सिर्फ़ उसी इंस्टेंस पर चलता है जिसने एजेंट शुरू किया।",
      missingSimilar:
        "इस इंस्टेंस पर {{name}} नाम का कोई एजेंट नहीं है। यहाँ मिलते-जुलते नाम: {{names}}।",
      outOfPublicReach:
        "{{name}} इस चैट का शुरू किया हुआ एजेंट नहीं है। इस चैट के जवाब दूसरे लोग भी पढ़ सकते हैं, इसलिए यह सिर्फ़ अपने एजेंटों तक पहुँचती है।",
      outOfReach:
        "{{name}} को इस रन ने शुरू नहीं किया। {{folder}} में काम करने वाला रन सिर्फ़ अपने शुरू किए एजेंटों तक पहुँचता है, और उनमें से भी सिर्फ़ उन तक जिनके पास वही फ़ोल्डर और एक्सेस है या उससे कम।",
      stopPending: "{{name}} ने रुकने की पुष्टि अभी नहीं की है। उसे फिर से रोकें।",
      message:
        "संदेश लिखें या फ़ाइल बताएं, दोनों नहीं। संदेश में ज़्यादा से ज़्यादा 16,384 अक्षर हो सकते हैं।",
    },
  },
  say: {
    title: "चल रहे एजेंट को संदेश भेजें",
    titleShort: "एजेंट को संदेश",
    description:
      "अपने किसी एजेंट को उसके नाम या बातचीत की ID से मैसेज भेजें। चल रहा एजेंट मौजूदा टूल कॉल के बाद उसे पढ़कर उस पर काम करता है। अगर वह नहीं चल रहा, तो मैसेज सेव हो जाता है और ai-run से दोबारा शुरू करने पर वह उसे पढ़ता है।",
    notRunning:
      "{{name}} अभी नहीं चल रहा। आपका मैसेज उसकी चैट में सेव है। उसे ai-run से शुरू करें, तब वह उसे पढ़कर जवाब देगा।",
    success: {
      title: "मैसेज पहुँच गया",
      description: "चल रहे एजेंट को मैसेज मिल गया।",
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
      queued: {
        label: "एजेंट के अगले स्टेप या रन का इंतज़ार",
      },
      hint: {
        label: "ध्यान दें",
      },
      delivered: {
        label: "पहुँच गया",
      },
    },
  },
  stop: {
    title: "एजेंट को रोकें",
    titleShort: "एजेंट रोकें",
    description:
      "चल रहे एजेंट का टर्न और उसकी सभी चालू कमांड रोकें। आगे बढ़ाने के लिए वही नाम दें।",
    success: {
      title: "एजेंट रुक गया",
      description: "टर्न और उसकी कमांड खत्म हो गई हैं।",
    },
    fields: {
      interrupted: {
        label: "रुक गया",
      },
      noInterrupt: {
        label: "कोई चालू टर्न नहीं",
      },
    },
  },
  list: {
    title: "AI एजेंट",
    titleShort: "AI एजेंट",
    description:
      "चल रहे और सहेजे गए एजेंट देखें। लॉग के बिना पिछला अंतिम जवाब पाने के लिए --name=<name> --lines=0 इस्तेमाल करें।",
    success: {
      title: "एजेंट लिस्ट हो गए",
      description: "चल रहे और सहेजे गए एजेंट लोड हो गए।",
    },
    fields: {
      agents: {
        label: "एजेंट",
      },
      noAgents: {
        label: "अभी नाम वाला कोई एजेंट नहीं है।",
      },
      lines: {
        label: "ट्रांसक्रिप्ट लाइनें",
        description: "एजेंट के नाम के साथ 0 दें और लॉग के बिना पिछला अंतिम जवाब पाएँ।",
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
  follow: {
    title: "एजेंटों पर नज़र रखें",
    description:
      "टर्मिनल हर इवेंट को अलग JSON लाइन में दिखाता है। किसी भी इंटरफ़ेस में कर्सर देकर वहीं से पढ़ें।",
    since: "इस कर्सर के बाद",
    sinceDescription:
      "जहाँ रुके थे, वहाँ से पढ़ने के लिए पिछला कर्सर डालें। शुरुआत से पढ़ने के लिए 0 डालें।",
    before: "इस कर्सर से पहले",
    beforeDescription:
      "इस कर्सर से पहले के इवेंट पढ़ता है। सबसे नए इवेंट के लिए “end” डालें।",
    earlierCursor: "पुराने इवेंट का कर्सर",
    showEarlier: "पहले के इवेंट दिखाएँ",
    noEvents: "अभी कोई इवेंट नहीं है।",
    poll: "एक पेज पढ़ें",
    pollDescription: "एक पेज और अगला कर्सर देकर कमांड बंद हो जाती है।",
    events: "इवेंट",
    cursor: "कर्सर",
    nextCursor: "अगला कर्सर",
    more: "और इवेंट उपलब्ध हैं",
    at: "समय",
    type: "इवेंट",
    text: "संदेश या टूल की गतिविधि",
    readFailed: "एजेंटों की चैट पढ़ी नहीं जा सकीं।",
  },
  models: { names: modelTranslations.names },
};
