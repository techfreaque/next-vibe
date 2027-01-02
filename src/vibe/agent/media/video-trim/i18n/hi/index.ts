import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "वीडियो",
    trim: "ट्रिम",
    ai: "AI",
  },
  post: {
    title: "वीडियो ट्रिम करें",
    titleShort: "वीडियो ट्रिम",
    dynamicTitle: "{{start}} से {{end}} तक ट्रिम",
    description: "वीडियो का सिर्फ़ ज़रूरी हिस्सा रखें। मुफ़्त।",
    aiDescription:
      "startMs और endMs के साथ मिलीसेकंड सटीकता से वीडियो क्लिप काटें। बिना B-frame वाले H.264 MP4 के कीफ्रेम पर कट होने पर ही स्ट्रीम कॉपी करता है; वरना फ्रेम-सटीक CFR H.264 + 48 kHz स्टीरियो AAC और faststart में री-एनकोड करता है। अपने वीडियो का सटीक inputVideoUrl दें। अधिकतम 30 मिनट। मुफ़्त, बिना AI। फ़ाइल पाथ को दिखाए गए imageUrl, videoUrl, audioUrl या fileUrl से अक्षरशः कॉपी करें; फ़ाइल ID कभी खुद टाइप या दोबारा न बनाएँ।",
    inputVideoUrl: {
      label: "वीडियो",
      description:
        "अपने वीडियो का लिंक: आपकी चैट या स्टूडियो में बनाया या अपलोड किया गया क्लिप।",
      placeholder: "/api/hi-IN/vibe/agent/chat/threads/files/...mp4",
    },
    startMs: {
      label: "शुरुआत (ms)",
      description:
        "मिलीसेकंड में शुरुआती समय (जैसे 1.25 सेकंड के लिए 1250)। 0 ms से शुरू करने के लिए खाली छोड़ें।",
    },
    endMs: {
      label: "अंत (ms)",
      description:
        "मिलीसेकंड में अंतिम समय (जैसे 4.5 सेकंड के लिए 4500)। वीडियो के अंत तक रखने के लिए खाली छोड़ें।",
    },
    reencode: {
      label: "री-एनकोड अनिवार्य करें",
      description:
        "कीफ्रेम पर कट होने पर भी हमेशा फ्रेम-सटीक H.264 + AAC में री-एनकोड करें।",
    },
    backButton: {
      label: "वापस",
    },
    submitButton: {
      label: "वीडियो ट्रिम करें",
      loadingText: "ट्रिम हो रहा है...",
    },
    response: {
      videoUrl: "ट्रिम किया गया वीडियो",
      durationSeconds: "सेकंड में लंबाई",
      durationMs: "मिलीसेकंड में लंबाई",
      trimmedStartMs: "शुरुआत (ms)",
      trimmedEndMs: "अंत (ms)",
      width: "चौड़ाई",
      height: "ऊँचाई",
      reencoded: "री-एनकोड हुआ",
    },
    errors: {
      validation_failed: {
        title: "ट्रिम रेंज जांचें",
        description: "एक वीडियो लिंक और मान्य startMs / endMs मान दें।",
      },
      network_error: {
        title: "नेटवर्क त्रुटि",
        description: "सर्वर से संपर्क नहीं हो सका।",
      },
      unauthorized: {
        title: "साइन इन ज़रूरी है",
        description: "वीडियो ट्रिम करने के लिए साइन इन करें।",
      },
      forbidden: {
        title: "अनुमति नहीं है",
        description: "आपको इस टूल के उपयोग की अनुमति नहीं है।",
      },
      not_found: {
        title: "वीडियो नहीं मिला",
        description: "यह वीडियो मौजूद नहीं है या आपका नहीं है।",
      },
      server_error: {
        title: "सर्वर त्रुटि",
        description: "वीडियो ट्रिम करते समय कुछ गड़बड़ हो गई।",
      },
      unknown_error: {
        title: "अज्ञात त्रुटि",
        description: "वीडियो ट्रिम नहीं हो सका।",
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
        "वीडियो खोला नहीं जा सका। यहाँ बनाए या अपलोड किए गए क्लिप का सटीक videoUrl उपयोग करें।",
      notVideo: "यह फ़ाइल पढ़ने योग्य वीडियो नहीं है। MP4 क्लिप का उपयोग करें।",
      boundsMissing: "ट्रिम रेंज तय करने के लिए कम से कम startMs या endMs दें।",
      endBeforeStart: "endMs का मान startMs से बड़ा होना चाहिए।",
      startPastEnd: "शुरुआत {{start}} वीडियो के अंत ({{duration}}) पर या उससे आगे है।",
      endPastEnd: "अंत {{end}} वीडियो की लंबाई ({{duration}}) से आगे है।",
      tooLong:
        "ट्रिम किया गया क्लिप {{minutes}} मिनट का होगा। सीमा {{limit}} मिनट है।",
      tooLarge: "वीडियो {{limit}} MB से बड़ा है।",
      ffmpegMissing:
        "इस सर्वर पर वीडियो ट्रिमिंग अभी सेटअप नहीं है (ffmpeg अनुपलब्ध है)।",
      trimFailed: "वीडियो ट्रिम नहीं हो सका। फिर से कोशिश करें।",
      storeFailed: "ट्रिम किया गया वीडियो सहेजा नहीं जा सका। फिर से कोशिश करें।",
    },
    success: {
      title: "वीडियो ट्रिम हो गया",
      description: "आपका ट्रिम किया गया क्लिप तैयार है।",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    range: "{{start}} - {{end}}",
    free: "मुफ़्त",
    download: "डाउनलोड करें",
    trimming: "आपका वीडियो ट्रिम हो रहा है...",
    copied: "सटीक स्ट्रीम कॉपी",
    reencoded: "फ्रेम-सटीक री-एनकोड",
  },
};
