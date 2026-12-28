import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "चैट",
  tags: {
    threads: "थ्रेड",
    import: "इम्पोर्ट",
  },
  enums: {
    source: {
      chatgpt: "ChatGPT",
      claude: "Claude",
    },
  },
  post: {
    title: "चैट हिस्ट्री इम्पोर्ट करें",
    titleShort: "चैट इम्पोर्ट करें",
    description:
      "ChatGPT या Claude की चैट हिस्ट्री ZIP या conversations.json से इम्पोर्ट करें। चैट अपनी मूल तारीखों के साथ एक निजी फ़ोल्डर में आ जाएँगी। वही फ़ाइल दोबारा इम्पोर्ट करने पर पुरानी चैट की कॉपी नहीं बनेगी।",
    intro:
      "अपनी ChatGPT और Claude हिस्ट्री साथ लाएँ। और बिना सेंसरशिप के बात जारी रखें।",
    supported: "आप ZIP या conversations.json फ़ाइल चुन सकते हैं।",
    howTo: {
      title: "अपना एक्सपोर्ट कैसे पाएँ",
      chatgpt:
        "ChatGPT की सेटिंग में डेटा कंट्रोल खोलें और डेटा एक्सपोर्ट माँगें। ईमेल में मिले लिंक से फ़ाइल डाउनलोड करें।",
      claude:
        "Claude की प्राइवेसी सेटिंग में डेटा एक्सपोर्ट माँगें। ईमेल में मिले लिंक से फ़ाइल डाउनलोड करें।",
      privacy:
        "आपकी चैट एक निजी फ़ोल्डर में जाएँगी। तस्वीरों और अटैचमेंट की जगह एक नोट दिखेगा। काम पूरा होने पर हम अपलोड की गई फ़ाइल मिटा देते हैं।",
    },
    conversations: {
      label: "चैट एक्सपोर्ट की फ़ाइल",
      description: "फ़ाइल और ZIP से निकली चैट, दोनों की सीमा {{limit}} MiB है।",
      validation: {
        required: "ZIP या conversations.json फ़ाइल चुनें।",
        tooLarge: "फ़ाइल या ZIP से निकली चैट {{limit}} MiB से बड़ी हैं।",
      },
    },
    picker: {
      prompt: "एक्सपोर्ट फ़ाइल यहाँ छोड़ें या चुनें",
      choose: "फ़ाइल चुनें",
      change: "फ़ाइल बदलें",
      clear: "फ़ाइल हटाएँ",
    },
    response: {
      source: { content: "स्रोत" },
      folderId: { content: "फ़ोल्डर ID" },
      folderUrl: { content: "फ़ोल्डर खोलें" },
      imported: { content: "इम्पोर्ट हुई बातचीत" },
      duplicates: { content: "पहले से इम्पोर्ट" },
      messages: { content: "इम्पोर्ट हुए मैसेज" },
      failed: { content: "छोड़ी गई (खाली या गड़बड़)" },
      remaining: { content: "अगली बार के लिए बाकी" },
    },
    folderName: "{{source}} से इम्पोर्ट",
    untitled: "इम्पोर्ट की गई चैट",
    placeholders: {
      image: "[इमेज इम्पोर्ट नहीं हुई]",
      attachment: "[अटैचमेंट इम्पोर्ट नहीं हुआ: {{name}}]",
      attachmentUnnamed: "[अटैचमेंट इम्पोर्ट नहीं हुआ]",
      truncated: "[इम्पोर्ट के समय मैसेज छोटा किया गया]",
    },
    uploading: "फ़ाइल अपलोड हो रही है… {{percent}}%",
    result: {
      skippedNames: "छोड़ी गई चैट",
      unnamed: "बिना शीर्षक वाली चैट {{position}}",
      imported: "{{source}} से इम्पोर्ट हुईं: {{count}}। अब ये आपकी हैं।",
      nothingNew: "कुछ नया नहीं। इस {{source}} फ़ाइल का सब कुछ पहले से यहाँ है।",
      stats:
        "इम्पोर्ट हुए मैसेज: {{messages}}। पहले से मौजूद बातचीत: {{duplicates}}। छोड़ी गई बातचीत: {{failed}}।",
      remaining:
        "बाकी बातचीत: {{remaining}}। बाकी इम्पोर्ट करने के लिए वही फ़ाइल फिर से अपलोड करें।",
      openFolder: "इम्पोर्ट की गई चैट खोलें",
      importAnother: "एक और फ़ाइल इम्पोर्ट करें",
    },
    backButton: { label: "वापस" },
    submitButton: {
      label: "इम्पोर्ट करें",
      loadingText: "इम्पोर्ट हो रहा है...",
    },
    success: {
      title: "इम्पोर्ट पूरा",
      description: "आपकी चैट हिस्ट्री आपके प्राइवेट फ़ोल्डर में है",
    },
    errors: {
      invalidZip:
        "ZIP फ़ाइल नहीं खुली। एक्सपोर्ट फिर से डाउनलोड करें या conversations.json चुनें।",
      missingConversations:
        "इस ZIP में conversations.json नहीं है। ChatGPT या Claude से मिला एक्सपोर्ट चुनें।",
      validation: {
        title: "अमान्य फ़ाइल",
        description: "फ़ाइल जाँचें और फिर से कोशिश करें",
      },
      tooLarge: "फ़ाइल या ZIP से निकली चैट {{limit}} MiB से बड़ी हैं।",
      zip: "यह ZIP आर्काइव है। इसे अनज़िप करें और conversations.json अपलोड करें।",
      invalidJson: "यह फ़ाइल सही JSON नहीं है। conversations.json अपलोड करें।",
      unknownFormat:
        "कोई ChatGPT या Claude बातचीत नहीं मिली। एक्सपोर्ट से conversations.json अपलोड करें।",
      network: {
        title: "नेटवर्क त्रुटि",
        description: "सर्वर तक नहीं पहुँच पाए। फिर से कोशिश करें।",
      },
      unauthorized: {
        title: "साइन इन ज़रूरी",
        description: "अपनी चैट हिस्ट्री इम्पोर्ट करने के लिए साइन इन करें",
      },
      forbidden: {
        title: "अनुमति नहीं",
        description: "आप यहाँ चैट इम्पोर्ट नहीं कर सकते",
      },
      notFound: {
        title: "नहीं मिला",
        description: "इम्पोर्ट की जगह नहीं मिली",
      },
      server: {
        title: "इम्पोर्ट नहीं हो पाया",
        description: "हम आपकी चैट इम्पोर्ट नहीं कर पाए। बाद में कोशिश करें।",
      },
      unknown: {
        title: "अज्ञात त्रुटि",
        description: "एक अनपेक्षित त्रुटि हुई",
      },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "आपके कुछ बदलाव सेव नहीं हुए हैं",
      },
      conflict: {
        title: "इम्पोर्ट चल रहा है",
        description:
          "आपके अकाउंट के लिए एक इम्पोर्ट पहले से चल रहा है। उसके पूरा होने तक रुकें।",
      },
    },
  },
};
