import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "मीडिया जॉब वापस लाएँ",
  action: "वापस लाएँ",
  description:
    "वह वीडियो, गाना या साउंड लाता है जिसे प्रोवाइडर ने हमारे इंतज़ार छोड़ने के बाद पूरा किया। फ़ाइल मुफ़्त में यूज़र की Studio हिस्ट्री में जुड़ जाती है।",
  tags: {
    studio: "Media Studio",
  },
  fields: {
    generationId: {
      label: "Studio जनरेशन ID",
      description: "फ़ेल या अटकी हुई Studio जनरेशन की ID।",
    },
    recovered: { label: "वापस लाया गया" },
    url: { label: "सेव की गई फ़ाइल" },
    bytes: { label: "साइज़" },
    attempts: { label: "प्रोवाइडर के जवाब" },
  },
  states: {
    ready: "पूरा, वापस लाया गया",
    running: "अभी चल रहा है",
    failed: "प्रोवाइडर पर फ़ेल",
    noRetriever: "कोई रिट्रीव API नहीं जुड़ा",
  },
  result: {
    yes: "हाँ",
    no: "नहीं",
    noRoutes: "कैटलॉग में इस मॉडल का कोई प्रोवाइडर नहीं है।",
  },
  success: {
    title: "प्रोवाइडर से पूछा गया",
    description: "इस जॉब पर प्रोवाइडर का जवाब नीचे है।",
  },
  errors: {
    unauthorized: {
      title: "साइन इन ज़रूरी",
      description: "एडमिन अकाउंट से साइन इन करें।",
    },
    forbidden: {
      title: "सिर्फ़ एडमिन के लिए",
      description: "मीडिया जॉब सिर्फ़ एडमिन वापस ला सकते हैं।",
    },
    server: {
      title: "वापस लाना फ़ेल हुआ",
      description: "वजह सर्वर लॉग में देखें।",
    },
    unknown: {
      title: "वापस लाना फ़ेल हुआ",
      description: "वजह सर्वर लॉग में देखें।",
    },
    validation: {
      title: "ग़लत ID",
      description: "किसी Studio जनरेशन का UUID डालें।",
    },
    notFound: {
      title: "जनरेशन नहीं मिली",
      description: "इस ID की कोई Studio जनरेशन नहीं है।",
    },
    conflict: {
      title: "पहले से पूरी",
      description: "इस जनरेशन की फ़ाइल पहले से मौजूद है।",
    },
    network: {
      title: "नेटवर्क एरर",
      description: "रिक्वेस्ट सर्वर तक नहीं पहुँची। फिर से कोशिश करें।",
    },
    unsaved: {
      title: "बिना सेव किए बदलाव",
      description: "पहले फ़ॉर्म भेजें या रद्द करें।",
    },
    alreadyCompleted: {
      description: "यह जनरेशन पहले से पूरी है।",
    },
    noProviderJob: {
      description:
        "इस जनरेशन की प्रोवाइडर जॉब ID नहीं है, इसलिए प्रोवाइडर से पूछा नहीं जा सकता।",
    },
    unsupportedKind: {
      description: "सिर्फ़ वीडियो, म्यूज़िक और साउंड जनरेशन वापस लाई जा सकती हैं।",
    },
  },
};
