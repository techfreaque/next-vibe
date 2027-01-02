import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "मीडिया Cortex में रखें",
    titleShort: "Cortex में रखें",
    description:
      "तस्वीर, वीडियो या रिकॉर्डिंग हमेशा के लिए रखें, भले ही आप उसकी चैट हटा दें।",
    aiDescription:
      "बनाई गई या अपलोड की गई फ़ाइल को हमेशा के लिए रखता है। /gens/ और /uploads/ चैट से जुड़े अपने-आप बनने वाले कलेक्शन हैं: चैट हटाने पर उसका मीडिया भी हट जाता है। यह टूल फ़ाइल की एक अलग कॉपी रखता है और एक Cortex फ़ाइल लिखता है जो उसे दिखाती है (डिफ़ॉल्ट फ़ोल्डर /documents/media/)। बाद में चैट हटाने से कॉपी पर कोई असर नहीं पड़ता। source दें: cortex-list से मिला /gens/ या /uploads/ पाथ, या यहाँ बनाई या अपलोड की गई फ़ाइल का सटीक सेव्ड फ़ाइल URL (imageUrl, audioUrl, videoUrl)। path वैकल्पिक: Cortex फ़ाइल कहाँ जाए, /documents/ या /memories/ के अंदर, आख़िर में .md। title वैकल्पिक। इनकॉग्निटो चैट में उपलब्ध नहीं। path, link (फ़ाइल की ओर इशारा करने के लिए नोट में लिखें; जगह या नाम बदलने पर भी चलता है) और mediaUrl लौटाता है (mediaUrl को दूसरे मीडिया टूल में इनपुट की तरह इस्तेमाल करें)। फ़ाइल पाथ को दिखाए गए imageUrl, videoUrl, audioUrl या fileUrl से अक्षरशः कॉपी करें; फ़ाइल ID कभी खुद टाइप या दोबारा न बनाएँ। सहेजी हुई कॉपी मिटाने के लिए उसका Cortex पाथ दें। पहले जाँचने के लिए cortex-preview में change=delete चुनें।",
    dynamicTitle: "{{path}} में सेव हुआ",
    status: {
      loading: "सेव हो रहा है...",
      done: "सेव हो गया",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      source: {
        label: "रखने वाली फ़ाइल",
        description: "/gens/ या /uploads/ पाथ, या आपकी किसी फ़ाइल का सेव्ड URL",
        placeholder: "/gens/images/2026-12/red-fox-...md",
      },
      path: {
        label: "इस नाम से सेव करें",
        description:
          "/documents/ या /memories/ के अंदर Cortex फ़ाइल। खाली: /documents/media/<name>.md",
        placeholder: "/documents/media/red-fox.md",
      },
      title: {
        label: "टाइटल",
        description: "Cortex फ़ाइल का हेडिंग। खाली: प्रॉम्प्ट या फ़ाइल का नाम",
      },
    },
    submitButton: {
      label: "Cortex में रखें",
      loadingText: "सेव हो रहा है...",
    },
    response: {
      path: { content: "Cortex पाथ" },
      link: { content: "नोट के लिए लिंक" },
      mediaUrl: { content: "मीडिया URL" },
      mimeType: { content: "टाइप" },
      size: { text: "साइज़" },
    },
    errors: {
      validation: {
        title: "इनपुट जाँचें",
        description: "/gens/ या /uploads/ पाथ, या सेव्ड फ़ाइल URL दें",
      },
      network: { title: "ऑफ़लाइन", description: "सर्वर तक नहीं पहुँच पाए" },
      unauthorized: { title: "लॉग इन नहीं हैं", description: "पहले लॉग इन करें" },
      forbidden: {
        title: "अनुमति नहीं",
        description: "यह फ़ाइल आपके Cortex में सेव नहीं हो सकती",
      },
      notFound: {
        title: "फ़ाइल नहीं मिली",
        description: "फ़ाइल मौजूद नहीं है या आपकी नहीं है",
      },
      server: { title: "सर्वर एरर", description: "सेव नहीं हो पाया" },
      unknown: { title: "एरर", description: "कुछ गड़बड़ हो गई" },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "पहले सेव करें या छोड़ दें",
      },
      conflict: {
        title: "नाम पहले से है",
        description: "इस पाथ पर एक Cortex फ़ाइल पहले से मौजूद है",
      },
      sourceNotFound:
        "वह फ़ाइल नहीं मिली। cortex-list से मिला /gens/ या /uploads/ पाथ, या अपनी बनाई या अपलोड की गई फ़ाइल का सटीक सेव्ड URL इस्तेमाल करें।",
      incognito:
        "इनकॉग्निटो मीडिया कभी आपके अकाउंट में सेव नहीं होता। इसे रखने के लिए फ़ाइल को सामान्य चैट में खोलें।",
      tooLarge: "फ़ाइल {{limit}} MB से बड़ी है।",
      destinationNotWritable:
        "फ़ाइल को /documents/ या /memories/ के अंदर सेव करें, जैसे /documents/media/name.md।",
      destinationExists: "{{path}} पहले से मौजूद है। दूसरा पाथ चुनें या इसे खाली छोड़ दें।",
      storeFailed: "कॉपी सेव नहीं हो पाई। फिर से कोशिश करें।",
    },
    success: {
      title: "Cortex में रख लिया",
      description: "चैट हटने पर भी फ़ाइल बनी रहेगी",
    },
    widget: {
      deleteHint:
        "सहेजी हुई कॉपी मिटाने के लिए उसका Cortex पाथ दें। पहले जाँचने के लिए cortex-preview में change=delete चुनें।",
      keptHint: "यह कॉपी आपकी है: जिस चैट से यह आई, उसे हटाने पर भी यह नहीं हटेगी।",
      open: "Cortex में खोलें",
    },
  },
};
