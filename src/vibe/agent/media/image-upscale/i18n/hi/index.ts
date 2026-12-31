import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    image: "इमेज",
    upscale: "अपस्केल",
    ai: "AI",
  },
  post: {
    title: "इमेज अपस्केल करें",
    titleShort: "अपस्केल",
    dynamicTitle: "{{scale}}x अपस्केल",
    dynamicTitleSize: "{{width}} x {{height}} तक बड़ा करें",
    description:
      "किसी इमेज को उसके कंटेंट को बदले बिना 2x या 4x बड़ा करता है और बारीक डिटेल शार्प करता है, या किसी तय साइज़ पर लाता है। inputMediaUrl (generate_image से मिला imageUrl, पूरा HTTP(S) इमेज URL, या storage या Cortex upload path) और scale (2 या 4, डिफ़ॉल्ट 2) भेजें। तय साइज़ के लिए targetWidth और/या targetHeight (8192 तक) भेजें: जो सबसे छोटा फ़ैक्टर वहाँ तक पहुँचे वही लगता है, फिर नतीजा ठीक उसी साइज़ पर आता है (बीच का हिस्सा रहता है, शेप अलग हो तो किनारे बराबर कटते हैं; सिर्फ़ एक साइड देने पर शेप वही रहती है)। अगर टारगेट इमेज से बड़ा नहीं है तो सिर्फ़ resize होता है: मुफ़्त। format webp (डिफ़ॉल्ट), jpeg या png। AI स्टेप के लिए कम से कम 256x256 पिक्सेल चाहिए। imageUrl, width, height, appliedScale और creditCost लौटाता है। फ़ाइल पाथ को दिखाए गए imageUrl, videoUrl, audioUrl या fileUrl से अक्षरशः कॉपी करें; फ़ाइल ID कभी खुद टाइप या दोबारा न बनाएँ।",
    form: {
      title: "इमेज अपस्केल करें",
      description: "इमेज और फ़ैक्टर चुनें",
    },
    inputMediaUrl: {
      label: "इमेज URL",
      description:
        "अपस्केल करने वाली इमेज: PNG, JPEG या WebP फ़ाइल का लिंक, या आपकी बनाई कोई इमेज।",
      placeholder: "https://",
      previewFailed:
        "प्रीव्यू लोड नहीं हो सका। किसी वेब पेज या शेयर लिंक के बजाय इमेज फ़ाइल (PNG, JPEG या WebP) का सीधा लिंक पेस्ट करें।",
    },
    scale: {
      label: "अपस्केल फ़ैक्टर",
      description:
        "2x चौड़ाई और ऊँचाई दोगुनी करता है, 4x चार गुना; बहुत बड़ी इमेज लगभग 16 मेगापिक्सेल पर रुक जाती हैं।",
      x2: "2x",
      x4: "4x",
    },
    targetWidth: {
      label: "तय चौड़ाई",
      description: "पिक्सेल में फ़ाइनल चौड़ाई। फ़ैक्टर इस्तेमाल करने के लिए खाली छोड़ें।",
    },
    targetHeight: {
      label: "तय ऊँचाई",
      description: "पिक्सेल में फ़ाइनल ऊँचाई। सिर्फ़ एक साइड देने पर शेप वही रहती है।",
    },
    format: {
      label: "फ़ाइल फ़ॉर्मैट",
      description:
        "PNG हर पिक्सेल रखता है। WebP फ़ाइलें काफ़ी छोटी होती हैं। JPEG हर जगह खुलती है।",
      options: {
        png: "PNG",
        webp: "WebP",
        jpeg: "JPEG",
      },
    },
    backButton: {
      label: "वापस",
    },
    submitButton: {
      label: "इमेज अपस्केल करें",
      loadingText: "अपस्केल हो रही है...",
    },
    response: {
      imageUrl: "अपस्केल की गई इमेज",
      creditCost: "इस्तेमाल हुए क्रेडिट",
      width: "चौड़ाई (पिक्सेल)",
      height: "ऊँचाई (पिक्सेल)",
      appliedScale: "इस्तेमाल हुआ फ़ैक्टर",
    },
    errors: {
      validation_failed: {
        title: "इनपुट जाँचें",
        description: "इमेज URL जोड़ें और 2x या 4x चुनें।",
      },
      network_error: {
        title: "नेटवर्क एरर",
        description: "अपस्केल सर्विस तक नहीं पहुँच पाए।",
      },
      unauthorized: {
        title: "साइन इन ज़रूरी है",
        description: "इमेज अपस्केल करने के लिए साइन इन करें।",
      },
      forbidden: {
        title: "अनुमति नहीं",
        description: "आपको यह टूल इस्तेमाल करने की अनुमति नहीं है।",
      },
      not_found: {
        title: "इमेज नहीं मिली",
        description: "यह इमेज नहीं मिल सकी।",
      },
      server_error: {
        title: "सर्वर एरर",
        description: "इमेज अपस्केल करते समय कुछ गड़बड़ हो गई।",
      },
      unknown_error: {
        title: "अनजान एरर",
        description: "इमेज अपस्केल नहीं हो सकी।",
      },
      unsaved_changes: {
        title: "बिना सेव किए बदलाव",
        description: "पहले अपने बदलाव सेव करें।",
      },
      conflict: {
        title: "टकराव",
        description: "किसी दूसरी रिक्वेस्ट ने इसे उसी समय बदल दिया।",
      },
      providerUnavailable: "अपस्केलिंग अभी इस सर्वर पर उपलब्ध नहीं है।",
      imageUnavailable:
        "यह इमेज उपलब्ध नहीं है। इसे डिलीट कर दिया गया है, या यह किसी ऐसी चैट की है जिसे आप नहीं खोल सकते। इसी चैट की कोई इमेज इस्तेमाल करें या इसे दोबारा अपलोड करें।",
      imageUnreachable:
        "{{host}} से इमेज डाउनलोड नहीं हो सकी (स्टेटस {{status}})। इमेज फ़ाइल का सीधा लिंक इस्तेमाल करें।",
      notAnImage: "यह फ़ाइल PNG, JPEG या WebP इमेज नहीं है।",
      tooSmall:
        "यह इमेज {{width}}x{{height}} पिक्सेल की है। अपस्केल के लिए कम से कम 256x256 चाहिए।",
      tooLarge: "इमेज फ़ाइल {{limit}} MB से बड़ी है।",
      upscaleFailed: "इमेज अपस्केल नहीं हो सकी: {{error}}",
      contentRejected: "प्रोवाइडर ने यह इमेज ठुकरा दी।",
      noImage: "प्रोवाइडर ने कोई इमेज नहीं लौटाई। आपसे कोई चार्ज नहीं लिया गया।",
      resizeFailed: "इमेज का साइज़ नहीं बदल पाया। आपसे कोई क्रेडिट नहीं कटा।",
    },
    success: {
      title: "इमेज अपस्केल हो गई",
      description: "आपकी बड़ी और ज़्यादा शार्प इमेज तैयार है।",
    },
  },
  widget: {
    perImage: "{{amount}} क्रेडिट / इमेज",
    size: "{{width}} x {{height}} px",
    download: "डाउनलोड करें",
    creating: "आपकी इमेज अपस्केल हो रही है...",
    open: "पूरे साइज़ में खोलें",
  },
};
