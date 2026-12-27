import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  toolsUnavailable: {
    title: "एडमिन टूल अभी कुछ देर उपलब्ध नहीं हैं",
    description: "थोड़ी देर में पेज फिर लोड करें।",
    reload: "पेज रीलोड करें",
  },
  pageRetry: {
    title: "पेज खुलने में ज़्यादा समय लग रहा है",
    description: "यह अपने आप फिर लोड होगा। आपको कुछ नहीं करना है।",
    reload: "अभी लोड करें",
  },
  formNotSent: {
    title: "आपका फ़ॉर्म नहीं भेजा गया",
    description:
      "पेज पूरा लोड नहीं हुआ था। अपना लिखा हुआ वापस पाने के लिए ब्राउज़र में पीछे जाएँ, या पेज रीलोड करके फ़ॉर्म फिर से भरें।",
    reload: "पेज रीलोड करें",
  },
};
