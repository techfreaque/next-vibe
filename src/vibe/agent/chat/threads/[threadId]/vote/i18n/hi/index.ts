import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "चैट",
  tags: {
    messages: "मैसेज",
  },
  threadVote: {
    cast: "थ्रेड पर वोट दें",
    read: "थ्रेड के वोट देखें",
    up: "थ्रेड के पक्ष में वोट दें",
    down: "थ्रेड के विरोध में वोट दें",
    score: "थ्रेड के वोट",
    combinedScore: "थ्रेड के वोट + संदेशों के वोट",
    signIn: "थ्रेड पर वोट देने के लिए साइन इन करें",
    notFound: "थ्रेड नहीं मिला",
  },
  post: {
    threadId: {
      label: "थ्रेड ID",
    },
    vote: {
      label: "वोट",
      description: "आपका वोट: अपवोट, डाउनवोट या हटाएँ",
      options: {
        upvote: "अपवोट",
        downvote: "डाउनवोट",
        remove: "वोट हटाएँ",
      },
    },
    response: {
      upvotes: {
        content: "अपवोट",
      },
      downvotes: {
        content: "डाउनवोट",
      },
      userVote: {
        content: "आपका वोट",
      },
    },
    errors: {
      validation: {
        title: "वैलिडेशन एरर",
        description: "वोट का डेटा सही नहीं है",
      },
      network: {
        title: "नेटवर्क एरर",
        description: "सर्वर से कनेक्ट नहीं हो पा रहा",
      },
      unauthorized: {
        title: "अनुमति नहीं है",
      },
      forbidden: {
        title: "एक्सेस नहीं है",
        incognitoNotAllowed: "इनकॉग्निटो थ्रेड सर्वर पर नहीं खुल सकते",
      },
      notFound: {
        title: "नहीं मिला",
      },
      server: {
        title: "सर्वर एरर",
      },
      unknown: {
        title: "अनजान एरर",
        description: "कुछ अनपेक्षित गड़बड़ी हुई",
      },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "आपके बदलाव सेव नहीं हुए हैं",
      },
      conflict: {
        title: "टकराव",
        description: "वोट में टकराव हुआ",
      },
    },
    success: {
      title: "वोट दर्ज हो गया",
      description: "आपका वोट दर्ज हो गया है",
    },
  },
};
