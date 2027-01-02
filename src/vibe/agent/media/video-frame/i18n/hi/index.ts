import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "वीडियो",
    frame: "फ्रेम",
    image: "इमेज",
  },
  post: {
    title: "वीडियो से फ्रेम सेव करें",
    titleShort: "वीडियो फ्रेम",
    dynamicTitleAt: "{{timestamp}} पर फ्रेम",
    dynamicTitleFirst: "पहला फ्रेम",
    description:
      "वीडियो का एक फ़्रेम तस्वीर के रूप में सहेजें, जैसे अगला क्लिप उसी से शुरू करने के लिए। मुफ़्त।",
    aiDescription:
      "वीडियो का एक फ्रेम इमेज के रूप में सेव करता है: आखिरी फ्रेम (डिफ़ॉल्ट), पहला फ्रेम, या किसी समय पर का फ्रेम। आखिरी फ्रेम अगले generate_video क्लिप का स्टार्ट फ्रेम बनता है, ताकि क्लिप जुड़कर लंबा सीन बनें। videoUrl दें: यहाँ बने या इस यूज़र के अपलोड किए क्लिप की सटीक videoUrl (या कोई पब्लिक https लिंक; दूसरों की फ़ाइलें नहीं चलतीं)। वैकल्पिक: position (last, first, timestamp), timestamp (सेकंड या m:ss, जैसे 14.9 या 0:14.9) और format (webp डिफ़ॉल्ट, jpeg, png बिना क्वालिटी लॉस)। मुफ़्त, बिना AI। imageUrl (generate_video में frameReferences [{url, role: first}] के रूप में इस्तेमाल करें), timestampSeconds, videoDurationSeconds, width और height लौटाता है। फ़ाइल पाथ को दिखाए गए imageUrl, videoUrl, audioUrl या fileUrl से अक्षरशः कॉपी करें; फ़ाइल ID कभी खुद टाइप या दोबारा न बनाएँ।",
    videoUrl: {
      label: "वीडियो",
      description:
        "आपके वीडियो का लिंक: आपकी चैट या स्टूडियो में बना या अपलोड किया क्लिप।",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp4",
    },
    position: {
      label: "फ्रेम",
      description:
        "आखिरी फ्रेम से अगला क्लिप शुरू होता है। पहला फ्रेम शुरुआत दिखाता है। समय चुनने पर उसी पल का फ्रेम मिलता है।",
      options: {
        last: "आखिरी फ्रेम",
        first: "पहला फ्रेम",
        timestamp: "किसी समय पर",
      },
    },
    timestamp: {
      label: "समय",
      description: "सेकंड या मिनट:सेकंड, जैसे 14.9 या 0:14.9।",
      placeholder: "0:14.9",
    },
    format: {
      label: "इमेज फ़ॉर्मैट",
      description: "WebP छोटी फ़ाइल है। PNG हर पिक्सेल रखता है। JPEG हर जगह खुलती है।",
      options: {
        webp: "WebP (छोटी फ़ाइल)",
        png: "PNG (बिना लॉस)",
        jpeg: "JPEG",
      },
    },
    backButton: {
      label: "वापस",
    },
    submitButton: {
      label: "फ्रेम सेव करें",
      loadingText: "फ्रेम सेव हो रहा है...",
    },
    response: {
      imageUrl: "फ्रेम इमेज",
      timestampSeconds: "समय (सेकंड)",
      videoDurationSeconds: "वीडियो की लंबाई (सेकंड)",
      width: "चौड़ाई",
      height: "ऊँचाई",
    },
    errors: {
      validation_failed: {
        title: "इनपुट जाँचें",
        description: "वीडियो लिंक और सही समय दें।",
      },
      network_error: {
        title: "नेटवर्क एरर",
        description: "सर्वर तक नहीं पहुँच पाए।",
      },
      unauthorized: {
        title: "साइन इन ज़रूरी",
        description: "वीडियो फ्रेम सेव करने के लिए साइन इन करें।",
      },
      forbidden: {
        title: "अनुमति नहीं",
        description: "आपको यह टूल इस्तेमाल करने की अनुमति नहीं है।",
      },
      not_found: {
        title: "वीडियो नहीं मिला",
        description: "यह वीडियो मौजूद नहीं है या आपका नहीं है।",
      },
      server_error: {
        title: "सर्वर एरर",
        description: "फ्रेम सेव करते समय कुछ गड़बड़ हुई।",
      },
      unknown_error: {
        title: "अज्ञात एरर",
        description: "फ्रेम सेव नहीं हो सका।",
      },
      unsaved_changes: {
        title: "बदलाव सेव नहीं हुए",
        description: "पहले अपने बदलाव सेव करें।",
      },
      conflict: {
        title: "टकराव",
        description: "किसी और रिक्वेस्ट ने इसे उसी समय बदल दिया।",
      },
      videoUnavailable:
        "वीडियो नहीं खुला। यहाँ बने या अपलोड किए क्लिप की सटीक videoUrl इस्तेमाल करें।",
      notVideo: "यह फ़ाइल ऐसा वीडियो नहीं है जिसे यह टूल पढ़ सके। MP4 क्लिप इस्तेमाल करें।",
      badTimestamp:
        "{{timestamp}} सही समय नहीं है। सेकंड या मिनट:सेकंड लिखें, जैसे 14.9 या 0:14.9।",
      timestampMissing: "समय लिखें, जैसे 0:14.9, या पहला या आखिरी फ्रेम चुनें।",
      pastEnd:
        "{{timestamp}} वीडियो खत्म होने के बाद है। वीडियो {{duration}} लंबा है।",
      tooLarge: "वीडियो {{limit}} MB से बड़ा है।",
      ffmpegMissing: "इस सर्वर पर फ्रेम एक्सपोर्ट अभी सेट नहीं है (ffmpeg नहीं है)।",
      extractFailed: "इस वीडियो से फ्रेम नहीं पढ़ा जा सका। फिर से कोशिश करें।",
      storeFailed: "फ्रेम सेव नहीं हो सका। फिर से कोशिश करें।",
    },
    success: {
      title: "फ्रेम सेव हो गया",
      description: "फ्रेम इमेज के रूप में सेव है।",
    },
  },
  widget: {
    saveFrame: "फ्रेम सेव करें",
    saveFrameHint: "आखिरी, पहला या किसी समय का फ्रेम इमेज के रूप में सेव करें",
    takenAt: "{{duration}} में से {{timestamp}} पर",
    size: "{{width}} x {{height}}",
    free: "मुफ़्त",
    download: "डाउनलोड",
    extracting: "फ्रेम पढ़ा जा रहा है...",
    useAsStart: "इससे नया क्लिप शुरू करें",
  },
};
