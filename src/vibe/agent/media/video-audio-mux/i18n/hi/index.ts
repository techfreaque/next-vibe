import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "वीडियो",
    audio: "ऑडियो",
    ai: "AI",
  },
  post: {
    title: "वीडियो + ऑडियो मक्स",
    titleShort: "वीडियो + ऑडियो",
    description: "वीडियो में संगीत या आवाज़ जोड़ें, या उसकी ध्वनि बदलें। मुफ़्त।",
    aiDescription:
      "एक वीडियो क्लिप और एक ऑडियो ट्रैक को एक MP4 (H.264 + 48 kHz स्टीरियो AAC, faststart) में जोड़ता है। बिना आवाज़ वाले वीडियो क्लिप में संगीत या वॉयसओवर जोड़ने या मौजूदा ऑडियो को बदलने/मिक्स करने के लिए उपयोग करें। अपने वीडियो का inputVideoUrl और ऑडियो का audioUrl दें। विकल्प: audioMode (replace/mix), audioVolume (0-4), videoAudioVolume (0-4), audioFit (trim/loop)। अधिकतम 30 मिनट। मुफ़्त, बिना AI। फ़ाइल पाथ को दिखाए गए imageUrl, videoUrl, audioUrl या fileUrl से अक्षरशः कॉपी करें; फ़ाइल ID कभी खुद टाइप या दोबारा न बनाएँ।",
    inputVideoUrl: {
      label: "वीडियो",
      description:
        "अपने वीडियो क्लिप का लिंक: आपकी चैट या स्टूडियो में बनाई या अपलोड की गई फ़ाइल।",
      placeholder: "/api/hi-IN/vibe/agent/chat/threads/files/...mp4",
    },
    audioUrl: {
      label: "ऑडियो",
      description: "अपने ऑडियो ट्रैक का लिंक (संगीत, आवाज़ या साउंड इफ़ेक्ट)।",
      placeholder: "/api/hi-IN/vibe/agent/chat/threads/files/...mp3",
    },
    audioMode: {
      label: "ऑडियो मोड",
      description:
        "बदलें वीडियो का मौजूदा ऑडियो हटा देता है। मिक्स नए ऑडियो को वीडियो के मौजूदा ऑडियो के साथ मिलाता है।",
      options: {
        replace: "वीडियो ऑडियो बदलें (डिफ़ॉल्ट)",
        mix: "मौजूदा वीडियो ऑडियो के साथ मिक्स करें",
      },
    },
    audioFit: {
      label: "ऑडियो को वीडियो के अनुसार फ़िट करें",
      description:
        "ट्रिम लंबे ऑडियो को काटता है (या छोटे ऑडियो में चुप्पी जोड़ता है)। लूप छोटे ऑडियो को वीडियो के अंत तक दोहराता है।",
      options: {
        trim: "वीडियो की लंबाई तक ट्रिम / पैड करें (डिफ़ॉल्ट)",
        loop: "वीडियो भरने के लिए ऑडियो लूप करें",
      },
    },
    audioVolume: {
      label: "जोड़े गए ऑडियो का वॉल्यूम",
      description:
        "जोड़े गए ऑडियो ट्रैक का वॉल्यूम गुणक (0 से 4, डिफ़ॉल्ट 1.0, जैसे बैकग्राउंड संगीत के लिए 0.3)।",
    },
    videoAudioVolume: {
      label: "मूल वीडियो ऑडियो वॉल्यूम",
      description:
        "मिक्स करते समय वीडियो के मूल ऑडियो का वॉल्यूम गुणक (0 से 4, डिफ़ॉल्ट 1.0)।",
    },
    backButton: {
      label: "वापस",
    },
    submitButton: {
      label: "वीडियो और ऑडियो जोड़ें",
      loadingText: "जोड़ रहे हैं...",
    },
    response: {
      videoUrl: "संयुक्त वीडियो",
      durationSeconds: "सेकंड में लंबाई",
      width: "चौड़ाई",
      height: "ऊँचाई",
      appliedAudioMode: "ऑडियो मोड",
      mixedExistingAudio: "मौजूदा ऑडियो के साथ मिक्स",
      reencodedVideo: "वीडियो री-एनकोड हुआ",
    },
    errors: {
      validation_failed: {
        title: "अपनी फ़ाइलें जांचें",
        description: "एक वीडियो लिंक, एक ऑडियो लिंक और मान्य विकल्प दें।",
      },
      network_error: {
        title: "नेटवर्क त्रुटि",
        description: "सर्वर से संपर्क नहीं हो सका।",
      },
      unauthorized: {
        title: "साइन इन ज़रूरी है",
        description: "वीडियो और ऑडियो जोड़ने के लिए साइन इन करें।",
      },
      forbidden: {
        title: "अनुमति नहीं है",
        description: "आपको इस टूल के उपयोग की अनुमति नहीं है।",
      },
      not_found: {
        title: "फ़ाइल नहीं मिली",
        description: "वीडियो या ऑडियो फ़ाइल मौजूद नहीं है या आपकी नहीं है।",
      },
      server_error: {
        title: "सर्वर त्रुटि",
        description: "वीडियो और ऑडियो जोड़ते समय कुछ गड़बड़ हो गई।",
      },
      unknown_error: {
        title: "अज्ञात त्रुटि",
        description: "वीडियो और ऑडियो नहीं जुड़ सके।",
      },
      unsaved_changes: {
        title: "असहेजे बदलाव",
        description: "पहले अपने बदलाव सहेजें।",
      },
      conflict: {
        title: "टकराव",
        description: "किसी अन्य अनुरोध ने उसी समय इसे बदल दिया।",
      },
      videoUnavailable:
        "वीडियो खोला नहीं जा सका। यहाँ बनाए या अपलोड किए गए वीडियो का सटीक URL उपयोग करें।",
      audioUnavailable:
        "ऑडियो खोला नहीं जा सका। यहाँ बनाई या अपलोड की गई ऑडियो फ़ाइल का सटीक URL उपयोग करें।",
      notVideo: "वीडियो फ़ाइल पढ़ने योग्य वीडियो नहीं है। MP4 क्लिप का उपयोग करें।",
      notAudio: "ऑडियो फ़ाइल में कोई पढ़ने योग्य ध्वनि ट्रैक नहीं है।",
      videoTooLarge: "वीडियो {{limit}} MB से बड़ा है।",
      audioTooLarge: "ऑडियो {{limit}} MB से बड़ा है।",
      tooLong: "वीडियो {{minutes}} मिनट का है। सीमा {{limit}} मिनट है।",
      ffmpegMissing:
        "इस सर्वर पर वीडियो मक्सिंग अभी सेटअप नहीं है (ffmpeg अनुपलब्ध है)।",
      muxFailed: "वीडियो और ऑडियो जोड़े नहीं जा सके। फिर से कोशिश करें।",
      storeFailed: "संयुक्त वीडियो सहेजा नहीं जा सका। फिर से कोशिश करें।",
    },
    success: {
      title: "वीडियो तैयार है",
      description: "आपका वीडियो और ऑडियो अब जुड़ चुके हैं।",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    size: "{{width}} x {{height}}",
    free: "मुफ़्त",
    download: "डाउनलोड करें",
    working: "वीडियो और ऑडियो जोड़ रहे हैं...",
    replaced: "ऑडियो ट्रैक जोड़ा गया (AAC)",
    mixed: "मूल ऑडियो के साथ मिक्स (AAC)",
  },
};
