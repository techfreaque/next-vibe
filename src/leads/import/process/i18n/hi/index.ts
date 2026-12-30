import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  import: {
    process: {
      tag: "इम्पोर्ट प्रोसेस",
      post: {
        title: "इम्पोर्ट जॉब प्रोसेस करें",
        titleShort: "इम्पोर्ट प्रोसेस करें",
        description: "लंबित CSV इम्पोर्ट जॉब प्रोसेस करें",
        container: {
          title: "इम्पोर्ट प्रोसेस कॉन्फ़िगरेशन",
          description: "इम्पोर्ट प्रोसेस के पैरामीटर सेट करें",
        },
        fields: {
          maxJobsPerRun: {
            label: "हर रन में अधिकतम जॉब",
            description: "हर रन में प्रोसेस होने वाले जॉब की अधिकतम संख्या",
          },
          maxRetriesPerJob: {
            label: "हर जॉब के अधिकतम रीट्राई",
            description: "हर जॉब के रीट्राई की अधिकतम संख्या",
          },
          dryRun: {
            label: "ड्राई रन",
            description: "बदलाव किए बिना चलाएँ",
          },
          selfTaskId: {
            label: "सेल्फ़ टास्क ID",
            description: "प्रोसेसिंग के बाद सेल्फ़-क्लीनअप के लिए इंटरनल टास्क ID",
          },
        },
        response: {
          jobsProcessed: "प्रोसेस हुए जॉब",
          totalRowsProcessed: "प्रोसेस हुई कुल पंक्तियाँ",
          successfulImports: "सफल इम्पोर्ट",
          failedImports: "फ़ेल इम्पोर्ट",
        },
        errors: {
          unauthorized: {
            title: "अनधिकृत",
            description: "लॉगिन ज़रूरी है",
          },
          forbidden: {
            title: "अनुमति नहीं",
            description: "एक्सेस मना है",
          },
          server: {
            title: "सर्वर एरर",
            description: "इम्पोर्ट प्रोसेस करते समय एरर आया",
          },
          unknown: {
            title: "अज्ञात एरर",
            description: "कोई अज्ञात एरर आया",
          },
          validation: {
            title: "वैलिडेशन एरर",
            description: "रिक्वेस्ट के पैरामीटर गलत हैं",
          },
        },
        success: {
          title: "इम्पोर्ट प्रोसेसिंग पूरी हुई",
          description: "इम्पोर्ट जॉब सफलतापूर्वक प्रोसेस हुए",
        },
      },
    },
  },
};
