import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "चालू नियम",
    titleShort: "चालू नियम",
    description:
      "बातचीत ने असल में कौन सी पिन फ़ाइलें लोड कीं, उसके आख़िरी मैसेज के रिकॉर्ड से। बातचीत न चुनने पर: अगला मैसेज क्या लोड करेगा।",
    tags: { cortex: "Cortex" },
    status: { loading: "नियम देखे जा रहे हैं...", done: "नियम देख लिए गए" },
    fields: {
      threadId: {
        label: "बातचीत",
        description:
          "बातचीत की ID। नई बातचीत क्या लोड करती है, यह देखने के लिए खाली छोड़ें।",
      },
    },
    state: {
      sent: "अनुरोध में ये नियम शामिल थे।",
      next: "इस बातचीत के लिए अभी कुछ रिकॉर्ड नहीं है। अगला मैसेज यह लोड करेगा।",
      upcoming: "अगला मैसेज यह लोड करेगा।",
      changed: "तब से आपकी पिन फ़ाइलें बदल चुकी हैं। अगला मैसेज नई स्थिति इस्तेमाल करेगा।",
      none: "कोई नियम नहीं। हर बातचीत में लोड करने के लिए Cortex में कोई फ़ाइल पिन करें।",
      ruleChanged: "तब से बदली",
    },
    response: {
      recordedAt: { content: "रिकॉर्ड का समय" },
      fromRecord: { text: "रिकॉर्ड से" },
      changed: { text: "तब से बदली" },
      note: { content: "नोट" },
      path: { content: "फ़ाइल" },
      fits: { text: "पूरी लोड हुई" },
      chars: { content: "अक्षर" },
    },
    submitButton: { label: "दिखाएँ", loadingText: "नियम देखे जा रहे हैं..." },
    errors: {
      validation: {
        title: "बातचीत सही नहीं है",
        description: "यह किसी बातचीत की ID नहीं है",
      },
      network: {
        title: "कनेक्शन नहीं है",
        description: "अपना कनेक्शन देखें और फिर से कोशिश करें",
      },
      unauthorized: {
        title: "पहले साइन इन करें",
        description: "अपने नियम देखने के लिए साइन इन करें",
      },
      forbidden: {
        title: "अनुमति नहीं है",
        description: "आप ये नियम नहीं देख सकते",
      },
      notFound: {
        title: "नहीं मिली",
        description: "यह बातचीत मौजूद नहीं है",
      },
      server: {
        title: "लोड नहीं हुआ",
        description: "सर्वर नियम लोड नहीं कर सका",
      },
      unknown: {
        title: "लोड नहीं हुआ",
        description: "कोई अनपेक्षित गड़बड़ी हुई",
      },
      unsavedChanges: {
        title: "बदलाव सेव नहीं हैं",
        description: "पहले अपने बदलाव सेव करें या हटाएँ",
      },
      conflict: {
        title: "टकराव",
        description: "फिर से कोशिश करें",
      },
    },
    success: {
      title: "नियम लोड हो गए",
      description: "ये इस बातचीत के नियम हैं",
    },
  },
};
