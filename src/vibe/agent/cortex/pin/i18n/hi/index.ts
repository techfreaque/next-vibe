import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "मेमोरी की फ़ाइल को हर चैट में नियम की तरह इस्तेमाल करें",
    titleShort: "पिन करें",
    dynamicTitle: "{{path}} को हर चैट में नियम की तरह इस्तेमाल करें",
    unpinTitle: "{{path}} को हर चैट में नियम की तरह इस्तेमाल करना बंद करें",
    description:
      "मेमोरी की किसी फ़ाइल को हर बातचीत में नियम के रूप में लोड करता है, या ऐसा करना बंद करता है। फ़ाइल में कोई हेडर लाइन लिखने की ज़रूरत नहीं।",
    tags: { cortex: "Cortex" },
    status: { loading: "सेव हो रहा है...", done: "सेव हो गया" },
    fields: {
      path: {
        label: "फ़ाइल",
        description: "/memories की कोई फ़ाइल",
        placeholder: "/memories/context/preferences.md",
      },
      pinned: {
        label: "हर बातचीत में लोड करें",
        description:
          "चालू: फ़ाइल हर बातचीत में नियम है। बंद: फ़ाइल सेव रहती है, पर अब नियम नहीं है।",
      },
    },
    response: {
      path: { content: "फ़ाइल" },
      pinned: { text: "पिन किया गया" },
      pinFits: { text: "प्रॉम्प्ट में पूरा आता है" },
      note: { content: "पिन के बारे में नोट" },
    },
    submitButton: {
      label: "सेव करें",
      loadingText: "सेव हो रहा है...",
    },
    errors: {
      invalidPath: "सिर्फ़ /memories की फ़ाइलें पिन की जा सकती हैं।",
      validation: {
        title: "फ़ाइल सही नहीं है",
        description: "यह पाथ पिन नहीं किया जा सकता",
      },
      network: {
        title: "कनेक्शन नहीं है",
        description: "बदलाव सेव नहीं हुआ। अपना कनेक्शन देखें।",
      },
      unauthorized: {
        title: "पहले साइन इन करें",
        description: "अपने नियम बदलने के लिए साइन इन करें",
      },
      forbidden: {
        title: "अनुमति नहीं है",
        description: "आप यह फ़ाइल नहीं बदल सकते",
      },
      notFound: {
        title: "फ़ाइल नहीं मिली",
        description: "इस पाथ पर कोई फ़ाइल नहीं है",
      },
      server: {
        title: "सेव नहीं हुआ",
        description: "सर्वर बदलाव सेव नहीं कर सका",
      },
      unknown: {
        title: "सेव नहीं हुआ",
        description: "कोई अनपेक्षित गड़बड़ी हुई",
      },
      unsavedChanges: {
        title: "बदलाव सेव नहीं हैं",
        description: "पहले अपने बदलाव सेव करें या हटाएँ",
      },
      conflict: {
        title: "टकराव",
        description: "फ़ाइल उसी समय बदल गई। फिर से कोशिश करें।",
      },
    },
    success: {
      title: "सेव हो गया",
      description: "बदलाव अगले मैसेज से लागू है",
    },
  },
};
