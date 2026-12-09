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
      "एक इमेज और एक ऑडियो फ़ाइल से MP4 वीडियो बनाता है: पूरे ऑडियो के दौरान इमेज स्क्रीन पर रहती है। न कोई वीडियो मॉडल, न कोई खर्च: फ़ाइलें बस जोड़ी जाती हैं। ऑडियोबुक के चैप्टर, पॉडकास्ट या कवर आर्ट वाले गानों के लिए बढ़िया। imageUrl और audioUrl दें: यहाँ बनी या इसी यूज़र की अपलोड की गई इमेज और ऑडियो फ़ाइल के सटीक URL (दूसरों की फ़ाइलें और बाहरी लिंक नहीं चलते)। वीडियो H.264 + AAC में होता है और ऑडियो जितना लंबा (ज़्यादा से ज़्यादा 2 घंटे); बड़ी इमेज 1920 px तक छोटी की जाती हैं। मुफ़्त। videoUrl, durationSeconds, width और height लौटाता है।",
    imageUrl: {
      label: "इमेज",
      description:
        "दिखाई जाने वाली तस्वीर का लिंक। सिर्फ़ आपकी इमेज: आपकी चैट या स्टूडियो में बनी या अपलोड की गई।",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...png",
    },
    audioUrl: {
      label: "ऑडियो",
      description: "साउंड ट्रैक का लिंक। वीडियो ठीक इस ऑडियो जितना लंबा होगा।",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp3",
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
