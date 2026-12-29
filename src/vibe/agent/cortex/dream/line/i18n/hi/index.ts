import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "दूसरों से मिली बात पर फ़ैसला",
    titleShort: "दूसरों की बात",
    description: "किसी मेल, पेज या जवाब में लिखी बात अपने नोट्स में लें या हटा दें।",
    tags: { cortex: "Cortex" },
    status: { loading: "सेव हो रहा है...", done: "सेव हो गया" },
    fields: {
      id: { label: "लाइन" },
      choice: { label: "क्या करें" },
    },
    choices: { fact: "सही है", deleted: "हटाएँ", open: "वापस लाएँ" },
    buttons: {
      keep: "अब भी सही है",
      outdated: "अब सही नहीं, हटाएँ",
      adopt: "मेरे नोट्स में जोड़ें",
      discard: "छोड़ दें",
    },
    response: { state: { content: "फ़ैसला" } },
    states: { fact: "आपके नोट्स में है", deleted: "हटा दी गई" },
    gone: "यह लाइन अब नहीं है।",
    errors: {
      validation: {
        title: "सत्यापन त्रुटि",
        description: "आपका चुनाव सेव नहीं हो सका।",
      },
      network: { title: "नेटवर्क त्रुटि", description: "आपका चुनाव सेव नहीं हो सका।" },
      unauthorized: {
        title: "अनधिकृत",
        description: "आपका चुनाव सेव नहीं हो सका।",
      },
      forbidden: { title: "निषिद्ध", description: "आपका चुनाव सेव नहीं हो सका।" },
      notFound: { title: "नहीं मिला", description: "आपका चुनाव सेव नहीं हो सका।" },
      server: { title: "सर्वर त्रुटि", description: "आपका चुनाव सेव नहीं हो सका।" },
      unknown: { title: "अज्ञात त्रुटि", description: "आपका चुनाव सेव नहीं हो सका।" },
      unsavedChanges: {
        title: "असहेजे गए परिवर्तन",
        description: "आपका चुनाव सेव नहीं हो सका।",
      },
      conflict: { title: "संघर्ष", description: "आपका चुनाव सेव नहीं हो सका।" },
    },
    success: {
      title: "सेव हो गया",
      description: "किसी मेल, पेज या जवाब में लिखी बात अपने नोट्स में लें या हटा दें।",
    },
  },
};
