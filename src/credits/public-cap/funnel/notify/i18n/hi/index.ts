import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "फ़्री कैपेसिटी मेल",
  action: "बाकी मेल भेजें",
  description:
    "उन साइन-इन विज़िटर को ईमेल करता है जिन्होंने कहा था कि फ़्री क्रेडिट का अगला घंटे का स्लॉट खुलते ही बताया जाए।",
  sent: "भेजे गए मेल",
  skipped: "छोड़े गए",
  mail: {
    subject: "{{appName}} पर फ़्री क्रेडिट वापस आ गए",
    preview: "फ़्री कैपेसिटी का अगला घंटा अभी खुला है।",
    greeting: "नमस्ते {{name}},",
    body: "{{appName}} पर फ़्री कैपेसिटी का अगला घंटा अभी खुला है। आपकी चैट वहीं हैं जहाँ आपने छोड़ी थीं।",
    button: "चैट पर वापस जाएं",
    plan: "इंतज़ार नहीं करना? प्लान पर कोई फ़्री सीमा लागू नहीं होती: {{planPrice}} हर महीने, {{planCredits}} क्रेडिट।",
    footer: "यह मेल आपको सिर्फ़ एक बार मिलेगा, क्योंकि आपने चैट में इसे माँगा था।",
  },
  success: {
    title: "मेल भेज दिए गए",
    description: "सभी बाकी सूचनाएं भेज दी गईं।",
  },
  errors: {
    failed: {
      title: "मेल नहीं भेजे जा सके",
      description: "वजह सर्वर लॉग में देखें।",
    },
  },
};
