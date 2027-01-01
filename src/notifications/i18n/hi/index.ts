import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "नोटिफ़िकेशन",
  tags: {
    notifications: "नोटिफ़िकेशन",
    list: "सूची",
    unread: "अनरीड",
    read: "रीड",
  },
  enums: {
    type: {
      paymentRunApproval: "मंज़ूरी के लिए पेमेंट रन",
      taskComplete: "टास्क पूरा हुआ",
      taskFailed: "टास्क फ़ेल हुआ",
      earning: "कमाई",
      dreamerResult: "Dreamer का नतीजा",
      creditLow: "क्रेडिट कम",
      system: "सिस्टम",
      contractNotice: "नोटिस की आखिरी तारीख",
      contractEnding: "कॉन्ट्रैक्ट खत्म हो रहा है",
      waitsForApproval: "मंज़ूरी का इंतज़ार",
      paymentRunReturned: "पेमेंट रन वापस आया",
    },
  },
  templates: {
    paymentRunApproval: {
      body: "रकम और खाते जांचें, फिर मंज़ूर करें या वापस भेजें।",
      title: "पेमेंट रन {{name}} आपकी राह देख रहा है",
    },
    taskComplete: {
      title: "{{name}} पूरा हुआ",
      body: "आपका बैकग्राउंड टास्क पूरा हो गया। नतीजा खोलें।",
    },
    taskFailed: {
      title: "{{name}} फ़ेल हुआ",
      body: "आपके बैकग्राउंड टास्क में एरर आई। वजह देखने के लिए खोलें।",
    },
    earning: {
      title: "आपने {{amount}} क्रेडिट कमाए",
      body: "{{date}} को आपके रेफ़रल के भुगतान पर कमीशन। अब खर्च किया जा सकता है।",
    },
    dreamerResult: {
      title: "{{name}} का नतीजा आ गया",
      body: "आपका Dreamer रन पूरा हुआ।",
    },
    creditLow: {
      title: "क्रेडिट कम पड़ रहे हैं",
      body: "{{amount}} क्रेडिट बचे हैं। अगला रन रुकने से पहले टॉप अप करें।",
    },
    system: {
      title: "{{name}}",
      body: "",
    },
    contractNotice: {
      title: "{{name}}: नोटिस की आखिरी तारीख करीब",
      body: "नोटिस देने, दोबारा बात करने या रिन्यू होने देने के लिए {{amount}} दिन बचे हैं।",
    },
    contractEnding: {
      title: "{{name}} जल्द खत्म हो रहा है",
      body: "नोटिस की तारीख निकल चुकी है। कॉन्ट्रैक्ट {{amount}} दिन में खत्म होगा।",
    },
    waitsForApproval: {
      title: "{{name}} आपकी मंज़ूरी का इंतज़ार कर रहा है",
      body: "बैकग्राउंड का एक काम टूल इस्तेमाल करना चाहता है। चैट खोलें और अनुमति दें या मना करें।",
    },
    fallbackTaskName: "बैकग्राउंड टास्क",
    paymentRunReturned: {
      title: "पेमेंट रन {{name}} वापस आया",
      body: "ज़रूरी बदलाव करें और फिर भेजें। {{note}}",
    },
  },
  list: {
    get: {
      title: "नोटिफ़िकेशन",
      titleShort: "नोटिफ़िकेशन",
      description: "अपने काम और खाते की सूचनाएँ देखें। सबसे नई अपठित सूचनाएँ ऊपर हैं।",
      emptyTitle: "कोई सूचना नहीं",
      emptyHint: "नई सूचनाएँ यहाँ दिखेंगी।",
      markAllRead: "सब पढ़ा हुआ करें",
      unread: "अनपढ़े",
      search: "नोटिफ़िकेशन खोजें",
      status: "पढ़ने की स्थिति",
      inboxUnread: "पूरे इनबॉक्स में अपठित",
      group: "सूचना का प्रकार",
      teamUnread: "टीम के काम की अपठित सूचनाएँ",
      team: "टीम का काम",
      technical: "तकनीकी सूचनाएँ",
      markAllConfirm:
        "क्या पूरे इनबॉक्स की सूचनाओं को पढ़ा हुआ चिह्नित करें, उन सूचनाओं को भी जो यहाँ नहीं दिख रही हैं?",
      cancel: "रद्द करें",
      markedAll: "सभी सूचनाएँ पढ़ी हुई चिह्नित कर दी गईं",
      response: {
        notifications: {
          id: "ID",
          type: "टाइप",
          title: "शीर्षक",
          body: "मैसेज",
          link: "लिंक",
          read: "पढ़ने की स्थिति",
          readState: "पढ़ा",
          createdAt: "मिला",
        },
        unreadCount: "अनपढ़े",
      },
    },
  },
  record: {
    title: "नोटिफ़िकेशन",
    description: "सूचना पढ़ें और उससे जुड़ा काम खोलें।",
    openResult: "जुड़ा हुआ काम खोलें",
    openContract: "अनुबंध खोलें",
  },
  unreadCount: {
    get: {
      title: "अनपढ़े नोटिफ़िकेशन की संख्या",
      titleShort: "अनपढ़े की संख्या",
      description: "कितने नोटिफ़िकेशन आपने अभी नहीं खोले।",
      response: {
        unreadCount: "अनपढ़े नोटिफ़िकेशन",
      },
    },
  },
  read: {
    post: {
      title: "नोटिफ़िकेशन पढ़ा हुआ करें",
      titleShort: "पढ़ा हुआ करें",
      description: "एक नोटिफ़िकेशन या सभी को पढ़ा हुआ करें। id भेजें या all=true।",
      id: {
        label: "नोटिफ़िकेशन ID",
        description: "जिस नोटिफ़िकेशन को पढ़ा हुआ करना है",
      },
      all: {
        label: "सब कुछ पढ़ा हुआ करें",
        description: "पूरी अनपढ़ी सूची साफ़ करें",
      },
      response: {
        updatedCount: "पढ़ा हुआ किया",
      },
      submit: {
        label: "पढ़ा हुआ करें",
        loading: "अपडेट हो रहा है...",
      },
    },
  },
  bell: {
    label: "नोटिफ़िकेशन",
    empty: "आप पूरी तरह अपडेट हैं।",
    markAllRead: "सब पढ़ा हुआ करें",
    viewAll: "सब देखें",
    loading: "लोड हो रहा है...",
    unreadBadge: "{{count}} अनपढ़े नोटिफ़िकेशन",
  },
  errors: {
    validation: {
      title: "वैलिडेशन एरर",
      description: "नोटिफ़िकेशन id भेजें, या all=true",
    },
    network: {
      title: "नेटवर्क एरर",
      description: "नेटवर्क कनेक्शन एरर",
    },
    unauthorized: {
      title: "अनधिकृत",
      description: "अपने नोटिफ़िकेशन देखने के लिए साइन इन करें",
    },
    forbidden: {
      title: "प्रतिबंधित",
      description: "एक्सेस प्रतिबंधित",
    },
    notFound: {
      title: "नहीं मिला",
      description: "नोटिफ़िकेशन नहीं मिला",
    },
    serverError: {
      title: "सर्वर एरर",
      description: "आंतरिक सर्वर एरर हुई",
      detail: "हमारी तरफ़ कुछ टूट गया: {{error}}",
    },
    unknown: {
      title: "अज्ञात एरर",
      description: "कोई अज्ञात एरर हुई",
    },
    unsavedChanges: {
      title: "बिना सेव किए बदलाव",
      description: "आपके कुछ बदलाव सेव नहीं हुए हैं",
    },
    conflict: {
      title: "टकराव",
      description: "नोटिफ़िकेशन की स्थिति में टकराव",
    },
    idOrAllRequired: "नोटिफ़िकेशन id भेजें, या all=true।",
  },
  success: {
    title: "सफल",
    description: "काम सफलतापूर्वक पूरा हुआ",
  },
};
