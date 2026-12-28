import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { providers: "AI प्रदाता" },
  list: {
    title: "AI प्रदाता",
    description:
      "सभी AI प्रदाता एक जगह: साइन-इन, कोटा, API कुंजियाँ और बैलेंस। जिस पर ध्यान देना है, वह सबसे ऊपर।",
    refresh: "फिर से जाँचें",
    refreshDescription: "पिछले एक मिनट के आँकड़ों की जगह हर प्रदाता से दोबारा पूछें।",
    subscriptions: "सब्सक्रिप्शन",
    quotas: "कोटा",
    keys: "API कुंजियाँ",
    writable: "कुंजियाँ यहाँ सहेजी जा सकती हैं",
    attention: "ध्यान दें",
    rules: "इस्तेमाल के नियम",
    back: "वापस",
    notInstalled: "इस सर्वर पर इंस्टॉल नहीं है",
    signedOut: "साइन आउट",
    signedIn: "साइन इन है",
    signIn: "साइन इन करें",
    signInAgain: "फिर से साइन इन करें",
    addAccount: "खाता जोड़ें",
    addKey: "कुंजी जोड़ें",
    replaceKey: "कुंजी बदलें",
    openAccount: "खाता खोलें",
    readOnly: "यह सर्वर अपनी कुंजियाँ अपने एनवायरनमेंट से लेता है। उन्हें वहीं बदलें।",
    balance: "बैलेंस {{amount}}",
    credits: "{{amount}} क्रेडिट",
    lowBelow: "{{amount}} से नीचे कम माना जाता है",
    pausedUntil: "{{time}} तक रुका हुआ",
    asOf: "{{time}} की स्थिति",
    states: {
      rejected: "कुंजी अस्वीकार",
      empty: "बैलेंस ख़त्म",
      paused: "प्रदाता ने मना किया",
      low: "बैलेंस कम",
      unreachable: "संपर्क नहीं हुआ",
      restart: "सहेजी गई, रीस्टार्ट के बाद चालू",
      working: "काम कर रही है",
      saved: "सहेजी गई, मुफ़्त जाँच नहीं",
      missing: "कुंजी नहीं है",
    },
  },
  key: {
    title: "प्रदाता की कुंजी",
    description:
      "API कुंजी को प्रदाता से जाँचकर सहेजता है। अस्वीकार हुई कुंजी नहीं सहेजी जाती।",
    envKey: "सेटिंग",
    envKeyDescription: "कुंजी की सेटिंग का नाम, जैसे OPENROUTER_API_KEY.",
    apiKey: "API कुंजी",
    apiKeyDescription: "सहेजने से पहले एक मुफ़्त अनुरोध से जाँची जाती है।",
    provider: "प्रदाता",
    checked: "प्रदाता ने जाँचा",
    balance: "बैलेंस",
    submit: "जाँचें और सहेजें",
    saved: "कुंजी सहेजी गई।",
    savedWorks: "{{provider}} ने कुंजी मान ली। वह सहेज दी गई है।",
    savedUnchecked:
      "{{provider}} की कुंजी सहेज दी गई है। यहाँ मुफ़्त जाँच नहीं है, इसलिए पहला अनुरोध ही बताएगा कि वह काम करती है या नहीं।",
    restart: "इसे इस्तेमाल करने के लिए सर्वर रीस्टार्ट करें।",
    getKey: "{{provider}} से कुंजी लें",
    errors: {
      unknownProvider: "इस सेटिंग का कोई प्रदाता नहीं है।",
      rejected:
        "{{provider}} ने यह कुंजी अस्वीकार कर दी। कुछ नहीं बदला। देखें कि कुंजी पूरी कॉपी हुई है।",
    },
  },
  errors: {
    validation: {
      title: "इनपुट जाँचें",
      description: "कोई मान छूट गया है या सही नहीं है।",
    },
    network: {
      title: "कनेक्शन नहीं है",
      description: "सर्वर से संपर्क नहीं हो सका।",
    },
    unauthorized: {
      title: "साइन इन नहीं है",
      description: "प्रदाता संभालने के लिए साइन इन करें।",
    },
    forbidden: {
      title: "अनुमति नहीं है",
      description: "सिर्फ़ एडमिन प्रदाता संभाल सकते हैं।",
    },
    notFound: {
      title: "नहीं मिला",
      description: "यह प्रदाता मौजूद नहीं है।",
    },
    server: {
      title: "सर्वर की गड़बड़ी",
      description: "प्रदाता लोड या सहेजे नहीं जा सके।",
    },
    unknown: {
      title: "अनजान गड़बड़ी",
      description: "कुछ अनपेक्षित हुआ।",
    },
    unsavedChanges: {
      title: "बिना सहेजे बदलाव",
      description: "कुछ बदलाव अभी सहेजे नहीं गए हैं।",
    },
    conflict: {
      title: "टकराव",
      description: "इस बीच सेटिंग बदल गई। पेज फिर से लोड करके कोशिश करें।",
    },
  },
};
