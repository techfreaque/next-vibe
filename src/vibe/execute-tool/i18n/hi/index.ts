import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  widget: {
    selectEndpoint: "एंडपॉइंट चुनें...",
    searchEndpoints: "एंडपॉइंट खोजें...",
    value: "{{value}}",
  },
  unreadValue: "यह टूल इस मान को स्वीकार नहीं करता।",
  uncheckedValue:
    "यह टूल दूसरे इंस्टेंस पर चलता है। वह इस मान को स्वीकार करेगा या नहीं, यह वही बता सकता है।",
  errors: {
    rawResponseOnly:
      "{{toolName}} का जवाब स्ट्रीम या फ़ाइल के रूप में आता है, इसलिए इसे टूल कॉल से नहीं चलाया जा सकता। अनुरोध {{path}} पर भेजें।",
    toolCatalogMiss:
      "“{{toolName}}” टूल नहीं मिला। पंजीकृत टूल का नाम ढूँढने के लिए {{toolHelp}} का इस्तेमाल करें और फिर से कोशिश करें।",
    toolCatalogMissWithTools:
      "“{{toolName}}” नाम का कोई टूल नहीं है। ये टूल इस्तेमाल किए जा सकते हैं: {{tools}}। बाकी टूल {{toolHelp}} से खोजें।",
    toolCatalogMissWithoutDiscovery: "“{{toolName}}” नाम का कोई टूल नहीं है।",
    toolCatalogMissWithAvailableTools:
      "“{{toolName}}” नाम का कोई टूल नहीं है। ये टूल इस्तेमाल किए जा सकते हैं: {{tools}}।",
    toolCatalogMissWithArguments:
      "toolName में केवल पंजीकृत नाम ज्यों का त्यों दें। आर्ग्युमेंट input में JSON ऑब्जेक्ट के रूप में दें। ज़रूरत पड़ने पर नाम और फ़ील्ड देखने के लिए {{toolHelp}} चलाएँ।",
    toolCatalogMissReadAlias:
      "“{{toolName}}” टूल नहीं मिला। पढ़ने वाला पंजीकृत टूल “{{suggestedTool}}” है।",
    toolCatalogMissGluedAlias:
      "“{{toolName}}” टूल नहीं मिला। नाम पंजीकृत टूल “{{suggestedTool}}” से शुरू होता है और उसके बाद अतिरिक्त टेक्स्ट जुड़ा है। “{{suggestedTool}}” कॉल करें।",
    unknownInputKeys: {
      noneReached:
        "{{toolName}} को उसका कोई भी आर्गुमेंट नहीं मिला। अज्ञात: {{unknownKeys}}। अपेक्षित: {{expectedKeys}}।",
      dropped:
        "{{error}} अज्ञात आर्गुमेंट हटा दिए गए: {{unknownKeys}}। अपेक्षित: {{expectedKeys}}।",
    },
  },
};
