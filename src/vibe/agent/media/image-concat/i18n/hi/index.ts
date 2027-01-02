import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    image: "इमेज",
    concat: "जोड़ें",
    ai: "AI",
  },
  post: {
    title: "इमेज जोड़ें",
    titleShort: "इमेज जोड़ें",
    dynamicTitle: "{{count}} इमेज जोड़ें",
    description: "कई तस्वीरों को एक में जोड़ें: साथ-साथ, ऊपर-नीचे या ग्रिड में। मुफ़्त।",
    aiDescription:
      "2 से 12 इमेज को दिए गए क्रम में एक इमेज में जोड़ता है: साथ-साथ (layout horizontal, डिफ़ॉल्ट), ऊपर-नीचे (vertical) या रो और कॉलम में (grid, columns वैकल्पिक)। सभी इमेज सबसे छोटी इमेज की ऊँचाई (horizontal, grid) या चौड़ाई (vertical) पर लाई जाती हैं; कुछ भी काटा नहीं जाता। वैकल्पिक: पिक्सेल में gap (0-400) और background #rrggbb, #rrggbbaa या transparent (डिफ़ॉल्ट #000000)। format webp (डिफ़ॉल्ट), jpeg या png। imageUrls भेजें: यहाँ बनी या इस यूज़र की अपलोड की गई इमेज के सटीक imageUrl (या कोई सार्वजनिक https लिंक; दूसरों की फ़ाइलें नहीं चलतीं)। बिना AI, मुफ़्त। नतीजा generate_image के लिए एक inputMediaUrl के तौर पर काम करता है। imageUrl, width, height और imageCount लौटाता है। फ़ाइल पाथ को दिखाए गए imageUrl, videoUrl, audioUrl या fileUrl से अक्षरशः कॉपी करें; फ़ाइल ID कभी खुद टाइप या दोबारा न बनाएँ।",
    imageUrls: {
      label: "क्रम में इमेज",
      description:
        "हर लाइन में एक इमेज लिंक, पहली इमेज बाईं ओर या ऊपर। सिर्फ़ आपकी इमेज: आपकी चैट या स्टूडियो में बनी या अपलोड की गई फ़ाइलें। कोई सार्वजनिक https लिंक भी चलेगा।",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...png",
    },
    layout: {
      label: "लेआउट",
      description:
        "साथ-साथ, ऊपर-नीचे या ग्रिड में। सभी इमेज की ऊँचाई एक जैसी होती है (ऊपर-नीचे में चौड़ाई)।",
      options: {
        horizontal: "साथ-साथ",
        vertical: "ऊपर-नीचे",
        grid: "ग्रिड",
      },
    },
    columns: {
      label: "ग्रिड कॉलम",
      description:
        "ग्रिड की हर रो में इमेज। खाली: जितना हो सके चौकोर (4 इमेज = 2 x 2)।",
    },
    gap: {
      label: "गैप (px)",
      description: "इमेज के बीच की जगह, 0 से 400 पिक्सेल।",
    },
    background: {
      label: "बैकग्राउंड",
      description:
        "गैप और ग्रिड की खाली जगहों के लिए #rgb, #rrggbb, #rrggbbaa या transparent का इस्तेमाल करें।",
      placeholder: "#000000",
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
      label: "इमेज जोड़ें",
      loadingText: "जोड़ रहे हैं...",
    },
    response: {
      imageUrl: "जुड़ी हुई इमेज",
      width: "पिक्सेल में चौड़ाई",
      height: "पिक्सेल में ऊँचाई",
      imageCount: "जोड़ी गई इमेज",
    },
    errors: {
      validation_failed: {
        title: "इमेज जाँचें",
        description: "2 से 12 इमेज लिंक और सही लेआउट, गैप और बैकग्राउंड दें।",
      },
      network_error: {
        title: "नेटवर्क एरर",
        description: "सर्वर तक नहीं पहुँच सके।",
      },
      unauthorized: {
        title: "साइन इन ज़रूरी",
        description: "इमेज जोड़ने के लिए साइन इन करें।",
      },
      forbidden: {
        title: "अनुमति नहीं",
        description: "आपको यह टूल इस्तेमाल करने की अनुमति नहीं है।",
      },
      not_found: {
        title: "इमेज नहीं मिली",
        description: "कोई इमेज मौजूद नहीं है या आपकी नहीं है।",
      },
      server_error: {
        title: "सर्वर एरर",
        description: "इमेज जोड़ते समय कुछ गड़बड़ हो गई।",
      },
      unknown_error: {
        title: "अनजान एरर",
        description: "इमेज नहीं जुड़ पाईं।",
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
        "इमेज {{position}} नहीं खुल पाई। यहाँ बनाई या अपलोड की गई इमेज का सटीक imageUrl इस्तेमाल करें।",
      notAnImage:
        "इमेज {{position}} PNG, JPEG, WebP, GIF या AVIF नहीं है, या {{megapixels}} मेगापिक्सेल से बड़ी है।",
      fileTooLarge: "इमेज {{position}} {{limit}} MB से बड़ी है।",
      tooLarge:
        "इस गैप के साथ जुड़ी हुई इमेज बहुत बड़ी हो जाएगी। गैप कम करें या कम इमेज लें।",
      combineFailed: "इमेज नहीं जुड़ पाईं। फिर से कोशिश करें।",
      storeFailed: "जुड़ी हुई इमेज सेव नहीं हो पाई। फिर से कोशिश करें।",
    },
    success: {
      title: "इमेज जुड़ गईं",
      description: "आपकी इमेज अब एक फ़ाइल हैं।",
    },
  },
  widget: {
    images: "{{count}} इमेज",
    size: "{{width}} x {{height}} px",
    free: "मुफ़्त",
    download: "डाउनलोड",
    open: "पूरे साइज़ में खोलें",
    combining: "आपकी इमेज जोड़ी जा रही हैं...",
  },
};
