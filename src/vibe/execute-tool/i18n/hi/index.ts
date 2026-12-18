import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  widget: {
    selectEndpoint: "एंडपॉइंट चुनें...",
    searchEndpoints: "एंडपॉइंट खोजें...",
    value: "{{value}}",
  },
  errors: {
    toolCatalogMiss:
      "“{{toolName}}” टूल नहीं मिला। पंजीकृत टूल का नाम ढूँढने के लिए {{toolHelp}} का इस्तेमाल करें और फिर से कोशिश करें।",
    toolCatalogMissReadAlias:
      "“{{toolName}}” टूल नहीं मिला। पढ़ने वाला पंजीकृत टूल “{{suggestedTool}}” है।",
    unknownInputKeys: {
      noneReached:
        "{{toolName}} को उसका कोई भी आर्गुमेंट नहीं मिला। अज्ञात: {{unknownKeys}}। अपेक्षित: {{expectedKeys}}।",
      dropped:
        "{{error}} अज्ञात आर्गुमेंट हटा दिए गए: {{unknownKeys}}। अपेक्षित: {{expectedKeys}}।",
    },
  },
};
