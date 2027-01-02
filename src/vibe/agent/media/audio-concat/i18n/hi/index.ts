import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    audio: "ऑडियो",
    concat: "जोड़ना",
    ai: "AI",
  },
  post: {
    title: "ऑडियो क्लिप जोड़ें",
    titleShort: "ऑडियो जोड़ें",
    dynamicTitle: "{{count}} क्लिप जोड़ें",
    description:
      "कई MP3 क्लिप जोड़कर एक फ़ाइल बनाएँ, जैसे ऑडियोबुक या लंबी कहानी के लिए। मुफ़्त।",
    aiDescription:
      "2 से 50 MP3 क्लिप को दिए गए क्रम में एक MP3 फ़ाइल में जोड़ता है। कई टेक्स्ट-टू-स्पीच हिस्सों को एक ऑडियोबुक या कहानी में बदलने के लिए इस्तेमाल करें। audioUrls दें: यहाँ बनी या इसी यूज़र की अपलोड की गई क्लिप के सटीक audioUrl (या कोई सार्वजनिक https लिंक; दूसरों की फ़ाइलें नहीं चलतीं)। सभी क्लिप का सैंपल रेट और चैनल संख्या एक जैसी होनी चाहिए; एक ही आवाज़ की क्लिप में यह हमेशा एक जैसी होती है। मुफ़्त। audioUrl, durationSeconds और clipCount लौटाता है। फ़ाइल पाथ को दिखाए गए imageUrl, videoUrl, audioUrl या fileUrl से अक्षरशः कॉपी करें; फ़ाइल ID कभी खुद टाइप या दोबारा न बनाएँ।",
    form: {
      title: "ऑडियो जोड़ें",
      description: "क्लिप के लिंक चलाने के क्रम में डालें",
    },
    audioUrls: {
      label: "चलाने के क्रम में क्लिप",
      description:
        "हर लाइन में एक MP3 लिंक, पहली क्लिप सबसे ऊपर। सिर्फ़ आपकी क्लिप: आपकी चैट या स्टूडियो में बनी या अपलोड की गई फ़ाइलें। कोई सार्वजनिक https लिंक भी चलेगा।",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp3",
    },
    backButton: {
      label: "वापस",
    },
    submitButton: {
      label: "क्लिप जोड़ें",
      loadingText: "जोड़ रहे हैं...",
    },
    response: {
      audioUrl: "जुड़ी हुई फ़ाइल",
      durationSeconds: "सेकंड में लंबाई",
      clipCount: "जोड़ी गई क्लिप",
    },
    errors: {
      validation_failed: {
        title: "क्लिप जाँचें",
        description: "2 से 50 क्लिप लिंक दें।",
      },
      network_error: {
        title: "नेटवर्क एरर",
        description: "सर्वर तक नहीं पहुँच सके।",
      },
      unauthorized: {
        title: "साइन इन ज़रूरी",
        description: "ऑडियो क्लिप जोड़ने के लिए साइन इन करें।",
      },
      forbidden: {
        title: "अनुमति नहीं",
        description: "आपको यह टूल इस्तेमाल करने की अनुमति नहीं है।",
      },
      not_found: {
        title: "क्लिप नहीं मिली",
        description: "कोई क्लिप मौजूद नहीं है या आपकी नहीं है।",
      },
      server_error: {
        title: "सर्वर एरर",
        description: "क्लिप जोड़ते समय कुछ गड़बड़ हो गई।",
      },
      unknown_error: {
        title: "अज्ञात एरर",
        description: "क्लिप जोड़ी नहीं जा सकीं।",
      },
      unsaved_changes: {
        title: "बिना सेव किए बदलाव",
        description: "पहले अपने बदलाव सेव करें।",
      },
      conflict: {
        title: "टकराव",
        description: "किसी दूसरे अनुरोध ने इसे उसी समय बदल दिया।",
      },
      clipUnavailable:
        "क्लिप {{position}} खुल नहीं सकी। यहाँ बनाई या अपलोड की गई क्लिप का सटीक audioUrl इस्तेमाल करें।",
      notMp3: "क्लिप {{position}} MP3 फ़ाइल नहीं है। सिर्फ़ MP3 क्लिप जोड़ी जा सकती हैं।",
      formatMismatch:
        "क्लिप {{position}} {{found}} है, क्लिप 1 {{expected}} है। एक ही फ़ॉर्मेट की क्लिप जोड़ें, जैसे एक ही आवाज़ की क्लिप।",
      tooLong: "जुड़ी हुई फ़ाइल {{minutes}} मिनट लंबी होगी। सीमा {{limit}} मिनट है।",
      tooLarge: "क्लिप मिलाकर {{limit}} MB से बड़ी हैं। एक बार में कम क्लिप जोड़ें।",
      storeFailed: "जुड़ी हुई फ़ाइल सेव नहीं हो सकी। फिर से कोशिश करें।",
    },
    success: {
      title: "ऑडियो जुड़ गया",
      description: "आपकी क्लिप अब एक फ़ाइल हैं।",
    },
  },
  widget: {
    format: "{{rate}} Hz, {{channels}}",
    mono: "मोनो",
    stereo: "स्टीरियो",
    clips: "{{count}} क्लिप",
    duration: "{{minutes}}:{{seconds}}",
    free: "मुफ़्त",
    download: "डाउनलोड",
    joining: "आपकी क्लिप जोड़ी जा रही हैं...",
  },
};
