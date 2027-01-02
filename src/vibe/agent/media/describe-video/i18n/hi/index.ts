import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "वीडियो",
    vision: "विज़न",
    ai: "AI",
  },
  post: {
    title: "वीडियो का वर्णन करें",
    titleShort: "वीडियो का वर्णन करें",
    dynamicTitle: "वर्णन: {{filename}}",
    description:
      "वीडियो में क्या होता है, शब्दों में जानें। आपकी सेटिंग का विज़न मॉडल उसे देखता है।",
    aiDescription:
      "अपनी सेटिंग में चुने गए विज़न मॉडल से वीडियो का वर्णन करवाएँ। फ़ाइल पाथ को दिखाए गए imageUrl, videoUrl, audioUrl या fileUrl से अक्षरशः कॉपी करें; फ़ाइल ID कभी खुद टाइप या दोबारा न बनाएँ। यह केवल fileUrl और context लेता है: model नाम का कोई फ़ील्ड नहीं है, और कोई कॉल दूसरा मॉडल नहीं चुन सकती।",
    fileUrl: {
      label: "वीडियो URL",
      description:
        "वीडियो फ़ाइल: इस चैट का videoUrl या अटैचमेंट पाथ, या MP4 या WebM फ़ाइल का सीधा लिंक। वीडियो दिखाने वाला पेज (TikTok, YouTube, कोई पोस्ट) फ़ाइल नहीं है।",
    },
    context: {
      label: "संदर्भ",
      description: "वर्णन को दिशा देने के लिए वैकल्पिक संदर्भ",
      placeholder: "इस वीडियो का वर्णन करें, खासकर...",
    },
    submitButton: {
      label: "वीडियो का वर्णन करें",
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
        description: "सही वीडियो URL दें",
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
        description: "वीडियो नहीं मिला",
      },
      server_error: {
        title: "सर्वर एरर",
        description: "वीडियो का वर्णन करते समय अनपेक्षित एरर आया",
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
      noVisionModel: "वीडियो के लिए कोई विज़न मॉडल कॉन्फ़िगर नहीं है",
      inlineVideoSizeLimit:
        "यह वीडियो इतना बड़ा है कि इसे विज़न मॉडल को नहीं भेजा जा सकता।",
      descriptionFailed: "वीडियो का वर्णन नहीं हो पाया: {{error}}",
      contentRefused:
        "{{model}} ने इस वीडियो का विवरण देने से मना कर दिया। ये मॉडल इसका विवरण दे सकते हैं: {{models}}। यूज़र से इनमें से कोई एक वीडियो मॉडल के रूप में चुनने को कहें, फिर दोबारा कोशिश करें।",
      pickedModelUnavailable:
        "आपका वीडियो मॉडल {{model}} अभी यहाँ नहीं चल सकता। ये मॉडल वीडियो का विवरण दे सकते हैं: {{models}}। इनमें से एक चुनें और फिर से कोशिश करें।",
      insufficientCredits: "क्रेडिट कम हैं। बैलेंस: {{balance}}, ज़रूरी: {{minimum}}",
      balanceCheckFailed: "आपका क्रेडिट बैलेंस जाँचा नहीं जा सका",
      unplayableVideo:
        "इस फ़ाइल में चलने लायक वीडियो तस्वीर नहीं है (सिर्फ़ ऑडियो, या बिना फ़्रेम वाला वीडियो), इसलिए इसका वर्णन नहीं हो सकता। असली फ़ुटेज वाला MP4 या WebM भेजें।",
      stillImageNotVideo:
        "यह फ़ाइल एक स्थिर तस्वीर है, वीडियो नहीं। तस्वीरों के लिए describe_image इस्तेमाल करें।",
      webPageNotVideo:
        "इस लिंक से वेब पेज मिला है, वीडियो फ़ाइल नहीं। सीधे MP4 या WebM वीडियो URL दें, या उपयोगकर्ता से वीडियो अपलोड करने को कहें।",
      creditsFailed: "क्रेडिट नहीं कट पाए",
    },
    success: {
      title: "वीडियो का वर्णन हो गया",
      description: "वीडियो का वर्णन सफलतापूर्वक हो गया",
    },
  },
};
