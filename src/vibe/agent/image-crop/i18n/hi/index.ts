import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    image: "इमेज",
    crop: "क्रॉप",
    ai: "AI",
  },
  post: {
    title: "इमेज क्रॉप करें",
    titleShort: "इमेज क्रॉप करें",
    dynamicTitle: "{{ratio}} में क्रॉप करें",
    description:
      "बिना AI के इमेज को क्रॉप और रीसाइज़ करता है। मुफ़्त। inputMediaUrl भेजें: यहाँ बनी या इस यूज़र की अपलोड की गई इमेज का सटीक imageUrl (बाहरी लिंक नहीं चलते)। वैकल्पिक स्टेप, इसी क्रम में: 1) x, y (ऊपर-बाएँ कोना, डिफ़ॉल्ट 0), cropWidth और cropHeight से ओरिजिनल के पिक्सेल में एक हिस्सा काटें। 2) aspectRatio W:H के रूप में (जैसे 9:16) और/या targetWidth/targetHeight (8192 तक)। fit तय करता है कि नई शेप कैसे बने: crop (डिफ़ॉल्ट) किनारे बराबर काटता है और बीच का हिस्सा रखता है, pad पूरी इमेज रखता है और बाकी जगह background (#rrggbb, #rrggbbaa या transparent) से भरता है, stretch चौड़ाई और ऊँचाई अलग-अलग खींचता है। सिर्फ़ एक टारगेट साइड देने पर शेप वही रहती है। format webp (डिफ़ॉल्ट) या png। imageUrl, width, height, sourceWidth और sourceHeight लौटाता है। पाथ को दिखाए गए imageUrl या fileUrl से अक्षरशः कॉपी करें; फ़ाइल ID कभी खुद टाइप या दोबारा न बनाएँ।",
    inputMediaUrl: {
      label: "इमेज",
      description:
        "आपकी किसी इमेज का लिंक: आपकी चैट या स्टूडियो में बनी या अपलोड की गई।",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...png",
    },
    x: {
      label: "बाएँ से (x)",
      description: "बाएँ किनारे से क्रॉप बॉक्स तक पिक्सेल। डिफ़ॉल्ट 0।",
    },
    y: {
      label: "ऊपर से (y)",
      description: "ऊपरी किनारे से क्रॉप बॉक्स तक पिक्सेल। डिफ़ॉल्ट 0।",
    },
    cropWidth: {
      label: "बॉक्स की चौड़ाई",
      description: "ओरिजिनल इमेज के पिक्सेल में क्रॉप बॉक्स की चौड़ाई।",
    },
    cropHeight: {
      label: "बॉक्स की ऊँचाई",
      description: "ओरिजिनल इमेज के पिक्सेल में क्रॉप बॉक्स की ऊँचाई।",
    },
    aspectRatio: {
      label: "आस्पेक्ट रेशियो",
      description: "चौड़ाई:ऊँचाई के रूप में नई शेप, जैसे 9:16 या 4:5।",
      placeholder: "9:16",
    },
    fit: {
      label: "फ़िट",
      description: "नई शेप कैसे बने: किनारे काटें, बॉर्डर जोड़ें या खींचें।",
      options: {
        crop: "किनारे काटें (बीच रहे)",
        pad: "बॉर्डर जोड़ें",
        stretch: "खींचें",
      },
    },
    targetWidth: {
      label: "फ़ाइनल चौड़ाई",
      description: "पिक्सेल में सटीक चौड़ाई। अकेले देने पर ऊँचाई शेप के हिसाब से।",
    },
    targetHeight: {
      label: "फ़ाइनल ऊँचाई",
      description: "पिक्सेल में सटीक ऊँचाई। अकेले देने पर चौड़ाई शेप के हिसाब से।",
    },
    background: {
      label: "बॉर्डर का रंग",
      description:
        "fit pad होने पर बॉर्डर भरता है: #rrggbb, #rrggbbaa या transparent.",
      placeholder: "#000000",
    },
    format: {
      label: "फ़ाइल फ़ॉर्मैट",
      description: "PNG हर पिक्सेल रखता है। WebP फ़ाइलें काफ़ी छोटी होती हैं।",
      options: {
        png: "PNG",
        webp: "WebP",
      },
    },
    backButton: {
      label: "वापस",
    },
    submitButton: {
      label: "इमेज क्रॉप करें",
      loadingText: "क्रॉप हो रही है...",
    },
    response: {
      imageUrl: "क्रॉप की गई इमेज",
      width: "पिक्सेल में चौड़ाई",
      height: "पिक्सेल में ऊँचाई",
      sourceWidth: "ओरिजिनल चौड़ाई",
      sourceHeight: "ओरिजिनल ऊँचाई",
    },
    errors: {
      validation_failed: {
        title: "इनपुट जाँचें",
        description: "इमेज लिंक दें। साइज़ पूरे पिक्सेल में, रेशियो 9:16 जैसा।",
      },
      network_error: {
        title: "नेटवर्क एरर",
        description: "सर्वर तक नहीं पहुँच सके।",
      },
      unauthorized: {
        title: "साइन इन ज़रूरी",
        description: "इमेज क्रॉप करने के लिए साइन इन करें।",
      },
      forbidden: {
        title: "अनुमति नहीं",
        description: "आपको यह टूल इस्तेमाल करने की अनुमति नहीं है।",
      },
      not_found: {
        title: "इमेज नहीं मिली",
        description: "इमेज मौजूद नहीं है या आपकी नहीं है।",
      },
      server_error: {
        title: "सर्वर एरर",
        description: "इमेज क्रॉप करते समय कुछ गड़बड़ हो गई।",
      },
      unknown_error: {
        title: "अनजान एरर",
        description: "इमेज क्रॉप नहीं हो पाई।",
      },
      unsaved_changes: {
        title: "बिना सेव किए बदलाव",
        description: "पहले अपने बदलाव सेव करें।",
      },
      conflict: {
        title: "टकराव",
        description: "किसी दूसरे अनुरोध ने इसे उसी समय बदल दिया।",
      },
      imageUnavailable:
        "इमेज नहीं खुल पाई। यहाँ बनाई या अपलोड की गई इमेज का सटीक imageUrl इस्तेमाल करें।",
      imageNotStoredHere:
        "इमेज नहीं खुल सकी: इस चैट में इस ID वाली कोई फ़ाइल सेव नहीं है। यहाँ सेव आपकी इमेज, सबसे नई पहले:\n{{files}}\nइनमें से कोई एक पाथ हूबहू कॉपी करें।",
      notAnImage:
        "यह फ़ाइल PNG, JPEG, WebP, GIF या AVIF इमेज नहीं है, या {{megapixels}} मेगापिक्सेल से बड़ी है।",
      fileTooLarge: "इमेज {{limit}} MB से बड़ी है।",
      badRatio: "{{ratio}} कोई आस्पेक्ट रेशियो नहीं है। इसे चौड़ाई:ऊँचाई लिखें, जैसे 9:16।",
      boxIncomplete:
        "क्रॉप बॉक्स के लिए cropWidth और cropHeight चाहिए (x और y डिफ़ॉल्ट 0 हैं)।",
      boxOutside:
        "क्रॉप बॉक्स इमेज के किनारे से बाहर जा रहा है। इमेज {{width}} x {{height}} पिक्सेल की है: x + cropWidth और y + cropHeight इसके अंदर रहने चाहिए।",
      ratioConflict:
        "targetWidth और targetHeight की शेप aspectRatio से अलग है। इनमें से एक भेजें या मेल खाती वैल्यू दें।",
      tooLarge:
        "नतीजा किसी साइड पर {{limit}} पिक्सेल से बड़ा होगा। इमेज {{width}} x {{height}} पिक्सेल की है।",
      cropFailed: "इमेज क्रॉप नहीं हो पाई। फिर से कोशिश करें।",
      storeFailed: "क्रॉप की गई इमेज सेव नहीं हो पाई। फिर से कोशिश करें।",
    },
    success: {
      title: "इमेज क्रॉप हो गई",
      description: "आपकी क्रॉप की गई इमेज तैयार है।",
    },
  },
  widget: {
    size: "{{width}} x {{height}} px",
    from: "{{width}} x {{height}} px से",
    free: "मुफ़्त",
    download: "डाउनलोड",
    open: "पूरे साइज़ में खोलें",
    cropping: "आपकी इमेज क्रॉप हो रही है...",
  },
};
