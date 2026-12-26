import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { maintenance: "रखरखाव" },
  post: {
    title: "सेव की गई नियम फ़ाइलें पिन करें",
    titleShort: "नियम पिन करें",
    description:
      "Cortex में वे नियम फ़ाइलें पिन करता है जो अपने-आप पिन होना शुरू होने से पहले सेव हुई थीं, ताकि उनके नियम हर बातचीत में लागू हों। जिन फ़ाइलों को किसी ने अनपिन या आर्काइव किया है, वे वैसी ही रहती हैं। ट्रायल रन सिर्फ़ गिनता है।",
    container: {
      title: "नियम फ़ाइलें",
      description: "बिना पिन वाली नियम फ़ाइलें गिनें या पिन करें",
    },
    fields: {
      dryRun: { label: "ट्रायल रन", description: "सिर्फ़ गिनें, कुछ न बदलें" },
      userId: {
        label: "अकाउंट ID",
        description: "सिर्फ़ यही अकाउंट। खाली छोड़ें तो सभी अकाउंट",
      },
    },
    response: {
      files: "बिना पिन वाली फ़ाइलें",
      users: "अकाउंट",
      filesOverLimit: "प्रॉम्प्ट की सीमा से बड़ी फ़ाइलें",
      filesPinned: "पिन की गई फ़ाइलें",
    },
    success: { title: "हो गया", description: "नियम फ़ाइलें जाँची गईं" },
  },
  errors: {
    server: {
      title: "पिन नहीं हो पाया",
      description: "नियम फ़ाइलें पिन नहीं की जा सकीं",
    },
  },
};
