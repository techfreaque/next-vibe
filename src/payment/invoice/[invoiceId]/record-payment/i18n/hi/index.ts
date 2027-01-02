import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "बिलिंग",
  tags: {
    payment: "पेमेंट",
    invoice: "इनवॉइस",
  },
  post: {
    title: "पेमेंट दर्ज करें",
    titleShort: "पेमेंट दर्ज करें",
    description:
      "इनवॉइस के विरुद्ध मैन्युअल पेमेंट दर्ज करें। पूरा चुक जाए तो उसे चुकाया चिह्नित कर देता है।",
    form: {
      title: "पेमेंट दर्ज करें",
      description: "इस इनवॉइस के विरुद्ध दर्ज करने के लिए पेमेंट का ब्योरा भरें",
    },
    response: {
      success: "पेमेंट दर्ज हो गया",
      message: "स्टेटस संदेश",
    },
    errors: {
      missingRate:
        "{{date}} के लिए {{from}} से {{to}} की विनिमय दर नहीं मिली। इसे विनिमय दरों में जोड़ें या भुगतान में दर दर्ज करें।",
      fxIncomplete:
        "दूसरी मुद्रा में भुगतान के लिए मुद्रा और भुगतान की गई राशि दर्ज करें। दर वैकल्पिक है।",
      amountMismatch:
        "यह राशि इस दर पर भुगतान से मेल नहीं खाती। इससे {{amount}} {{currency}} का निपटान होता है।",
      bankCurrency:
        "यह बैंक खाता {{bankCurrency}} में है, {{paymentCurrency}} में नहीं। सही खाता या मुद्रा चुनें।",
      amountRequired: "प्राप्त राशि दर्ज करें।",
      writeOffIncomplete: "बट्टा खाता चुनें और कारण लिखें।",
      writeOffWithAdvance:
        "एक भुगतान या तो अंतर बट्टे में डाल सकता है या अतिरिक्त राशि रख सकता है, दोनों नहीं।",
      writeOffNothingLeft:
        "बट्टे में डालने को कुछ नहीं बचा: भुगतान पूरी बकाया राशि चुकाता है।",
      writeOffLimit:
        "अंतर दस्तावेज़ की कुल राशि के 5% से ज़्यादा है। इसके बजाय आंशिक भुगतान दर्ज करें।",
      writeOffAccount:
        "बट्टे के लिए इस कंपनी का सक्रिय, पोस्ट करने योग्य खाता चुनें। बैंक, नकद, देनदार, लेनदार और अग्रिम खाते मान्य नहीं हैं।",
      advanceAccount:
        "इस कंपनी में ग्राहक अग्रिम का कोई सक्रिय खाता नहीं है। ग्राहकों से मिला अग्रिम प्रकार का खाता जोड़ें।",
      ledgerRequired:
        "बट्टा और अग्रिम सिर्फ़ उन इनवॉइस पर चलते हैं जो किसी कंपनी के बहीखाते से जुड़े हों।",
      advanceCustomer:
        "इस इनवॉइस में कोई ग्राहक नहीं है, इसलिए अतिरिक्त राशि बाद के लिए नहीं रखी जा सकती। पहले कोई संपर्क जोड़ें।",
      receiptKeyConflict: "यह रसीद key पहले से किसी दूसरे पेमेंट की है।",
      paymentPrecision: "दशमलव के अधिकतम दो अंकों वाली धनात्मक राशि डालें।",
      paymentStatus: "पेमेंट सिर्फ़ धनात्मक राशि के साथ खुले इनवॉइस के विरुद्ध दर्ज करें।",
      overpayment: "पेमेंट इनवॉइस के बकाये से ज़्यादा है।",
      fullPayment: "कंपनी के बिना इनवॉइस के लिए पूरी बची राशि डालें।",
      issuancePosting:
        "पेमेंट से पहले इनवॉइस का कुल से मेल खाता पोस्ट किया प्राप्य चाहिए।",
      paymentAccount: "इस कंपनी का सक्रिय बैंक या कैश अकाउंट चुनें।",
      paymentPosting: "पेमेंट की तारीख़, कंपनी की करेंसी और पोस्टिंग अकाउंट जाँचें।",
      unauthorized: {
        title: "अनधिकृत",
        description: "ऑथेंटिकेशन ज़रूरी है",
      },
      validation: {
        title: "वैलिडेशन एरर",
        description: "पेमेंट पैरामीटर गलत हैं",
      },
      server: {
        title: "सर्वर एरर",
        description: "आंतरिक सर्वर एरर हुआ",
      },
      unknown: {
        title: "अज्ञात एरर",
        description: "कोई अज्ञात एरर हुआ",
      },
      network: {
        title: "नेटवर्क एरर",
        description: "नेटवर्क एरर हुआ",
      },
      forbidden: {
        title: "पेमेंट एक्सेस ज़रूरी",
        description: "पेमेंट दर्ज करने से पहले इस इनवॉइस को मैनेज करने की अनुमति चाहिए।",
      },
      notFound: {
        title: "नहीं मिला",
        description: "इनवॉइस नहीं मिला",
      },
      conflict: {
        title: "टकराव",
        description: "इनवॉइस पहले ही चुकाया या रद्द हो चुका है",
      },
      unsavedChanges: {
        title: "बिना सेव बदलाव",
        description: "कुछ बदलाव सेव नहीं हुए हैं",
      },
    },
    success: {
      title: "सफल",
      description: "मैन्युअल पेमेंट दर्ज हो गया",
    },
  },
  enums: {
    manualPaymentMethod: {
      cash: "कैश",
      bankTransfer: "बैंक ट्रांसफ़र",
      other: "अन्य",
    },
  },
  invoiceId: {
    label: "इनवॉइस ID",
    description: "जिस इनवॉइस के विरुद्ध पेमेंट दर्ज करना है उसकी ID",
    placeholder: "इनवॉइस ID डालें",
  },
  amount: {
    label: "चुकाई गई राशि",
    description: "मिली हुई राशि",
    placeholder: "0.00",
  },
  method: {
    label: "पेमेंट का तरीका",
    description: "पेमेंट कैसे मिला",
    placeholder: "तरीका चुनें",
  },
  paidAt: {
    label: "पेमेंट की तारीख़",
    description: "पेमेंट कब मिला",
    placeholder: "तारीख़ चुनें",
  },
  receiptKey: {
    label: "रसीद key",
    description:
      "इसी पेमेंट को दोबारा कोशिश करने के लिए वही key इस्तेमाल करें। दूसरी रसीद के लिए नई key।",
  },
  accountNodeId: {
    label: "पेमेंट अकाउंट",
    description: "वह बैंक या कैश अकाउंट चुनें जिसमें पेमेंट आया।",
    placeholder: "अकाउंट चुनें",
  },
  widget: {
    paymentDetails: "भुगतान का तरीका, तारीख और खाता",
    remainingAfterPayment: "इस भुगतान के बाद {{amount}} बाकी रहेगा।",
    defaultAccount: "भुगतान अपने आप {{name}} में दर्ज होगा।",
    fxSection: "दूसरी मुद्रा",
    fxHint: "सिर्फ तब भरें जब पैसा इनवॉइस से अलग मुद्रा में आया हो।",
    convertedAmount: "इनवॉइस के {{amount}} का निपटान",
    rateHint: "1 {{from}} = {{rate}} {{to}}",
    rateMissing: "इस दिन की कोई सहेजी गई दर नहीं है। दर दर्ज करें।",
    difference: "अंतर",
    backToInvoices: "इनवॉइस पर वापस",
    retryInvoice: "फिर कोशिश करें",
    loadingInvoice: "इनवॉइस एक्सेस जाँचा जा रहा है…",
    details: "पेमेंट का ब्योरा",
    back: "वापस",
    submit: "पेमेंट दर्ज करें",
    received: "{{customer}} से {{amount}} मिले और दर्ज हो गए।",
    paymentRecorded: "पेमेंट दर्ज हो गया।",
    viewInvoice: "इनवॉइस देखें",
    useFullAmount: "पूरी रकम भरें {{amount}}",
    amountDue: "{{amount}} बाकी",
    notOpenTitle: "यह इनवॉइस खुला नहीं है",
    notOpenMessage:
      "पेमेंट सिर्फ़ जारी, बिना चुकाए इनवॉइस पर लिए जाते हैं। पहले इनवॉइस जारी करें, या सही वाला खोलें।",
  },
  writeOffAccountId: {
    label: "अंतर का बट्टा खाता",
    description:
      "वह खाता जिसमें अंतर जाएगा, जैसे बैंक शुल्क या दी गई नकद छूट। बाकी राशि खुली रखनी हो तो खाली छोड़ें।",
  },
  writeOffReason: {
    label: "बट्टे का कारण",
    description: "जर्नल एंट्री पर दिखेगा, जैसे बैंक शुल्क या जल्दी भुगतान पर 2% छूट।",
    placeholder: "बैंक शुल्क",
  },
  overpaymentAsAdvance: {
    label: "अतिरिक्त राशि को ग्राहक अग्रिम रखें",
    description:
      "बकाया से ऊपर की राशि अग्रिम के रूप में दर्ज होगी, जिसे इस ग्राहक के अगले बिल में समायोजित कर सकते हैं।",
  },
  paymentCurrency: {
    label: "भुगतान मुद्रा",
    description:
      "जिस मुद्रा में पैसा आया, अगर वह इनवॉइस की मुद्रा से अलग है। इनवॉइस मुद्रा के लिए खाली छोड़ें।",
    placeholder: "EUR",
  },
  paymentAmount: {
    label: "भुगतान मुद्रा में राशि",
    description: "भुगतान मुद्रा में आपके खाते में जमा हुई राशि।",
    placeholder: "0.00",
  },
  exchangeRate: {
    label: "विनिमय दर",
    description:
      "भुगतान मुद्रा की 1 इकाई इनवॉइस मुद्रा में कितनी है। भुगतान तिथि की सहेजी गई दर के लिए खाली छोड़ें।",
    placeholder: "1.10",
  },
};
