import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    audio: "ऑडियो",
    analysis: "विश्लेषण",
    ai: "AI",
  },
  post: {
    title: "ऑडियो का ब्योरा",
    titleShort: "ऑडियो का ब्योरा",
    dynamicTitle: "सुनें: {{filename}}",
    description:
      "जानें कि रिकॉर्डिंग में क्या कहा या बजाया गया है और आवाज़ साफ़ है या नहीं।",
    aiDescription:
      "ऑडियो समझने वाले AI मॉडल से एक ऑडियो फ़ाइल सुनवाता है और लिखित ब्योरा देता है: क्या बोला गया, आवाज़ें, संगीत, बाकी आवाज़ें, साथ में क्वालिटी जाँच (दबी या फीकी आवाज़, क्लिपिंग, शोर, आर्टिफ़ैक्ट, क्लिक, कटे हुए शब्द) टाइमस्टैम्प के साथ और एक लाइन का फ़ैसला। टेक्स्ट-टू-स्पीच क्लिप को concat_audio से जोड़ने से पहले जाँचने के लिए इस्तेमाल करें। fileUrl दें: यहाँ बनाई या अपलोड की गई फ़ाइल का सटीक audioUrl, या कोई सीधा HTTP(S) ऑडियो लिंक। context में बताएँ कि किस बात पर ध्यान देना है। मॉडल की टोकन कीमत के हिसाब से चार्ज होता है। फ़ाइल पाथ को दिखाए गए imageUrl, videoUrl, audioUrl या fileUrl से अक्षरशः कॉपी करें; फ़ाइल ID कभी खुद टाइप या दोबारा न बनाएँ। यह केवल fileUrl और context लेता है: model नाम का कोई फ़ील्ड नहीं है, और कोई कॉल दूसरा मॉडल नहीं चुन सकती।",
    fileUrl: {
      label: "ऑडियो URL",
      description:
        "ऑडियो फ़ाइल: इस चैट का audioUrl या अटैचमेंट पाथ, या ऑडियो फ़ाइल का सीधा लिंक। प्लेयर वाला पेज (Spotify, SoundCloud, YouTube) फ़ाइल नहीं है।",
    },
    context: {
      label: "किस पर ध्यान दें",
      description: "वैकल्पिक: जाँच को दिशा दें, जैसे कोई ख़ास समस्या",
      placeholder: "देखें कि आवाज़ दबी हुई तो नहीं लगती...",
    },
    submitButton: {
      label: "ऑडियो का ब्योरा दें",
      loadingText: "सुन रहे हैं...",
    },
    response: {
      text: "ब्योरा",
      model: "इस्तेमाल हुआ मॉडल",
      creditCost: "लगे क्रेडिट",
    },
    errors: {
      authenticatedAudioLink:
        "ऑडियो यहाँ अपलोड करें और उसका लिंक इस्तेमाल करें, या ऐसा सीधा ऑडियो लिंक दें जिसे खोलने के लिए साइन इन न करना पड़े।",
      validation_failed: {
        title: "लिंक जाँचें",
        description: "सही ऑडियो लिंक दें",
      },
      network_error: {
        title: "नेटवर्क एरर",
        description: "ऑडियो मॉडल तक नहीं पहुँच पाए",
      },
      unauthorized: {
        title: "साइन इन ज़रूरी है",
        description: "यह टूल इस्तेमाल करने के लिए साइन इन करें",
      },
      forbidden: {
        title: "अनुमति नहीं",
        description: "आपको इस टूल को इस्तेमाल करने की अनुमति नहीं है",
      },
      not_found: {
        title: "ऑडियो नहीं मिला",
        description: "ऑडियो फ़ाइल नहीं मिली या आपकी नहीं है",
      },
      server_error: {
        title: "सर्वर एरर",
        description: "ऑडियो सुनते समय कुछ गड़बड़ हो गई",
      },
      unknown_error: {
        title: "अनजान एरर",
        description: "ऑडियो का ब्योरा नहीं बन पाया",
      },
      unsaved_changes: {
        title: "बिना सेव किए बदलाव",
        description: "पहले अपने बदलाव सेव करें",
      },
      conflict: {
        title: "टकराव",
        description: "किसी दूसरी रिक्वेस्ट ने इसे उसी समय बदल दिया",
      },
      noVisionModel: "इस अकाउंट के लिए कोई ऑडियो मॉडल सेट नहीं है",
      audioPayloadTooLarge:
        "{{model}} के लिए ऑडियो फ़ाइल बहुत बड़ी है। छोटी फ़ाइल अपलोड करें या ऑडियो का छोटा हिस्सा भेजें।",
      descriptionFailed: "ऑडियो का ब्योरा नहीं बन पाया: {{error}}",
      contentRefused:
        "{{model}} ने इस ऑडियो का विवरण देने से मना कर दिया। ये मॉडल इसका विवरण दे सकते हैं: {{models}}। यूज़र से इनमें से कोई एक ऑडियो मॉडल के रूप में चुनने को कहें, फिर दोबारा कोशिश करें।",
      pickedModelUnavailable:
        "आपका ऑडियो मॉडल {{model}} अभी यहाँ नहीं चल सकता। ये मॉडल ऑडियो का विवरण दे सकते हैं: {{models}}। इनमें से एक चुनें और फिर से कोशिश करें।",
      insufficientCredits: "क्रेडिट कम हैं। बैलेंस: {{balance}}, चाहिए: {{minimum}}",
      balanceCheckFailed: "आपका क्रेडिट बैलेंस जाँचा नहीं जा सका",
      creditsFailed: "क्रेडिट काटे नहीं जा सके",
    },
    success: {
      title: "ऑडियो का ब्योरा तैयार",
      description: "मॉडल ने यह सुना",
    },
  },
};
