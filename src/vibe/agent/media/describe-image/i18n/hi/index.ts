import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    image: "इमेज",
    vision: "विज़न",
    ai: "AI",
  },
  post: {
    title: "इमेज का वर्णन करें",
    titleShort: "इमेज का वर्णन करें",
    dynamicTitle: "वर्णन: {{filename}}",
    description: "तस्वीर में क्या है, शब्दों में जानें। आपकी सेटिंग का विज़न मॉडल उसे देखता है।",
    aiDescription:
      "अपनी सेटिंग में चुने गए विज़न मॉडल से इमेज का वर्णन करवाएँ। फ़ाइल पाथ को दिखाए गए imageUrl, videoUrl, audioUrl या fileUrl से अक्षरशः कॉपी करें; फ़ाइल ID कभी खुद टाइप या दोबारा न बनाएँ। यह केवल fileUrl और context लेता है: model नाम का कोई फ़ील्ड नहीं है, और कोई कॉल दूसरा मॉडल नहीं चुन सकती।",
    fileUrl: {
      label: "इमेज URL",
      description:
        "ज़रूरी इमेज URL या पाथ। अटैचमेंट पाथ, Cortex पाथ, imageUrl, या सीधे HTTP(S) इमेज URL (वेब पेज नहीं) को हूबहू कॉपी करें; बिना इमेज URL या पाथ के describe_image कॉल न करें।",
    },
    context: {
      label: "संदर्भ",
      description: "वर्णन को दिशा देने के लिए वैकल्पिक संदर्भ",
      placeholder: "इस इमेज का वर्णन करें, खासकर...",
    },
    submitButton: {
      label: "इमेज का वर्णन करें",
      loadingText: "वर्णन हो रहा है...",
    },
    response: {
      text: "वर्णन",
      model: "इस्तेमाल हुआ मॉडल",
      creditCost: "खर्च हुए क्रेडिट",
    },
    errors: {
      validation_failed: {
        title: "वैलिडेशन एरर",
        description: "इमेज अपलोड करें या सार्वजनिक रूप से उपलब्ध इमेज का सीधा लिंक दें।",
      },
      network_error: {
        title: "नेटवर्क एरर",
        description: "विज़न सर्विस से कनेक्ट नहीं हो पाया",
      },
      unauthorized: {
        title: "अनधिकृत",
        description: "यह फ़ीचर इस्तेमाल करने के लिए साइन इन करें",
      },
      forbidden: {
        title: "मना है",
        description: "आपको यह फ़ीचर इस्तेमाल करने की अनुमति नहीं है",
      },
      not_found: {
        title: "नहीं मिला",
        description: "इमेज नहीं मिला",
      },
      remoteDownloadTimedOut:
        "चित्र डाउनलोड होने में तय समय से ज़्यादा लग गया। चित्र अपलोड करें या मूल फ़ाइल का कोई दूसरा सीधा लिंक दें।",
      server_error: {
        title: "सर्वर एरर",
        description: "इमेज का वर्णन करते समय अनपेक्षित एरर आया",
      },
      unknown_error: {
        title: "अज्ञात एरर",
        description: "कोई अज्ञात एरर आया",
      },
      unsaved_changes: {
        title: "बिना सेव किए बदलाव",
        description: "वर्णन करने से पहले अपने बदलाव सेव करें",
      },
      conflict: {
        title: "टकराव",
        description: "टकराव हो गया",
      },
      noVisionModel: "इमेज के लिए कोई विज़न मॉडल कॉन्फ़िगर नहीं है",
      descriptionFailed: "इमेज का वर्णन नहीं हो पाया: {{error}}",
      contentRefused:
        "{{model}} ने इस इमेज का विवरण देने से मना कर दिया। ये मॉडल इसका विवरण दे सकते हैं: {{models}}। यूज़र से इनमें से कोई एक इमेज मॉडल के रूप में चुनने को कहें, फिर दोबारा कोशिश करें।",
      pickedModelUnavailable:
        "आपका इमेज मॉडल {{model}} अभी यहाँ नहीं चल सकता। ये मॉडल इमेज का विवरण दे सकते हैं: {{models}}। इनमें से एक चुनें और फिर से कोशिश करें।",
      insufficientCredits: "क्रेडिट कम हैं। बैलेंस: {{balance}}, ज़रूरी: {{minimum}}",
      balanceCheckFailed: "आपका क्रेडिट बैलेंस जाँचा नहीं जा सका",
      creditsFailed: "क्रेडिट नहीं कट पाए",
    },
    success: {
      title: "इमेज का वर्णन हो गया",
      description: "इमेज का वर्णन सफलतापूर्वक हो गया",
    },
  },
};
