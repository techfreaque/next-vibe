import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    audio: "ऑडियो",
    trim: "ट्रिम",
    ai: "AI",
  },
  post: {
    title: "ऑडियो ट्रिम करें",
    titleShort: "ऑडियो ट्रिम करें",
    dynamicTitle: "{{start}} से {{end}} तक ट्रिम",
    description: "रिकॉर्डिंग का सिर्फ़ ज़रूरी हिस्सा रखें या उसे MP3 में बदलें। मुफ़्त।",
    aiDescription:
      "startMs और endMs से ऑडियो फ़ाइल को एक समय-सीमा तक काटता है (शुरुआत से मिलीसेकंड; 90 सेकंड = 90000)। AAC (.m4a) और MP3 फ़ाइलें स्ट्रीम कॉपी से कटती हैं, क्वालिटी वही रहती है, सटीकता एक ऑडियो फ़्रेम (लगभग 25 ms) तक; बाकी कोडेक, reencode=true या फ़ॉर्मैट बदलने पर सैंपल-सटीक 192 kbps AAC .m4a या MP3 में री-एनकोड होता है। अगर नतीजा concat_audio में जाना है (वह सिर्फ़ MP3 जोड़ता है) तो format को mp3 रखें। inputAudioUrl दें: यहाँ बनाई या अपलोड की गई फ़ाइल का सटीक audioUrl (या कोई पब्लिक https लिंक; दूसरों की फ़ाइलें मना हैं)। वीडियो भी चलेगा: उसकी साउंड ट्रैक कटेगी। ऑडियो काटने के लिए startMs (डिफ़ॉल्ट 0), endMs (डिफ़ॉल्ट फ़ाइल का अंत) या दोनों दें। पूरी ट्रैक का फ़ॉर्मैट बदलने के लिए format में mp3 या m4a चुनें और दोनों समय खाली छोड़ें। अधिकतम 2 घंटे। मुफ़्त, बिना AI। audioUrl, durationSeconds, durationMs, trimmedStartMs, trimmedEndMs, codec और reencoded लौटाता है। फ़ाइल पाथ को दिखाए गए imageUrl, videoUrl, audioUrl या fileUrl से अक्षरशः कॉपी करें; फ़ाइल ID कभी खुद टाइप या दोबारा न बनाएँ।",
    inputAudioUrl: {
      label: "ऑडियो",
      description:
        "अपनी ऑडियो फ़ाइल का लिंक: आपकी चैट या स्टूडियो से आवाज़, संगीत या साउंड ट्रैक।",
      placeholder: "/api/hi-IN/vibe/agent/chat/threads/files/...mp3",
    },
    startMs: {
      label: "शुरुआत (ms)",
      description:
        "मिलीसेकंड में शुरुआत (जैसे 12.5 सेकंड के लिए 12500)। 0 से शुरू करने के लिए खाली छोड़ें।",
    },
    endMs: {
      label: "अंत (ms)",
      description:
        "मिलीसेकंड में अंत (जैसे 1:35 के लिए 95000)। आख़िर तक रखने के लिए खाली छोड़ें।",
    },
    format: {
      label: "ऑडियो फ़ॉर्मैट",
      description: "ओरिजिनल कोडेक रखें, या हमेशा MP3 या M4A (AAC) बनाएँ।",
      options: {
        auto: "ओरिजिनल रखें (AAC या MP3)",
        mp3: "MP3",
        m4a: "M4A (AAC)",
      },
    },
    reencode: {
      label: "सैंपल-सटीक कट",
      description:
        "री-एनकोड करें ताकि कट नज़दीकी ऑडियो फ़्रेम पर नहीं, ठीक उसी मिलीसेकंड पर लगे।",
    },
    backButton: {
      label: "वापस",
    },
    submitButton: {
      label: "ऑडियो ट्रिम करें",
      loadingText: "ट्रिम हो रहा है...",
    },
    response: {
      audioUrl: "ट्रिम किया गया ऑडियो",
      durationSeconds: "सेकंड में लंबाई",
      durationMs: "मिलीसेकंड में लंबाई",
      trimmedStartMs: "शुरुआत (ms)",
      trimmedEndMs: "अंत (ms)",
      codec: "कोडेक",
      reencoded: "री-एनकोड हुआ",
    },
    errors: {
      validation_failed: {
        title: "ट्रिम रेंज जाँचें",
        description: "एक ऑडियो लिंक और सही startMs / endMs मान दें।",
      },
      network_error: {
        title: "नेटवर्क त्रुटि",
        description: "सर्वर से संपर्क नहीं हो सका।",
      },
      unauthorized: {
        title: "साइन इन ज़रूरी है",
        description: "ऑडियो ट्रिम करने के लिए साइन इन करें।",
      },
      forbidden: {
        title: "अनुमति नहीं",
        description: "आपको यह टूल इस्तेमाल करने की अनुमति नहीं है।",
      },
      not_found: {
        title: "ऑडियो नहीं मिला",
        description: "ऑडियो फ़ाइल मौजूद नहीं है या आपकी नहीं है।",
      },
      server_error: {
        title: "सर्वर त्रुटि",
        description: "ऑडियो ट्रिम करते समय कुछ गड़बड़ हो गई।",
      },
      unknown_error: {
        title: "अज्ञात त्रुटि",
        description: "ऑडियो ट्रिम नहीं हो सका।",
      },
      unsaved_changes: {
        title: "बिना सेव किए बदलाव",
        description: "पहले अपने बदलाव सेव करें।",
      },
      conflict: {
        title: "टकराव",
        description: "किसी दूसरे अनुरोध ने इसे उसी समय बदल दिया।",
      },
      audioUnavailable:
        "ऑडियो फ़ाइल खुल नहीं सकी। यहाँ बनाई या अपलोड की गई फ़ाइल का सटीक audioUrl इस्तेमाल करें।",
      notAudio:
        "इस फ़ाइल में ऐसी आवाज़ नहीं है जिसे यह टूल पढ़ सके। MP3, M4A, WAV या आवाज़ वाला वीडियो इस्तेमाल करें।",
      boundsMissing:
        "किसी हिस्से को काटने के लिए startMs या endMs दें। पूरा ऑडियो बदलने के लिए format में mp3 या m4a चुनें।",
      endBeforeStart: "endMs, startMs से बड़ा होना चाहिए।",
      startPastEnd: "शुरुआत {{start}} ऑडियो के अंत पर या उसके बाद है ({{duration}})।",
      endPastEnd: "अंत {{end}} ऑडियो के अंत के बाद है ({{duration}})।",
      tooLong:
        "ट्रिम किया गया ऑडियो {{minutes}} मिनट का होगा। सीमा {{limit}} मिनट है।",
      tooLarge: "फ़ाइल {{limit}} MB से बड़ी है।",
      ffmpegMissing: "इस सर्वर पर ऑडियो ट्रिम करना अभी सेट नहीं है (ffmpeg नहीं है)।",
      trimFailed: "ऑडियो ट्रिम नहीं हो सका। फिर से कोशिश करें।",
      storeFailed: "ट्रिम किया गया ऑडियो सेव नहीं हो सका। फिर से कोशिश करें।",
    },
    success: {
      title: "ऑडियो ट्रिम हो गया",
      description: "आपका ट्रिम किया गया ऑडियो तैयार है।",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    range: "{{start}} - {{end}}",
    free: "मुफ़्त",
    download: "डाउनलोड",
    trimming: "आपका ऑडियो ट्रिम हो रहा है...",
    copied: "स्ट्रीम कॉपी, क्वालिटी वही",
    reencoded: "सैंपल-सटीक री-एनकोड",
  },
};
