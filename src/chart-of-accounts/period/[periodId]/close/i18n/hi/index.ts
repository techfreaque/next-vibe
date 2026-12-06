import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "अवधि बंद करें",
    titleShort: "अवधि बंद करें",
    description:
      "सभी ड्राफ्ट जर्नल प्रविष्टियां पोस्ट या हटाने के बाद लेखा अवधि बंद करें।",
    periodId: {
      label: "लेखा अवधि",
      description: "बंद करने के लिए खुली अवधि चुनें",
      placeholder: "अवधि चुनें",
    },
    errors: {
      unauthorized: {
        title: "लॉगिन आवश्यक",
        description: "जारी रखने के लिए लॉगिन करें",
      },
      validation: {
        title: "मान्यता त्रुटि",
        description: "कृपया सही लेखा अवधि चुनें",
      },
      forbidden: {
        title: "अनुमति नहीं",
        description: "अवधि बंद करने के लिए अकाउंटेंट भूमिका आवश्यक है",
      },
      server: {
        title: "सर्वर त्रुटि",
        description: "अवधि बंद नहीं हो सकी",
      },
      unknown: {
        title: "अज्ञात त्रुटि",
        description: "एक अनपेक्षित त्रुटि हुई",
      },
      conflict: {
        title: "ड्राफ्ट प्रविष्टियां बाकी हैं",
        description: "अवधि बंद करने से पहले सभी जर्नल प्रविष्टियां पोस्ट होनी चाहिए",
      },
      network: {
        title: "नेटवर्क त्रुटि",
        description: "सर्वर से संपर्क नहीं हो सका",
      },
      notFound: {
        title: "नहीं मिला",
        description: "लेखा अवधि नहीं मिली",
      },
      unsavedChanges: {
        title: "असहेजे बदलाव",
        description: "आपके कुछ बदलाव सहेजे नहीं गए हैं",
      },
    },
    success: {
      title: "अवधि बंद हुई",
      description: "लेखा अवधि सफलतापूर्वक बंद कर दी गई है",
    },
    widget: {
      closeNamed: "{{name}} बंद करें",
      draftCount: "ड्राफ्ट जर्नल प्रविष्टियां",
      reviewDrafts: "ड्राफ्ट प्रविष्टियां जांचें",
      checkingPeriod: "अवधि विवरण जांचा जा रहा है…",
      checkingDrafts: "ड्राफ्ट जर्नल प्रविष्टियां जांची जा रही हैं…",
      previewFailed: "अवधि विवरण लोड नहीं हो सका",
      draftCheckFailed: "ड्राफ्ट जर्नल प्रविष्टियां सत्यापित नहीं हो सकीं",
      alreadyClosedTitle: "अवधि पहले से बंद है",
      alreadyClosedMessage:
        "यह लेखा अवधि पहले से बंद है। किसी और कार्रवाई की आवश्यकता नहीं है।",
      notOpenTitle: "अवधि बंद नहीं की जा सकती",
      notOpenMessage:
        "केवल खुली लेखा अवधि ही बंद की जा सकती है। लॉक अवधि को फिर से बंद नहीं किया जा सकता।",
      draftsBlocking:
        "इस अवधि में अभी भी {{count}} ड्राफ्ट जर्नल प्रविष्टियां खुली हैं। बंद करने से पहले उन्हें पोस्ट करें या हटाएं।",
      unbalancedWarning:
        "इस अवधि के पोस्ट किए गए डेबिट और क्रेडिट बराबर नहीं हैं। बंद करने से पहले ट्रायल बैलेंस और पोस्टिंग समीक्षा जांचें।",
      closedLabel: "बंद",
      failedLabel: "विफल",
      confirmTitle: "लेखा अवधि बंद करें?",
      confirmDescription:
        "अवधि बंद होने के बाद नई लेखा प्रविष्टियाँ तब तक दर्ज नहीं की जा सकतीं, जब तक अधिकृत एडमिन इसे फिर से न खोले।",
      confirmButton: "हां, अवधि बंद करें",
      cancelButton: "रद्द करें",
    },
  },
  title: "अवधि बंद करें",
  description: "लेखा अवधि बंद करें",
  category: "खाता सूची",
  tag: "अवधि",
};
