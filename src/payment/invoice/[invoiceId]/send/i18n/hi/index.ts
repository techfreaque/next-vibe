import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "बिलिंग",
  tags: {
    payment: "payment",
    invoice: "invoice",
  },
  post: {
    title: "इनवॉइस जारी करें",
    titleShort: "इनवॉइस जारी करें",
    description:
      "बिल को उसका पक्का नंबर मिलेगा और वह आपके खातों में दर्ज हो जाएगा। इसके बाद उसे सिर्फ़ रद्द किया जा सकता है या क्रेडिट नोट से ठीक किया जा सकता है।",
    form: {
      title: "इनवॉइस जारी करें",
      description: "जारी करने के बाद कस्टमर व्यू लिंक बनाएँ।",
    },
    response: {
      success: "इनवॉइस जारी हो गया",
      message: "स्टेटस मैसेज",
      viewUrl: "कस्टमर व्यू URL",
    },
    errors: {
      invoiceLines: "जारी करने से पहले सकारात्मक योग वाली इनवॉइस लाइनें जोड़ें।",
      posting: "इनवॉइस का योग, कंपनी की करेंसी, अकाउंटिंग अवधि और पोस्टिंग अकाउंट जाँचें।",
      unauthorized: {
        title: "अनधिकृत",
        description: "लॉगिन ज़रूरी है",
      },
      validation: {
        title: "वैलिडेशन एरर",
        description: "गलत पैरामीटर",
      },
      server: {
        title: "सर्वर एरर",
        description: "इंटरनल सर्वर एरर आया",
      },
      unknown: {
        title: "अज्ञात एरर",
        description: "कोई अज्ञात एरर आया",
      },
      network: {
        title: "नेटवर्क एरर",
        description: "नेटवर्क एरर आया",
      },
      forbidden: {
        title: "अनुमति नहीं",
        description: "एक्सेस मना है",
      },
      notFound: {
        title: "नहीं मिला",
        description: "इनवॉइस नहीं मिला",
      },
      conflict: {
        title: "टकराव",
        description: "इनवॉइस ड्राफ़्ट स्टेटस में नहीं है",
      },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "कुछ बदलाव सेव नहीं हुए हैं",
      },
    },
    success: {
      title: "इनवॉइस जारी हो गया",
      description: "कस्टमर व्यू लिंक शेयर करने के लिए तैयार है।",
    },
  },
  invoiceId: {
    label: "इनवॉइस ID",
    description: "भेजने वाले इनवॉइस की ID",
    placeholder: "इनवॉइस ID डालें",
  },
  delivery: {
    share: "इनवॉइस शेयर करें",
    description: "कस्टमर व्यू लिंक कॉपी करें, या इनवॉइस पर सेव ईमेल पर भेजें।",
    send: "ईमेल से भेजें",
    confirmDescription: "इनवॉइस लिंक पुष्ट प्राप्तकर्ता को भेजें।",
    recipient: "इनवॉइस प्राप्तकर्ता",
    noRecipient:
      "इस इनवॉइस पर कोई योग्य प्राप्तकर्ता सेव नहीं है। आप फिर भी लिंक कॉपी कर सकते हैं।",
    status: "ईमेल स्टेटस",
    notIssued: "सिर्फ़ जारी हो चुके इनवॉइस शेयर किए जा सकते हैं।",
    recipientChanged:
      "इनवॉइस प्राप्तकर्ता बदल गया है या उपलब्ध नहीं है। इनवॉइस शेयर करें दोबारा खोलें।",
    emailSubject: "इनवॉइस {{number}}",
    emailText:
      "{{company}} ने इनवॉइस {{number}} जारी किया है। इनवॉइस यहाँ खोलें:\n{{url}}",
    states: {
      ready: "भेजने के लिए तैयार",
      pending: "ईमेल भेजने की कोशिश जारी है या पुष्ट नहीं हुई। भेजना रुका हुआ है।",
      accepted: "मेल सर्वर ने स्वीकार कर लिया।",
      retryable: "मेल सर्वर से संपर्क नहीं हो सका। आप दोबारा कोशिश कर सकते हैं।",
      uncertain:
        "मेल का नतीजा पुष्ट नहीं हो सका। लिंक अलग से भेजने से पहले प्राप्तकर्ता से पूछ लें।",
    },
  },
  widget: {
    customerMissing:
      "इस बिल में कोई ग्राहक नहीं है, इसलिए यह किसी को नहीं भेजा जा सकता। ग्राहक चुनकर इसे फिर से बनाएं।",
    emailFailed: "बिल जारी हो गया, लेकिन ईमेल नहीं गया: {{reason}}",
    issued: "इनवॉइस {{number}} जारी हो गया।",
    sentTo: "{{email}} को भेज दिया गया।",
    emailTo: "किसे भेजें",
    explain: "ग्राहक को बिल PDF में मिलेगा। इसके बाद इसे बदला नहीं जा सकता।",
    explainEInvoice:
      "ग्राहक को ई-इनवॉइस (ZUGFeRD) मिलेगा: ऐसा PDF जिसे उसका सॉफ़्टवेयर भी पढ़ सकता है। इसके बाद इसे बदला नहीं जा सकता।",
    issueOnly: "बिना भेजे जारी करें",
    issueAndSend: "जारी करें और भेजें",
    back: "वापस",
    submit: "इनवॉइस जारी करें",
    sent: "इसे अभी भेजा नहीं गया है।",
    copy: "कस्टमर लिंक कॉपी करें",
    copied: "लिंक कॉपी हो गया",
    copyError: "लिंक कॉपी नहीं हो सका। ऊपर का URL चुनकर कॉपी करें।",
    viewUrl: "कस्टमर व्यू लिंक",
  },
};
