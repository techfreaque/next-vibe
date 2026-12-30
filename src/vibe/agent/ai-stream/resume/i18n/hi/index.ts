import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "AI",
  tags: {
    streaming: "स्ट्रीमिंग",
  },
  get: {
    title: "गुप्त उत्तर फिर से प्राप्त करें",
    titleShort: "उत्तर प्राप्त करें",
    description: "डिस्कनेक्ट होने के दौरान पूरे हुए लंबित गुप्त संदेश प्राप्त करें",
    container: {
      title: "लंबित डिलीवरी",
      description: "इस थ्रेड पर अप्राप्त गुप्त उत्तर की जांच करें",
    },
    threadId: {
      label: "थ्रेड आईडी",
      description: "पुनः प्राप्त करने के लिए गुप्त थ्रेड की आईडी",
    },
    onlySettled: {
      label: "केवल पूरा हुआ जवाब",
      description: "जब तक जवाब चल रहा है, संदेशों के बिना केवल उसकी स्थिति लौटाएँ",
    },
    response: {
      deliveryId: "डिलीवरी आईडी",
      streamingState: "स्ट्रीमिंग स्थिति",
      messages: "डिलीवर किए गए संदेश",
    },
    errors: {
      validation: {
        title: "सत्यापन त्रुटि",
        description: "अमान्य अनुरोध डेटा",
      },
      network: {
        title: "नेटवर्क त्रुटि",
        description: "सर्वर से कनेक्ट करने में असमर्थ",
      },
      unauthorized: {
        title: "अनधिकृत",
        description: "गुप्त उत्तर प्राप्त करने के लिए प्रमाणीकरण आवश्यक है",
      },
      forbidden: {
        title: "निषिद्ध",
        description: "आप केवल अपने स्वयं के गुप्त थ्रेड प्राप्त कर सकते हैं",
      },
      notFound: {
        title: "नहीं मिला",
        description: "कोई लंबित डिलीवरी नहीं मिली",
      },
      server: {
        title: "सर्वर त्रुटि",
        description: "लंबित डिलीवरी प्राप्त करने में विफल",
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
        title: "विरोध",
        description: "पुनः प्राप्त करते समय विरोध हुआ",
      },
    },
    success: {
      title: "डिलीवरी प्राप्त हुई",
      description: "लंबित गुप्त उत्तर की स्थिति प्राप्त हो गई",
    },
  },
  post: {
    title: "गुप्त डिलीवरी की पुष्टि करें",
    titleShort: "डिलीवरी पुष्टि",
    description: "डिलीवर किए गए गुप्त उत्तर की प्राप्ति की पुष्टि करें और सर्वर से हटाएं",
    container: {
      title: "डिलीवरी की पुष्टि करें",
      description: "स्थानीय सहेजने के बाद डिलीवर किया गया गुप्त उत्तर हटाएं",
    },
    threadId: {
      label: "थ्रेड आईडी",
      description: "गुप्त थ्रेड की आईडी",
    },
    deliveryId: {
      label: "डिलीवरी आईडी",
      description: "पुष्टि के लिए वैकल्पिक डिलीवरी आईडी",
    },
    response: {
      acknowledged: "क्या लंबित डिलीवरी हटा दी गई",
    },
    errors: {
      validation: {
        title: "सत्यापन त्रुटि",
        description: "अमान्य पुष्टि डेटा",
      },
      network: {
        title: "नेटवर्क त्रुटि",
        description: "सर्वर से कनेक्ट करने में असमर्थ",
      },
      unauthorized: {
        title: "अनधिकृत",
        description: "डिलीवरी की पुष्टि के लिए प्रमाणीकरण आवश्यक है",
      },
      forbidden: {
        title: "निषिद्ध",
        description: "आप केवल अपनी स्वयं की गुप्त डिलीवरी की पुष्टि कर सकते हैं",
      },
      notFound: {
        title: "नहीं मिला",
        description: "कोई लंबित डिलीवरी नहीं मिली",
      },
      server: {
        title: "सर्वर त्रुटि",
        description: "डिलीवरी की पुष्टि करने में विफल",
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
        title: "विरोध",
        description: "पुष्टि के दौरान विरोध हुआ",
      },
    },
    success: {
      title: "डिलीवरी की पुष्टि हुई",
      description: "गुप्त उत्तर की प्राप्ति की पुष्टि हो गई",
    },
  },
};
