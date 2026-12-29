import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Whop सैंडबॉक्स इवेंट लिसनर",
  titleShort: "Whop सैंडबॉक्स इवेंट लिसनर",
  description: "Whop सैंडबॉक्स के इवेंट स्थानीय वेबहुक पर भेजें।",
  tags: {
    whop: "Whop",
    cli: "CLI",
    webhook: "Webhook",
  },
  form: {
    fields: {
      checkouts: {
        label: "चेकआउट आईडी",
        description: "केवल दी गई चेकआउट आईडी रिकवर करें। आईडी को कॉमा से अलग करें।",
      },
      command: {
        label: "कमांड",
      },
      events: {
        label: "इवेंट के प्रकार",
        description: "Whop इवेंट की वैकल्पिक सूची, कॉमा से अलग करें।",
      },
      port: {
        label: "स्थानीय पोर्ट",
        description: "डेवलपमेंट सर्वर का पोर्ट।",
      },
    },
  },
  errors: {
    validation: {
      title: "अमान्य विकल्प",
      description: "समर्थित Whop इवेंट के प्रकार कॉमा से अलग करके दें।",
    },
    network: {
      title: "कनेक्शन विफल",
      description: "Whop सैंडबॉक्स से डेटा नहीं मिला (HTTP {{status}})।",
    },
    unauthorized: {
      title: "साइन इन करना ज़रूरी है",
      description: "डेवलपमेंट सर्वर और Whop सैंडबॉक्स के क्रेडेंशियल इस्तेमाल करें।",
    },
    forbidden: {
      title: "पहुँच अस्वीकृत",
      description: "डेवलपमेंट सर्वर और Whop सैंडबॉक्स के क्रेडेंशियल इस्तेमाल करें।",
    },
    notFound: {
      title: "लिसनर उपलब्ध नहीं है",
      description: "WHOP_SANDBOX_API_KEY और WHOP_SANDBOX_WEBHOOK_SECRET सेट करें।",
    },
    serverError: {
      title: "लिसनर विफल",
      description: "स्थानीय Whop लिसनर की स्थिति अपडेट नहीं हो सकी।",
    },
    unknown: {
      title: "अनपेक्षित त्रुटि",
      description: "स्थानीय Whop लिसनर की स्थिति अपडेट नहीं हो सकी।",
    },
    unsavedChanges: {
      title: "बिना सहेजे बदलाव",
      description: "लिसनर बंद हो गया",
    },
    conflict: {
      title: "लिसनर पहले से चल रहा है",
      description: "पोर्ट {{port}} पर Whop लिसनर पहले से चल रहा है।",
    },
    sandboxOnly: "डेवलपमेंट सर्वर और Whop सैंडबॉक्स के क्रेडेंशियल इस्तेमाल करें।",
    credentials: "WHOP_SANDBOX_API_KEY और WHOP_SANDBOX_WEBHOOK_SECRET सेट करें।",
    events: "समर्थित Whop इवेंट के प्रकार कॉमा से अलग करके दें।",
    running: "पोर्ट {{port}} पर Whop लिसनर पहले से चल रहा है।",
    state: "स्थानीय Whop लिसनर की स्थिति अपडेट नहीं हो सकी।",
    account: "Whop सैंडबॉक्स खाता पढ़ा नहीं जा सका (HTTP {{status}})।",
    poll: "Whop सैंडबॉक्स से डेटा नहीं मिला (HTTP {{status}})।",
  },
  success: {
    title: "लिसनर बंद हो गया",
    description: "Whop सैंडबॉक्स लिसनर बंद हो गया।",
  },
  status: {
    filtered: "Whop सैंडबॉक्स लिसनर पोर्ट {{port}} पर चुनी गई चेकआउट देख रहा है।",
    conflict:
      "रिकवरी से पहले सैंडबॉक्स की इन भुगतान की गई चेकआउट की समीक्षा करें: {{checkouts}}।",
    started: "Whop सैंडबॉक्स लिसनर पोर्ट {{port}} पर चल रहा है।",
    snapshots:
      "Whop सैंडबॉक्स लिसनर पोर्ट {{port}} पर भुगतान और सदस्यता से इवेंट ले रहा है (वेबहुक पंजीकरण या सूची का जवाब: HTTP {{status}})।",
    stopped: "Whop सैंडबॉक्स लिसनर बंद हो गया।",
    missingBody:
      "Whop डिलीवरी का डेटा पढ़ा नहीं जा सका। भुगतान और सदस्यता की जाँच जारी है।",
    event: "{{event}} {{id}} → HTTP {{status}}",
    unreachable: "{{event}} {{id}} → स्थानीय वेबहुक से पुष्टि नहीं मिली",
  },
};
