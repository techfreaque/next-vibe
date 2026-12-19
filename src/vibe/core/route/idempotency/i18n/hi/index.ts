import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  cleanup: {
    tag: "मेंटेनेंस",
    post: {
      title: "आइडेंपोटेंसी क्लेम क्लीनअप",
      titleShort: "क्लेम क्लीनअप",
      description: "24 घंटे से पुराने आइडेंपोटेंसी क्लेम छोटे बैच में डिलीट करता है",
      container: {
        title: "क्लीनअप का नतीजा",
        description: "इस रन में डिलीट हुए एक्सपायर्ड क्लेम",
      },
      response: {
        deleted: "डिलीट हुए क्लेम",
        batches: "बैच",
        retentionHours: "रिटेंशन (घंटे)",
      },
      success: {
        title: "क्लेम साफ़ हुए",
        description: "एक्सपायर्ड आइडेंपोटेंसी क्लेम डिलीट कर दिए गए",
      },
    },
    errors: {
      server: {
        title: "क्लीनअप विफल रहा",
        description:
          "एक्सपायर्ड आइडेंपोटेंसी क्लेम डिलीट नहीं हो सके। अगला रन फिर से कोशिश करेगा।",
      },
    },
    name: "आइडेंपोटेंसी क्लेम क्लीनअप",
    description: "हर घंटे एक्सपायर्ड आइडेंपोटेंसी क्लेम डिलीट करना",
  },
};
