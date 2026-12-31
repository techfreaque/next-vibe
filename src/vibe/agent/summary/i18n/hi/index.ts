import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    errors: {
      validation: {
        title: "वैलिडेशन एरर",
        description: "रिक्वेस्ट के पैरामीटर गलत हैं",
      },
      network: {
        title: "नेटवर्क एरर",
        description: "सर्वर से कनेक्ट नहीं हो पाया",
      },
      unauthorized: {
        title: "अनधिकृत",
        description: "कस्टम स्किल देखने के लिए लॉग इन करना ज़रूरी है",
      },
      forbidden: {
        title: "मना है",
        description: "आपको इस रिसोर्स को एक्सेस करने की अनुमति नहीं है",
      },
      notFound: {
        title: "नहीं मिला",
        description: "माँगा गया रिसोर्स नहीं मिला",
      },
      server: {
        title: "सर्वर एरर",
        description: "स्किल लाते समय एरर आया",
      },
      unknown: {
        title: "अज्ञात एरर",
        description: "कोई अनपेक्षित एरर आया",
      },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "आपके कुछ बदलाव सेव नहीं हुए हैं",
      },
      conflict: {
        title: "टकराव",
        description: "मौजूदा स्थिति से टकराव हो गया",
      },
    },
  },
  title: "AI ओवरव्यू",
  description: "देखें कि क्या करना बाकी है, AI कौन इस्तेमाल करता है और खर्च कितना है।",
  models: "इस्तेमाल के लिए मॉडल",
  providers: "जुड़े प्रोवाइडर",
  skills: "पब्लिश की गई कम्युनिटी स्किल",
  conversations: "नई बातचीत",
  reported: "रिपोर्ट की गई स्किल",
  clear: "कोई रिपोर्ट की गई स्किल नहीं।",
  unavailable: "मॉडरेशन स्टेटस उपलब्ध नहीं है।",
  failed: "AI गतिविधि लोड नहीं हो पाई।",
  moderation: "मॉडरेशन",
  reportedTotal: "रिपोर्ट की गई स्किल: {{count}}",
  reviewSkills: "रिपोर्ट की गई स्किल की समीक्षा करें",
  reviewChats: "चैट मॉडरेशन खोलें",
  conversationActivity: "बातचीत की गतिविधि",
  needsYou: "आपको क्या करना है",
  nothingToDo: "सब ठीक चल रहा है। कुछ करना बाकी नहीं।",
  noProvider: "कोई AI प्रोवाइडर जुड़ा नहीं है",
  noProviderHint: "एक जोड़ें, ताकि लोग शुरू कर सकें।",
  openProviders: "प्रोवाइडर खोलें",
  providerHint: {
    key: "नई कुंजी डालें।",
    balance: "बैलेंस भरें।",
    account: "वहाँ अपने अकाउंट का बैलेंस और लिमिट देखें।",
  },
  failedAnswers: "असफल जवाब",
  failedAccount: "प्रोवाइडर ने आपका अकाउंट ठुकराया, इसलिए रुके जवाब: {{count}}",
  failedError: "गड़बड़ी पर खत्म हुए जवाब: {{count}}",
  failedErrorHint:
    "वजह एरर लॉग में दिखती है। बार-बार हो तो कोई दूसरा मॉडल दें।",
  otherModels: "दूसरे मॉडल",
  openErrorLog: "एरर लॉग खोलें",
  failedRefused: "प्रोवाइडर के अपने नियमों से ठुकराए गए अनुरोध: {{count}}",
  failedRefusedHint: "इनके लिए कोई दूसरा मॉडल दें।",
  openModels: "मॉडल खोलें",
};
