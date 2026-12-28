import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "AI",
  tags: {
    setup: "सेटअप",
  },
  get: {
    title: "आपका कोडिंग एजेंट",
    description:
      "ऐसा कोडिंग एजेंट सेट करें जो आपके अपने Claude, ChatGPT या Gemini प्लान पर चलता है।",
    intro:
      "जिस प्लान के पैसे आप पहले से देते हैं, वही इस्तेमाल करें। एजेंट आपके प्रोजेक्ट फ़ोल्डर में काम करता है और उसके जवाबों पर क्रेडिट नहीं लगते।",
  },
  post: {
    title: "कोडिंग एजेंट सेव करें",
    description: "आपके अपने प्लान वाले एजेंट को Vibe Coder पसंदीदा के रूप में सेव करता है।",
    saved: "एजेंट सेव हो गया",
  },
  fields: {
    provider: {
      label: "आपका प्लान",
      description: "जिस प्लान पर एजेंट चलता है।",
    },
    cwd: {
      label: "प्रोजेक्ट फ़ोल्डर",
      description: "इस कंप्यूटर के उस फ़ोल्डर का पूरा पाथ जिसमें एजेंट काम करता है।",
    },
    sandbox: {
      label: "यह क्या कर सकता है?",
      description: "एजेंट इस कंप्यूटर पर कितना बदल सकता है।",
    },
    effort: {
      label: "सोचने की मेहनत",
      description:
        "ज़्यादा रखने पर यह देर तक सोचता है और प्लान जल्दी खर्च होता है। ज़्यादातर कामों के लिए डिफ़ॉल्ट ठीक है।",
    },
  },
  subscriptions: {
    "claude-code": {
      name: "Claude",
      plan: "Claude Pro या Max",
    },
    codex: {
      name: "ChatGPT",
      plan: "ChatGPT Plus या Pro",
    },
    antigravity: {
      name: "Gemini",
      plan: "Google AI Pro या Ultra",
    },
  },
  access: {
    "read-only": {
      label: "सिर्फ़ पढ़ना",
      description: "यह आपकी फ़ाइलें पढ़कर जवाब देता है। कुछ नहीं बदलता।",
    },
    "workspace-write": {
      label: "इस प्रोजेक्ट में बदलाव",
      description: "यह सिर्फ़ प्रोजेक्ट फ़ोल्डर की फ़ाइलें बदलता है।",
    },
    "danger-full-access": {
      label: "पूरा एक्सेस",
      description:
        "यह इस कंप्यूटर की कोई भी फ़ाइल बदल सकता है और कोई भी कमांड चला सकता है।",
    },
  },
  effort: {
    auto: "डिफ़ॉल्ट",
    low: "कम",
    medium: "मध्यम",
    high: "ज़्यादा",
    xhigh: "बहुत ज़्यादा",
    max: "अधिकतम",
    ultra: "अल्ट्रा",
  },
  state: {
    signedInAs: "{{email}} से साइन इन है",
    signedIn: "साइन इन है",
    signedOut: "साइन इन नहीं है",
    notInstalled: "इंस्टॉल नहीं है",
  },
  setup: {
    installHint:
      "{{name}} अभी इस कंप्यूटर पर नहीं है। इसे इंस्टॉल करें, फिर यह पेज दोबारा खोलें।",
    install: "{{name}} इंस्टॉल करें",
    signIn: "साइन इन करें",
    signInHint: "अपने {{plan}} अकाउंट से साइन इन करें। करीब एक मिनट लगता है।",
    save: "सेव करके इस्तेमाल करें",
    saving: "सेव हो रहा है…",
    ready: "{{name}} तैयार है और आपकी अगली चैट के लिए चुना गया है।",
    startChat: "चैट शुरू करें",
    edit: "सेटिंग बदलें",
  },
  errors: {
    validation: {
      title: "गलत रिक्वेस्ट",
      description: "फ़ोल्डर और एक्सेस जांचें।",
    },
    network: {
      title: "कनेक्शन की गड़बड़ी",
      description: "कुछ सेव नहीं हुआ। कनेक्शन जांचकर फिर कोशिश करें।",
    },
    unauthorized: {
      title: "साइन इन करें",
      description: "एजेंट सेट करने के लिए साइन इन करें।",
    },
    forbidden: {
      title: "अनुमति नहीं",
      description: "सिर्फ़ एडमिन एजेंट सेट कर सकते हैं।",
    },
    notFound: {
      title: "एजेंट नहीं मिला",
      description: "यह एजेंट अब मौजूद नहीं है। इसे फिर से सेट करें।",
    },
    server: {
      title: "कुछ गलत हो गया",
      description: "कुछ सेव नहीं हुआ। फिर कोशिश करें।",
    },
    unknown: {
      title: "अनचाही गड़बड़ी",
      description: "कुछ सेव नहीं हुआ। फिर कोशिश करें।",
    },
    unsaved: {
      title: "बिना सेव बदलाव",
      description: "आपके बदलाव अभी सेव नहीं हुए।",
    },
    conflict: {
      title: "एजेंट बदल गया",
      description: "एजेंट कहीं और बदला गया। रीफ़्रेश करके फिर कोशिश करें।",
    },
    folderMissing: "इस कंप्यूटर पर {{folder}} फ़ोल्डर नहीं है। पाथ जांचें।",
    access:
      "इस कंप्यूटर पर {{name}} को इस तरह सीमित नहीं किया जा सकता। कोई दूसरा एक्सेस चुनें।",
  },
};
