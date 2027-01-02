import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "वीडियो",
    audio: "ऑडियो",
    ai: "AI",
  },
  post: {
    title: "वीडियो से ऑडियो निकालें",
    titleShort: "ऑडियो निकालें",
    dynamicTitle: "{{format}} में ऑडियो निकालें",
    description: "वीडियो की आवाज़ को ऑडियो फ़ाइल के रूप में सहेजें। मुफ़्त।",
    aiDescription:
      "वीडियो की साउंड ट्रैक को ऑडियो फ़ाइल के रूप में सेव करता है। AAC (.m4a) या MP3 (.mp3) ट्रैक को बिना क्वालिटी खोए सीधे कॉपी करता है; बाकी किसी भी कोडेक को 192 kbps AAC .m4a में री-एनकोड करता है। अगर फ़ाइल आगे concat_audio में जानी है (वह सिर्फ़ MP3 जोड़ता है) तो format को mp3 रखें, या हमेशा AAC के लिए m4a। inputVideoUrl दें: यहाँ बनाए या अपलोड किए गए वीडियो का सटीक URL (या कोई पब्लिक https लिंक; दूसरों की फ़ाइलें मना हैं)। वीडियो में साउंड ट्रैक न हो तो साफ़ मैसेज मिलता है। 2 घंटे तक ऑडियो, 500 MB तक वीडियो। मुफ़्त, बिना AI। audioUrl, durationSeconds, codec, sourceCodec और reencoded लौटाता है। फ़ाइल पाथ को दिखाए गए imageUrl, videoUrl, audioUrl या fileUrl से अक्षरशः कॉपी करें; फ़ाइल ID कभी खुद टाइप या दोबारा न बनाएँ।",
    inputVideoUrl: {
      label: "वीडियो",
      description:
        "अपने वीडियो का लिंक: आपकी चैट या स्टूडियो में बनाया या अपलोड किया गया क्लिप।",
      placeholder: "/api/hi-IN/vibe/agent/chat/threads/files/...mp4",
    },
    format: {
      label: "ऑडियो फ़ॉर्मैट",
      description: "ओरिजिनल ट्रैक रखें, या हमेशा MP3 या M4A (AAC) बनाएँ।",
      options: {
        auto: "ओरिजिनल रखें (AAC या MP3)",
        mp3: "MP3",
        m4a: "M4A (AAC)",
      },
    },
    backButton: {
      label: "वापस",
    },
    submitButton: {
      label: "ऑडियो निकालें",
      loadingText: "निकाला जा रहा है...",
    },
    response: {
      audioUrl: "ऑडियो फ़ाइल",
      durationSeconds: "सेकंड में लंबाई",
      codec: "कोडेक",
      sourceCodec: "सोर्स कोडेक",
      reencoded: "री-एनकोड हुआ",
    },
    errors: {
      validation_failed: {
        title: "वीडियो लिंक जाँचें",
        description: "यहाँ बनाए या अपलोड किए गए वीडियो का लिंक दें।",
      },
      network_error: {
        title: "नेटवर्क त्रुटि",
        description: "सर्वर से संपर्क नहीं हो सका।",
      },
      unauthorized: {
        title: "साइन इन ज़रूरी है",
        description: "ऑडियो निकालने के लिए साइन इन करें।",
      },
      forbidden: {
        title: "अनुमति नहीं",
        description: "आपको यह टूल इस्तेमाल करने की अनुमति नहीं है।",
      },
      not_found: {
        title: "वीडियो नहीं मिला",
        description: "वीडियो मौजूद नहीं है या आपका नहीं है।",
      },
      server_error: {
        title: "सर्वर त्रुटि",
        description: "ऑडियो निकालते समय कुछ गड़बड़ हो गई।",
      },
      unknown_error: {
        title: "अज्ञात त्रुटि",
        description: "ऑडियो नहीं निकाला जा सका।",
      },
      unsaved_changes: {
        title: "बिना सेव किए बदलाव",
        description: "पहले अपने बदलाव सेव करें।",
      },
      conflict: {
        title: "टकराव",
        description: "किसी दूसरे अनुरोध ने इसे उसी समय बदल दिया।",
      },
      videoUnavailable:
        "वीडियो खुल नहीं सका। यहाँ बनाए या अपलोड किए गए क्लिप का सटीक videoUrl इस्तेमाल करें।",
      notVideo:
        "यह फ़ाइल ऐसा वीडियो नहीं है जिसे यह टूल पढ़ सके। MP4 या कोई दूसरा वीडियो क्लिप इस्तेमाल करें।",
      noAudioTrack:
        "इस वीडियो में कोई साउंड ट्रैक नहीं है, इसलिए निकालने के लिए कोई ऑडियो नहीं है।",
      tooLong: "साउंड ट्रैक {{minutes}} मिनट लंबी है। सीमा {{limit}} मिनट है।",
      tooLarge: "वीडियो {{limit}} MB से बड़ा है।",
      ffmpegMissing: "इस सर्वर पर ऑडियो निकालना अभी सेट नहीं है (ffmpeg नहीं है)।",
      extractFailed: "ऑडियो नहीं निकाला जा सका। फिर से कोशिश करें।",
      storeFailed: "ऑडियो फ़ाइल सेव नहीं हो सकी। फिर से कोशिश करें।",
    },
    success: {
      title: "ऑडियो निकल गया",
      description: "आपकी ऑडियो फ़ाइल तैयार है।",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    free: "मुफ़्त",
    download: "डाउनलोड",
    extracting: "साउंड ट्रैक निकाली जा रही है...",
    copied: "ओरिजिनल ट्रैक, क्वालिटी वही",
    reencoded: "{{codec}} से री-एनकोड",
  },
};
