import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "वीडियो",
    audio: "ऑडियो",
    ai: "AI",
  },
  post: {
    title: "इमेज + ऑडियो से वीडियो",
    titleShort: "इमेज + ऑडियो",
    description:
      "एक तस्वीर और एक रिकॉर्डिंग से वीडियो बनाएँ, गाने, पॉडकास्ट या ऑडियोबुक के लिए। मुफ़्त।",
    aiDescription:
      "एक इमेज और एक ऑडियो फ़ाइल से MP4 वीडियो बनाता है: पूरे ऑडियो के दौरान इमेज स्क्रीन पर रहती है। न कोई वीडियो मॉडल, न कोई खर्च: फ़ाइलें बस जोड़ी जाती हैं। ऑडियोबुक के चैप्टर, पॉडकास्ट या कवर आर्ट वाले गानों के लिए बढ़िया। imageUrl और audioUrl दें: यहाँ बनी या इसी यूज़र की अपलोड की गई इमेज और ऑडियो फ़ाइल के सटीक URL (या कोई सार्वजनिक https लिंक; दूसरों की फ़ाइलें नहीं चलतीं)। डिफ़ॉल्ट रूप से कॉम्पैक्ट स्टिल-इमेज प्रीसेट इस्तेमाल होता है (स्थिर 10 fps, हर 5 सेकंड में क्लोज़्ड कीफ़्रेम, 128 kbps 48 kHz स्टीरियो AAC, faststart), ताकि फ़ाइल हल्की रहे और मोबाइल पर बिना रुके चले। वैकल्पिक quality (compact, balanced, high), crf (0-51) और fps (5-60) से साइज़ और शार्पनेस तय की जा सकती है। ज़्यादा से ज़्यादा 2 घंटे; बड़ी इमेज 1920 px तक छोटी की जाती हैं। मुफ़्त। videoUrl, durationSeconds, width और height लौटाता है। फ़ाइल पाथ को दिखाए गए imageUrl, videoUrl, audioUrl या fileUrl से अक्षरशः कॉपी करें; फ़ाइल ID कभी खुद टाइप या दोबारा न बनाएँ।",
    imageUrl: {
      label: "इमेज",
      description:
        "दिखाई जाने वाली तस्वीर का लिंक। सिर्फ़ आपकी इमेज: आपकी चैट या स्टूडियो में बनी या अपलोड की गई। कोई सार्वजनिक https लिंक भी चलेगा।",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...png",
    },
    audioUrl: {
      label: "ऑडियो",
      description:
        "साउंड ट्रैक का लिंक। वीडियो ठीक इस ऑडियो जितना लंबा होगा। कोई सार्वजनिक https लिंक भी चलेगा।",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp3",
    },
    quality: {
      label: "क्वालिटी प्रीसेट",
      description:
        "वैकल्पिक। compact (डिफ़ॉल्ट) स्टिल इमेज के लिए छोटी फ़ाइल बनाता है (10 fps, 128k ऑडियो)। balanced में 12 fps और 160k ऑडियो, और high में 25 fps और 192k ऑडियो होता है।",
      options: {
        compact: "कॉम्पैक्ट (सबसे छोटी फ़ाइल, डिफ़ॉल्ट)",
        balanced: "बैलेंस्ड (ज़्यादा शार्प इमेज, 160k ऑडियो)",
        high: "हाई (25 fps, 192k ऑडियो)",
      },
    },
    crf: {
      label: "वीडियो क्वालिटी (CRF)",
      description:
        "वैकल्पिक मान: 0 (बिना नुकसान) से 51 (सबसे छोटा साइज़)। डिफ़ॉल्ट प्रीसेट से आता है (compact में 30, balanced में 26, high में 22)।",
    },
    fps: {
      label: "फ़्रेम रेट (FPS)",
      description:
        "5 से 60 के बीच वैकल्पिक स्थिर फ़्रेम रेट। डिफ़ॉल्ट प्रीसेट से आता है (compact में 10, balanced में 12, high में 25)।",
    },
    backButton: {
      label: "वापस",
    },
    submitButton: {
      label: "वीडियो बनाएँ",
      loadingText: "वीडियो बन रहा है...",
    },
    response: {
      videoUrl: "वीडियो",
      durationSeconds: "सेकंड में लंबाई",
      width: "चौड़ाई",
      height: "ऊँचाई",
    },
    errors: {
      validation_failed: {
        title: "फ़ाइलें जाँचें",
        description: "एक इमेज लिंक और एक ऑडियो लिंक दें।",
      },
      network_error: {
        title: "नेटवर्क एरर",
        description: "सर्वर तक नहीं पहुँच पाए।",
      },
      unauthorized: {
        title: "साइन इन ज़रूरी है",
        description: "वीडियो बनाने के लिए साइन इन करें।",
      },
      forbidden: {
        title: "अनुमति नहीं",
        description: "आपको इस टूल को इस्तेमाल करने की अनुमति नहीं है।",
      },
      not_found: {
        title: "फ़ाइल नहीं मिली",
        description: "इमेज या ऑडियो मौजूद नहीं है या आपका नहीं है।",
      },
      server_error: {
        title: "सर्वर एरर",
        description: "वीडियो बनाते समय कुछ गड़बड़ हो गई।",
      },
      unknown_error: {
        title: "अनजान एरर",
        description: "वीडियो नहीं बन पाया।",
      },
      unsaved_changes: {
        title: "बिना सेव किए बदलाव",
        description: "पहले अपने बदलाव सेव करें।",
      },
      conflict: {
        title: "टकराव",
        description: "किसी दूसरी रिक्वेस्ट ने इसे उसी समय बदल दिया।",
      },
      imageUnavailable:
        "इमेज नहीं खुली। यहाँ बनाई या अपलोड की गई इमेज का सटीक URL इस्तेमाल करें।",
      audioUnavailable:
        "ऑडियो नहीं खुला। यहाँ बनाई या अपलोड की गई ऑडियो फ़ाइल का सटीक URL इस्तेमाल करें।",
      notImage: "इमेज फ़ाइल कोई स्थिर तस्वीर नहीं है। PNG, JPEG या WebP इस्तेमाल करें।",
      notAudio: "ऑडियो फ़ाइल में ऐसा साउंड ट्रैक नहीं है जिसे यह टूल पढ़ सके।",
      imageTooLarge: "इमेज {{limit}} MB से बड़ी है।",
      audioTooLarge: "ऑडियो {{limit}} MB से बड़ा है।",
      tooLong: "ऑडियो {{minutes}} मिनट का है। सीमा {{limit}} मिनट है।",
      ffmpegMissing: "इस सर्वर पर वीडियो बनाना अभी सेट नहीं है (ffmpeg नहीं है)।",
      muxFailed: "वीडियो नहीं बन पाया। फिर से कोशिश करें।",
      storeFailed: "वीडियो सेव नहीं हो पाया। फिर से कोशिश करें।",
    },
    success: {
      title: "वीडियो तैयार",
      description: "आपकी इमेज और ऑडियो अब एक वीडियो हैं।",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    size: "{{width}} x {{height}}",
    free: "मुफ़्त",
    download: "डाउनलोड करें",
    working: "आपका वीडियो बन रहा है...",
  },
};
