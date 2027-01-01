import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "आने वाली अवधियाँ खोलें",
    titleShort: "अगली अवधियाँ",
    description:
      "मौजूदा अवधि खत्म होने से पहले अगली लेखा अवधि खोलता है, ताकि साल बदलने पर कोई प्रविष्टि अस्वीकार न हो।",
    tag: "अवधि",
    submit: "अभी खोलें",
    fields: {
      dryRun: { label: "ट्रायल रन", description: "सिर्फ दिखाएँ कि क्या खुलेगा" },
    },
    response: {
      company: "कंपनी",
      period: "अवधि",
      startDate: "से",
      endDate: "तक",
      failedCount: "विफल कंपनियाँ",
      dryRun: "ट्रायल रन",
      none: "हर कंपनी की अगली अवधि पहले से है या अभी समय नहीं आया।",
    },
    errors: {
      unauthorized: {
        title: "साइन इन नहीं",
        description: "इसे चलाने के लिए एडमिन के रूप में साइन इन करें",
      },
      forbidden: { title: "अनुमति नहीं", description: "इसे केवल एडमिन चला सकते हैं" },
      server: {
        title: "सर्वर त्रुटि",
        description: "अगली अवधियाँ नहीं खोली जा सकीं",
      },
      unknown: { title: "अज्ञात त्रुटि", description: "कुछ गड़बड़ हो गई" },
    },
    success: { title: "अवधियाँ जाँची गईं", description: "आने वाली अवधियाँ खुली हैं" },
  },
  task: {
    name: "आने वाली लेखा अवधियाँ खोलना",
    description: "रोज़: मौजूदा अवधि खत्म होने से पहले अगली लेखा अवधि खोलता है",
  },
};
