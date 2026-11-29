import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    titleShort: "लीड वॉलेट (लेगेसी)",
    title: "लीड-वॉलेट ख़र्च (लेगेसी)",
    description:
      'लेगेसी। लीड वॉलेट पर दर्ज सभी उपयोग कटौतियों का जोड़, जिनमें गेस्ट, साइन-इन अकाउंट और एडमिन तीनों के फ़्री क्रेडिट होते हैं (सिर्फ़ गेस्ट नहीं, और पेड क्रेडिट नहीं)। इसके बजाय "स्रोत के हिसाब से खर्च हुए क्रेडिट" (credits-spent-by-source) या दैनिक सीमा के लिए "फ़्री-टियर खर्च" इस्तेमाल करें।',
    fields: {
      resolution: { label: "रेज़ोल्यूशन", description: "गणना की समय-अवधि" },
      range: { label: "रेंज", description: "क्वेरी की समय-सीमा" },
      lookback: {
        label: "लुकबैक",
        description: "रेंज शुरू होने से पहले के अतिरिक्त बार",
      },
      result: {
        label: "लीड-वॉलेट ख़र्च (लेगेसी)",
        description: "आउटपुट टाइम सीरीज़",
      },
      meta: { label: "मेटा", description: "नोड एक्ज़ीक्यूशन मेटाडेटा" },
    },
    success: {
      title: "लीड-वॉलेट ख़र्च की गणना हो गई",
      description: "लीड-वॉलेट ख़र्च की सीरीज़ लौटाई गई",
    },
    errors: {
      unauthorized: {
        title: "अनधिकृत",
        description: "लॉगिन ज़रूरी है",
      },
      forbidden: { title: "अनुमति नहीं", description: "एडमिन एक्सेस ज़रूरी है" },
      server: { title: "सर्वर एरर", description: "क्वेरी फ़ेल हुई" },
      unknown: {
        title: "अज्ञात एरर",
        description: "कोई अनपेक्षित एरर आया",
      },
      validation: {
        title: "वैलिडेशन फ़ेल हुआ",
        description: "रिक्वेस्ट के पैरामीटर गलत हैं",
      },
      notFound: { title: "नहीं मिला", description: "नहीं मिला" },
      conflict: { title: "टकराव", description: "टकराव" },
      network: {
        title: "नेटवर्क एरर",
        description: "नेटवर्क रिक्वेस्ट फ़ेल हुई",
      },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "पहले बदलाव सेव करें",
      },
    },
  },
};
