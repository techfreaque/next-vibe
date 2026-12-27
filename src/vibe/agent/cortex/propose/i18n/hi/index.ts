import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "बदलाव का प्रस्ताव",
    titleShort: "प्रस्ताव",
    description:
      "फ़ाइलें बदलने, हटाने या दूसरी जगह ले जाने से पहले उपयोगकर्ता को उनकी सूची दिखाता है। ज़रूरी तब, जब ऐसी फ़ाइलें हटानी या ले जानी हों जिनका नाम उपयोगकर्ता ने नहीं लिया, या ऐसी पाँच से ज़्यादा फ़ाइलें बदलनी हों। मंज़ूरी मिलने पर बदलाव सामान्य टूल से करें।",
    dynamicTitle: "मंज़ूर: {{count}} फ़ाइलें",
    plannedTitle: "{{count}} फ़ाइलें बदलें",
    status: { loading: "इंतज़ार...", done: "मंज़ूर" },
    tags: { cortex: "Cortex" },
    fields: {
      changes: {
        label: "फ़ाइलें",
        description:
          "हर वह फ़ाइल जिसे आप बदलना, हटाना या ले जाना चाहते हैं: पूरा पथ और कुछ शब्दों में कि उसके साथ क्या होगा। नई फ़ाइलों को मंज़ूरी नहीं चाहिए।",
      },
    },
    submitButton: { label: "मंज़ूर करें", loadingText: "सहेजा जा रहा है..." },
    response: {
      approved: { content: "मंज़ूर फ़ाइलें" },
      note: {
        content: "सूचना",
        text: "उपयोगकर्ता ने ये फ़ाइलें मंज़ूर कर दी हैं। अब बदलाव करें।",
      },
    },
    action: { change: "बदलें", delete: "हटाएँ", move: "ले जाएँ" },
    notConfirmed:
      "यह सूची सिर्फ़ उपयोगकर्ता मंज़ूर कर सकता है। कुछ भी नहीं बदला गया। अगर यह काम आपको किसी दूसरे असिस्टेंट ने दिया है, तो अंत में फ़ाइलों और बदलावों की सूची दें, ताकि वह उसे उपयोगकर्ता की चैट में रख सके।",
    errors: {
      validation: {
        title: "सूची जाँचें",
        description: "फ़ाइलों की सूची नहीं है या सही नहीं है।",
      },
      network: { title: "ऑफ़लाइन", description: "सर्वर से संपर्क नहीं हो पा रहा।" },
      unauthorized: { title: "लॉग इन नहीं", description: "पहले लॉग इन करें।" },
      forbidden: { title: "अनुमति नहीं", description: "यह यहाँ नहीं हो सकता।" },
      notFound: { title: "नहीं मिली", description: "यह फ़ाइल मौजूद नहीं है।" },
      server: {
        title: "सर्वर की गड़बड़ी",
        description: "कुछ गड़बड़ हुई। फिर से कोशिश करें।",
      },
      unknown: { title: "गड़बड़ी", description: "कुछ गड़बड़ हुई।" },
      unsavedChanges: {
        title: "बिना सहेजे बदलाव",
        description: "पहले उन्हें सहेजें या छोड़ दें।",
      },
      conflict: { title: "टकराव", description: "इस बीच फ़ाइलें बदल गईं।" },
    },
    success: { title: "मंज़ूर", description: "असिस्टेंट अब ये बदलाव कर सकता है।" },
  },
};
