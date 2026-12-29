import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  opsMail: {
    refunded: "{{amount}} का रिफ़ंड पक्का हो गया।",
    disputed: "{{amount}} के कार्ड भुगतान पर विवाद दर्ज हुआ।",
    action: "क्या करें",
    disputeNext: "विवाद और जवाब देने की समय सीमा देखें।",
    noticeNext: "जाँचें कि ग्राहक को सूचना मिली है या नहीं।",
    done: "रिफ़ंड दर्ज हो गया है। अब कुछ और करने की ज़रूरत नहीं है।",
    trigger: "कारण",
    provider: "प्रदाता",
    amount: "राशि",
    fees: "काटे गए मूल प्रोसेसिंग शुल्क",
    disputeFees: "कार्ड जारीकर्ता की चेतावनी और विवाद के शुल्क",
    providerReason: "प्रदाता का बताया कारण",
    risk: "जोखिम",
    signals: "संकेत",
    hold: "भुगतान रोकने के निर्णय का कारण",
    customerMail: "ग्राहक को ईमेल",
    reference: "संदर्भ",
    payment: "भुगतान",
    case: "मामला",
    dossier: "मामले की फ़ाइल",
    unavailable: "उपलब्ध नहीं",
    none: "कोई दर्ज नहीं",
    issuerDispute: "कार्ड जारीकर्ता ने भुगतान पर विवाद दर्ज किया",
    manual: "प्रशासक ने सुरक्षा के लिए राशि लौटाई",
    blockedCard: "अवरुद्ध कार्ड वाले खाते से मेल मिलने पर अपने आप राशि लौटी",
    riskRule: "जोखिम नियम के तहत अपने आप राशि लौटी",
    issuerAlert: "कार्ड जारीकर्ता की चेतावनी के बाद अपने आप राशि लौटी",
    automatic: "प्रदाता ने अपने आप राशि लौटाई",
    admin: "प्रशासक ने राशि लौटाई",
    duplicate: "कार्ड बदलने के बाद दोहरा भुगतान होने पर अपने आप राशि लौटी",
    standard: "प्रदाता ने राशि लौटाई",
    flagged:
      "अपने आप राशि लौटाई गई: कार्ड जारीकर्ता या ग्राहक ने समाधान केंद्र में {{payment}} की सूचना दी",
    thisPayment: "इस भुगतान",
    otherPayment: "इसी ग्राहक के भुगतान {{id}}",
    sent: "भेजा गया",
    pending: "लंबित",
    unconfirmed: "पुष्टि नहीं हुई",
    providerUnknown: "प्रदाता ने पहुँचाया या नहीं, पता नहीं",
    notSent: "नहीं भेजा गया",
  },
  title: "Stripe रिफ़ंड की समीक्षा",
  titleShort: "रिफ़ंड",
  description:
    "पेमेंट ढूँढें और रिफ़ंड जारी करने से पहले चुनी हुई रकम या पूरी बची रकम की पुष्टि करें।",
  category: "पेमेंट रिफ़ंड",

  tags: {
    refund: "रिफ़ंड",
    transaction: "ट्रांज़ैक्शन",
  },

  success: {
    created: "रिफ़ंड सफलतापूर्वक प्रोसेस हुआ",
  },

  reason: {
    requestedByCustomer: "कस्टमर ने माँगा",
  },

  form: {
    title: "रिफ़ंड फ़ॉर्म",
    description: "रिफ़ंड का ब्योरा भरें",
    fields: {
      transactionId: {
        label: "ट्रांज़ैक्शन ID",
        description: "जिस ट्रांज़ैक्शन का रिफ़ंड करना है उसकी ID",
        placeholder: "ट्रांज़ैक्शन ID डालें",
      },
      amount: {
        label: "रिफ़ंड की रकम",
        description: "ट्रांज़ैक्शन की करेंसी में वैकल्पिक आंशिक रिफ़ंड",
        placeholder: "रकम डालें",
      },
      reason: {
        label: "रिफ़ंड की वजह",
        description: "रिफ़ंड की वजह",
        placeholder: "वजह लिखें",
      },
      confirmationId: {
        label: "पुष्टि आईडी",
        description:
          "जवाब न मिले तो उसी आईडी से अनुरोध दोहराएँ: रिफ़ंड एक ही बार होगा।",
      },
      metadata: {
        label: "मेटाडेटा",
        description: "रिफ़ंड का अतिरिक्त मेटाडेटा",
        placeholder: "मेटाडेटा JSON में डालें",
      },
    },
  },

  widget: {
    transactionDetails: "सेव किया ट्रांज़ैक्शन",
    customerEmail: "कस्टमर का ईमेल",
    customerId: "कस्टमर ID",
    originalAmount: "मूल चार्ज",
    chooseTransaction: "पेमेंट खोजें",
    enterTransaction:
      "चार्ज और रिफ़ंड की रकम जाँचने के लिए Transactions में कोई पेमेंट खोलें।",
    transactionDate: "चार्ज की तारीख",
    lookupLoading: "सेव किया ट्रांज़ैक्शन लोड हो रहा है",
    transactionMissing: "ट्रांज़ैक्शन नहीं मिला",
    lookupFailed: "ट्रांज़ैक्शन लोड नहीं हो सका",
    retryLookup: "दोबारा खोजें",
    amountExceedsCharge: "मूल चार्ज तक की रकम डालें।",
    confirmRemaining: "Stripe बची हुई रकम {{currency}} में रिफ़ंड करेगा।",
    confirmAmount: "आंशिक रिफ़ंड: {{amount}} ({{currency}})।",
    title: "Stripe रिफ़ंड देखें",
    amountHelp:
      "आंशिक रिफ़ंड की रकम डालें। पूरी बची रकम लौटाने के लिए ‘बची हुई रकम देखें’ चुनें।",
    review: "आंशिक रिफ़ंड देखें",
    reviewRemaining: "बची हुई रकम देखें",
    reasonRequired: "रिफ़ंड की वजह लिखें।",
    validPartialAmount: "शून्य से ज़्यादा रकम डालें। दशमलव के बाद अधिकतम दो अंक रखें।",
    confirmTitle: "Stripe रिफ़ंड की पुष्टि करें",
    confirmDescription:
      "Stripe {{email}} का पेमेंट रिफ़ंड करेगा। इस कार्रवाई में पैसे हिलते हैं।",
    confirm: "रिफ़ंड जारी करें",
    cancel: "रद्द करें",
  },

  post: {
    title: "रिफ़ंड प्रोसेस करें",
    description: "पेमेंट रिफ़ंड प्रोसेस करें",
    response: {
      success: "रिफ़ंड सफलतापूर्वक प्रोसेस हुआ",
      message: "स्टेटस मैसेज",
      refund: {
        title: "रिफ़ंड का ब्योरा",
        description: "प्रोसेस हुए रिफ़ंड की जानकारी",
        id: "रिफ़ंड ID",
        userId: "यूज़र ID",
        transactionId: "ट्रांज़ैक्शन ID",
        stripeRefundId: "Stripe रिफ़ंड ID",
        amount: "रिफ़ंड की रकम",
        currency: "करेंसी",
        status: "रिफ़ंड स्टेटस",
        reason: "रिफ़ंड की वजह",
        createdAt: "बनाने का समय",
        updatedAt: "अपडेट का समय",
      },
    },
    errors: {
      validation: {
        title: "वैलिडेशन एरर",
        description: "रिफ़ंड पैरामीटर गलत हैं",
        ineligible: "ये ट्रांज़ैक्शन Stripe रिफ़ंड के योग्य नहीं है।",
      },
      unauthorized: {
        title: "अनधिकृत",
        description: "लॉगिन ज़रूरी है",
      },
      forbidden: {
        title: "अनुमति नहीं",
        description: "अनुमति नहीं",
      },
      notFound: {
        detail: "id {{transactionId}} वाला कोई ट्रांज़ैक्शन नहीं मिला",
        title: "नहीं मिला",
        description: "ट्रांज़ैक्शन नहीं मिला",
      },
      server: {
        detail: "रिफ़ंड प्रोसेस नहीं हो सका: {{error}}",
        noPaymentIntent:
          "इस ट्रांज़ैक्शन से कोई Stripe पेमेंट जुड़ा नहीं है, इसलिए रिफ़ंड नहीं हो सकता",
        title: "सर्वर एरर",
        description: "इंटरनल सर्वर एरर आया",
      },
      network: {
        title: "नेटवर्क एरर",
        description: "नेटवर्क कनेक्शन एरर",
      },
      unknown: {
        title: "अज्ञात एरर",
        description: "कोई अनपेक्षित एरर आया",
      },
      conflict: {
        title: "टकराव",
        description: "रिफ़ंड में टकराव मिला",
      },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "कुछ बदलाव सेव नहीं हुए हैं",
      },
    },
    success: {
      title: "सफल",
      description: "रिफ़ंड सफलतापूर्वक प्रोसेस हुआ",
    },
  },
};
