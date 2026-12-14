import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    realtime: "रीयलटाइम",
  },
  wsTicket: {
    post: {
      title: "वेबसॉकेट टिकट",
      titleShort: "WS टिकट",
      description:
        "60 सेकंड के लिए मान्य एक बार इस्तेमाल होने वाला टिकट जारी करता है, ताकि कुकी न भेजने वाला यह ब्राउज़र अपना रीयलटाइम कनेक्शन खोल सके।",
      reason: {
        label: "कारण",
        description: "पेज टिकट क्यों मांग रहा है",
      },
      ticket: {
        label: "टिकट",
        description: "सॉकेट URL के लिए एक बार की अनुमति",
      },
      expiresInSeconds: {
        label: "मान्य (सेकंड)",
        description: "टिकट की समय-सीमा खत्म होने तक के सेकंड",
      },
      errors: {
        validation: {
          title: "सत्यापन त्रुटि",
          description: "अनुरोध अमान्य है",
        },
        unauthorized: {
          title: "अनधिकृत",
          description: "लॉगिन ज़रूरी है",
        },
        internal: {
          title: "टिकट त्रुटि",
          description: "टिकट जारी नहीं हो सका",
        },
        forbidden: {
          title: "निषिद्ध",
          description: "आप टिकट नहीं मांग सकते",
        },
        notFound: {
          title: "नहीं मिला",
          description: "नहीं मिला",
        },
        network: {
          title: "नेटवर्क त्रुटि",
          description: "टिकट एंडपॉइंट तक नहीं पहुंचा जा सका",
        },
        unknown: {
          title: "अज्ञात त्रुटि",
          description: "एक अनपेक्षित त्रुटि हुई",
        },
        unsaved: {
          title: "सहेजे नहीं गए बदलाव",
          description: "कुछ बदलाव सहेजे नहीं गए हैं",
        },
        conflict: {
          title: "टकराव",
          description: "टकराव मिला",
        },
      },
      success: {
        title: "टिकट जारी हुआ",
        description: "सॉकेट टिकट एक कनेक्शन के लिए तैयार है",
      },
    },
  },
};
