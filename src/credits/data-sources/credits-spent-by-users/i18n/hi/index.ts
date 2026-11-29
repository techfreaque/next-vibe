import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    titleShort: "यूज़र वॉलेट (लेगेसी)",
    title: "यूज़र-वॉलेट पैक खर्च (लेगेसी)",
    description:
      'लेगेसी। यूज़र वॉलेट पर दर्ज सभी उपयोग कटौतियों का जोड़: केवल पैक क्रेडिट (सब्सक्रिप्शन, खरीदे गए पैक, रेफ़रल और एडमिन ग्रांट, एडमिन अकाउंट सहित), जिसमें साइन-इन यूज़र के फ़्री क्रेडिट शामिल नहीं हैं। इसके बजाय "स्रोत के हिसाब से खर्च हुए क्रेडिट" (credits-spent-by-source) इस्तेमाल करें।',
    fields: {
      resolution: { label: "रेज़ोल्यूशन", description: "कंप्यूटेशन की समय-सीमा" },
      range: { label: "रेंज", description: "क्वेरी की समय सीमा" },
      lookback: { label: "लुकबैक", description: "रेंज शुरू होने से पहले के अतिरिक्त बार" },
      result: {
        label: "यूज़र-वॉलेट पैक खर्च (लेगेसी)",
        description: "आउटपुट टाइम सीरीज़",
      },
      meta: { label: "मेटा", description: "नोड एक्ज़ीक्यूशन का मेटाडेटा" },
    },
    success: {
      title: "यूज़र-वॉलेट पैक खर्च की गणना हो गई",
      description: "यूज़र-वॉलेट पैक खर्च की सीरीज़ लौटाई गई",
    },
    errors: {
      unauthorized: { title: "अनधिकृत", description: "ऑथेंटिकेशन ज़रूरी है" },
      forbidden: { title: "प्रतिबंधित", description: "एडमिन एक्सेस ज़रूरी है" },
      server: { title: "सर्वर एरर", description: "क्वेरी फ़ेल हुई" },
      unknown: { title: "अज्ञात एरर", description: "कुछ अनपेक्षित हुआ" },
      validation: { title: "वैलिडेशन फ़ेल", description: "रिक्वेस्ट पैरामीटर गलत हैं" },
      notFound: { title: "नहीं मिला", description: "नहीं मिला" },
      conflict: { title: "टकराव", description: "टकराव" },
      network: { title: "नेटवर्क एरर", description: "नेटवर्क रिक्वेस्ट फ़ेल हुई" },
      unsavedChanges: {
        title: "बिना सेव बदलाव",
        description: "पहले बदलाव सेव करें",
      },
    },
  },
};
