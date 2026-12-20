import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Cortex पथ सुरक्षित करें",
    titleShort: "सुरक्षा",
    dynamicTitle: "सुरक्षा: {{path}}",
    description:
      "किसी Cortex फ़ाइल या फ़ोल्डर के लिए AI लेखन सुरक्षा सेट करें। सुरक्षित पथ AI संपादन रोकते हैं या चैट में पुष्टि मांगते हैं।",
    tags: {
      cortex: "Cortex",
    },
    status: {
      loading: "सुरक्षा अपडेट हो रही है...",
      done: "सुरक्षा अपडेट हुई",
    },
    fields: {
      path: {
        label: "पथ",
        description:
          "Cortex फ़ाइल या फ़ोल्डर पथ (/memories या /documents के अंतर्गत)",
        placeholder: "/documents/rules",
      },
      protectionMode: {
        label: "सुरक्षा मोड",
        description:
          "कोई नहीं AI संपादन की अनुमति देता है। पुष्टि चैट में स्वीकृति मांगती है। ब्लॉक सभी AI संपादन रोकता है।",
      },
    },
    response: {
      path: {
        content: "पथ",
      },
      protectionMode: {
        text: "सुरक्षा",
      },
    },
    modes: {
      none: "असुरक्षित",
      confirm: "चैट में पुष्टि",
      block: "AI के लिए अवरुद्ध",
    },
    submitButton: {
      label: "सुरक्षा सहेजें",
      loadingText: "सहेजा जा रहा है...",
    },
    errors: {
      aiForbidden:
        "AI टूल Cortex सुरक्षा सेटिंग नहीं बदल सकते। केवल उपयोगकर्ता सुरक्षा बदल सकता है।",
      invalidPath:
        "केवल /memories या /documents के अंतर्गत फ़ाइलें और फ़ोल्डर सुरक्षित किए जा सकते हैं।",
      validation: {
        title: "सत्यापन त्रुटि",
        description: "अमान्य पथ या सुरक्षा मोड",
      },
      network: {
        title: "नेटवर्क त्रुटि",
        description: "सुरक्षा अपडेट करते समय नेटवर्क त्रुटि",
      },
      unauthorized: {
        title: "अनधिकृत",
        description: "Cortex सुरक्षा बदलने के लिए साइन इन करें",
      },
      forbidden: {
        title: "निषिद्ध",
        description: "आप इस पथ पर सुरक्षा नहीं बदल सकते",
      },
      notFound: {
        title: "नहीं मिला",
        description: "पथ नहीं मिला",
      },
      server: {
        title: "सर्वर त्रुटि",
        description: "सुरक्षा अपडेट करने में विफल",
      },
      unknown: {
        title: "अज्ञात त्रुटि",
        description: "एक अप्रत्याशित त्रुटि हुई",
      },
      unsavedChanges: {
        title: "असहेजे गए परिवर्तन",
        description: "आपके पास असहेजे गए परिवर्तन हैं",
      },
      conflict: {
        title: "संघर्ष",
        description: "सुरक्षा अपडेट करते समय संघर्ष हुआ",
      },
    },
    success: {
      title: "सुरक्षा अपडेट हुई",
      description: "इस पथ के लिए AI लेखन सुरक्षा अपडेट कर दी गई है",
    },
  },
};
