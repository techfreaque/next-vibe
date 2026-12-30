import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "इनबॉक्स की सूची",
  titleShort: "इनबॉक्स",
  description: "इनबॉक्स या किसी खास फ़ोल्डर के मैसेज की सूची",
  tag: "इनबॉक्स",
  container: {
    title: "इनबॉक्स मैसेज",
    description: "चुने हुए अकाउंट और फ़ोल्डर के मैसेज",
  },
  accountId: {
    label: "अकाउंट",
    description: "जिस मैसेंजर अकाउंट का इनबॉक्स पढ़ना है",
    placeholder: "अकाउंट UUID",
  },
  folderPath: {
    label: "फ़ोल्डर",
    description: "सूची के लिए फ़ोल्डर पाथ (डिफ़ॉल्ट INBOX)",
    placeholder: "INBOX",
  },
  widget: {
    linkSuggested: "{{name}} को जोड़ें",
    findOtherCustomer: "दूसरा ग्राहक खोजें",
    linkedCustomerName: "जुड़ा ग्राहक: {{name}}",
    allMessages: "सभी संदेश",
    onlyUnread: "सिर्फ़ अपठित",
    writeReply: "जवाब लिखें",
    sendReply: "जवाब भेजें",
    shortReply: "कम से कम दो अक्षर लिखें।",
    replyStored: "जवाब यहीं सहेजा गया। कोई ईमेल नहीं भेजा गया।",
    findAgain: "बाद में ग्राहक के नाम या विषय से यह बातचीत खोजें।",
    linkNext: "बातचीत आसानी से ढूँढने के लिए ग्राहक चुनें।",
    linkCustomer: "ग्राहक जोड़ें",
    customerLinked: "ग्राहक जोड़ दिया गया",
    customerUnlinked: "ग्राहक का जुड़ाव हटाया गया",
    readSaved: "पढ़ा हुआ चिह्नित किया गया",
    unreadSaved: "अपठित चिह्नित किया गया",
    moved: "संदेश दूसरी जगह रखा गया",
    noUnread: "कोई अपठित संदेश नहीं",
    page: "पेज",
    allAccounts: "सभी खाते",
    search: "ईमेल खोजें",
    back: "इनबॉक्स पर वापस जाएँ",
    previousMessage: "पिछला संदेश",
    nextMessage: "अगला संदेश",
    previousPage: "नए संदेश",
    nextPage: "पुराने संदेश",
    selectMessage: "पढ़ने के लिए कोई संदेश चुनें",
    reply: "जवाब दें",
    replyPlaceholder: "जवाब लिखें",
    replySent: "जवाब भेज दिया गया",
    download: "डाउनलोड करें",
    attachments: "अटैचमेंट",
    noMatches: "खोज से मेल खाने वाला कोई संदेश नहीं",
    allFolders: "सभी फ़ोल्डर",
    empty: "इस फ़ोल्डर में कोई संदेश नहीं है",
    noSubject: "कोई विषय नहीं",
    unread: "नहीं पढ़ा",
    markRead: "पढ़ा हुआ चिह्नित करें",
    markUnread: "नहीं पढ़ा चिह्नित करें",
    moveTo: "दूसरे फ़ोल्डर में ले जाएँ",
  },

  messages: {
    label: "मैसेज",
    uid: {
      label: "UID",
    },
    messageId: {
      label: "मैसेज ID",
    },
    subject: {
      label: "विषय",
    },
    from: {
      label: "भेजने वाला",
    },
    to: {
      label: "पाने वाला",
    },
    date: {
      label: "तारीख़",
    },
    isRead: {
      label: "पढ़ा गया",
    },
    isFlagged: {
      label: "फ़्लैग किया",
    },
    folderPath: {
      label: "फ़ोल्डर",
    },
    bodyText: {
      label: "मुख्य भाग",
    },
  },
  errors: {
    validation: {
      title: "वैलिडेशन एरर",
      description: "अपना इनपुट जाँचें",
    },
    unauthorized: {
      title: "अनधिकृत",
      description: "लॉगिन ज़रूरी है",
    },
    server: {
      linkCustomer: "ग्राहक को जोड़ा नहीं जा सका। फिर कोशिश करें।",
      title: "सर्वर एरर",
      description: "आंतरिक सर्वर एरर",
      detail: "इनबॉक्स लोड नहीं हो सका: {{error}}",
    },
    unknown: {
      title: "अज्ञात एरर",
      description: "अनपेक्षित एरर",
    },
    forbidden: {
      title: "प्रतिबंधित",
      description: "एक्सेस नहीं मिला",
    },
    network: {
      title: "नेटवर्क एरर",
      description: "नेटवर्क एरर",
    },
    notFound: {
      customer: "यह ग्राहक अब उपलब्ध नहीं है। दूसरा ग्राहक चुनें।",
      message: "यह संदेश अब उपलब्ध नहीं है। इसे इनबॉक्स से फिर खोलें।",
      title: "अकाउंट नहीं मिला",
      description: "मैसेंजर अकाउंट नहीं मिला",
    },
    conflict: {
      title: "टकराव",
      description: "रिक्वेस्ट मौजूदा डेटा से टकराती है",
    },
    unsavedChanges: {
      title: "बिना सेव बदलाव",
      description: "आपके बदलाव सेव नहीं हुए हैं",
    },
  },
  success: {
    title: "इनबॉक्स लोड हुआ",
    description: "मैसेज सफलतापूर्वक मिल गए",
  },
};
