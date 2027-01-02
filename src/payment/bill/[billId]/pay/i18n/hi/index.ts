import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { payment: "पेमेंट", bill: "बिल", ap: "देय खाता" },
  post: {
    title: "भुगतान दर्ज करें",
    titleShort: "भुगतान दर्ज करें",
    description:
      "मंज़ूर किया गया बिल पूरा या आंशिक रूप से चुकाएं। छोटा अंतर बट्टे में डालें या अतिरिक्त राशि अग्रिम के रूप में रखें।",
    billId: { label: "बिल", description: "जिस बिल को चुकाया चिह्नित करना है" },
    errors: {
      requestKeyConflict: "यह कुंजी पहले से किसी दूसरे अनुरोध की है।",
      missingRate:
        "{{date}} के लिए {{from}} से {{to}} की विनिमय दर नहीं मिली। इसे विनिमय दरों में जोड़ें या भुगतान में दर दर्ज करें।",
      fxIncomplete:
        "दूसरी मुद्रा में भुगतान के लिए मुद्रा और भुगतान की गई राशि दर्ज करें। दर वैकल्पिक है।",
      amountMismatch:
        "यह राशि इस दर पर भुगतान से मेल नहीं खाती। इससे {{amount}} {{currency}} का निपटान होता है।",
      bankCurrency:
        "यह बैंक खाता {{bankCurrency}} में है, {{paymentCurrency}} में नहीं। सही खाता या मुद्रा चुनें।",
      amountPrecision: "अधिकतम चार दशमलव अंकों वाली धनात्मक राशि दर्ज करें।",
      changedMeanwhile:
        "इस बिल की बकाया राशि अभी बदली है। पेमेंट रन फिर से लोड करें और जाँचें।",
      alreadySettled: "इस बिल पर कोई बकाया राशि नहीं बची।",
      overpayment: "भुगतान बिल की बकाया राशि से ज़्यादा है।",
      writeOffIncomplete: "बट्टा खाता चुनें और कारण लिखें।",
      writeOffWithAdvance:
        "एक भुगतान या तो अंतर बट्टे में डाल सकता है या अतिरिक्त राशि रख सकता है, दोनों नहीं।",
      writeOffNothingLeft:
        "बट्टे में डालने को कुछ नहीं बचा: भुगतान पूरी बकाया राशि चुकाता है।",
      writeOffLimit:
        "अंतर दस्तावेज़ की कुल राशि के 5% से ज़्यादा है। इसके बजाय आंशिक भुगतान दर्ज करें।",
      discountAccount:
        "मिली हुई छूट का खाता {{code}} बंद है। इसे खातों की सूची में चालू करें और भुगतान फिर से दर्ज करें।",
      writeOffAccount:
        "बट्टे के लिए इस कंपनी का सक्रिय, पोस्ट करने योग्य खाता चुनें। बैंक, नकद, देनदार, लेनदार और अग्रिम खाते मान्य नहीं हैं।",
      advanceAccount:
        "इस कंपनी में आपूर्तिकर्ता अग्रिम का कोई सक्रिय खाता नहीं है। आपूर्तिकर्ताओं को दिया अग्रिम प्रकार का खाता जोड़ें।",
      approvalPosting: "पेमेंट से पहले इस बिल की पोस्ट की हुई मंज़ूरी एंट्री चाहिए।",
      paymentAccount:
        "इस कंपनी का सक्रिय बैंक या कैश अकाउंट चुनें, या मालिक के निजी पैसे वाला अकाउंट।",
      paymentPosting: "पेमेंट की तारीख़, कंपनी की करेंसी और पोस्टिंग अकाउंट जाँचें।",
      validation: { title: "वैलिडेशन एरर", description: "इनपुट गलत है" },
      unauthorized: {
        title: "साइन इन नहीं है",
        description: "बिल चुकाने के लिए साइन इन करें",
      },
      forbidden: {
        title: "एक्सेस नहीं मिला",
        description: "अकाउंटेंट या एडमिन भूमिका ज़रूरी है",
      },
      conflict: {
        title: "बिल चुकाया नहीं जा सकता",
        description: "सिर्फ़ बकाया राशि वाले मंज़ूर बिल ही चुकाए जा सकते हैं।",
      },
      server: {
        title: "सर्वर एरर",
        description: "पेमेंट दर्ज नहीं हो सका",
      },
      unknown: {
        title: "अज्ञात एरर",
        description: "कुछ अनपेक्षित हुआ",
      },
      network: { title: "नेटवर्क एरर", description: "अपना कनेक्शन जाँचें" },
      notFound: {
        title: "बिल नहीं मिला",
        description: "यह बिल मौजूद नहीं है",
      },
      unsavedChanges: {
        title: "बिना सेव बदलाव",
        description: "आपके बदलाव सेव नहीं हुए हैं",
      },
    },
    success: {
      title: "बिल चुकाया गया",
      description: "इस बिल की पूरी रकम चुक गई है।",
    },
    response: {
      amountPaid: "अब तक चुकाया",
      openAmount: "बकाया",
      discount: "छूट मिली",
      discountMissed: "छूट नहीं मिली",
      discountUntil: "छूट की आखिरी तारीख",
      writtenOff: "बट्टे में डाला",
      advance: "आपूर्तिकर्ता अग्रिम",
      status: "स्टेटस",
      paidAt: "चुकाने का समय",
    },
    widget: {
      openBill: "यह बिल खोलें",
      pickAccount: "खाता चुनें",
      special: "अलग राशि या दूसरी मुद्रा में भुगतान किया?",
      reviewPayment: "भुगतान दर्ज करें",
      bookingSummary: "{{bill}} के लिए {{amount}} का भुगतान दर्ज किया जाएगा।",
      fxSection: "दूसरी मुद्रा",
      fxHint: "सिर्फ तब भरें जब आपने बिल से अलग मुद्रा में भुगतान किया हो।",
      convertedAmount: "बिल के {{amount}} का निपटान",
      rateHint: "1 {{from}} = {{rate}} {{to}}",
      rateMissing: "इस दिन की कोई सहेजी गई दर नहीं है। दर दर्ज करें।",
      discountTaken: "{{amount}} की छूट घटाई गई।",
      discountOffer: "{{date}} तक {{amount}} चुकाएं",
      partialRecorded: "आंशिक भुगतान दर्ज हुआ। {{amount}} अभी बकाया है।",
      openAmount: "{{amount}} बकाया",
      difference: "अंतर",
      back: "वापस",
      details: "पेमेंट का ब्योरा",
      loadingBill: "बिल लोड हो रहा है…",
      retry: "फिर कोशिश करें",
      submit: "भुगतान दर्ज करें",
      paid: "{{supplier}} को {{amount}} का भुगतान दर्ज हो गया।",
      paymentRecorded: "पेमेंट दर्ज हो गया",
    },
  },
  enums: {
    billStatus: {
      DRAFT: "ड्राफ़्ट",
      RECEIVED: "प्राप्त",
      APPROVED: "मंज़ूर",
      PAID: "चुकाया",
      DISPUTED: "विवादित",
      VOIDED: "रद्द",
    },
  },
  accountNodeId: {
    label: "किससे भुगतान हुआ",
    description:
      "कंपनी का बैंक या कैश अकाउंट, या मालिक का निजी पैसा अगर उन्होंने अपनी जेब से दिया। डिफ़ॉल्ट पेमेंट अकाउंट के लिए खाली छोड़ें।",
  },
  paidAt: {
    label: "पेमेंट की तारीख़",
    description: "पेमेंट किस तारीख़ को हुआ",
    placeholder: "2024-01-31",
  },
  amount: {
    label: "चुकाई गई राशि",
    description: "पूरी बकाया राशि चुकाने के लिए खाली छोड़ें।",
    placeholder: "0.00",
  },
  writeOffAccountId: {
    label: "अंतर का बट्टा खाता",
    description:
      "वह खाता जिसमें अंतर जाएगा, जैसे बैंक शुल्क या दी गई नकद छूट। बाकी राशि खुली रखनी हो तो खाली छोड़ें।",
  },
  reference: {
    label: "बैंक संदर्भ",
    description:
      "ट्रांसफ़र पर लिखा टेक्स्ट। यह एंट्री में रहता है, ताकि आप भुगतान फिर से ढूँढ सकें।",
    placeholder: "वैकल्पिक",
  },
  writeOffReason: {
    label: "बट्टे का कारण",
    description: "जर्नल एंट्री पर दिखेगा, जैसे बैंक शुल्क या जल्दी भुगतान पर 2% छूट।",
    placeholder: "बैंक शुल्क",
  },
  overpaymentAsAdvance: {
    label: "अतिरिक्त राशि को आपूर्तिकर्ता अग्रिम रखें",
    description:
      "बकाया से ऊपर की राशि अग्रिम के रूप में दर्ज होगी, जो इस आपूर्तिकर्ता के अगले बिल में समायोजित होगी।",
  },
  paymentCurrency: {
    label: "भुगतान मुद्रा",
    description:
      "जिस मुद्रा में आपने भुगतान किया, अगर वह बिल की मुद्रा से अलग है। बिल मुद्रा के लिए खाली छोड़ें।",
    placeholder: "EUR",
  },
  paymentAmount: {
    label: "भुगतान मुद्रा में राशि",
    description: "भुगतान मुद्रा में आपके खाते से कटी राशि।",
    placeholder: "0.00",
  },
  exchangeRate: {
    label: "विनिमय दर",
    description:
      "भुगतान मुद्रा की 1 इकाई बिल मुद्रा में कितनी है। भुगतान तिथि की सहेजी गई दर के लिए खाली छोड़ें।",
    placeholder: "1.10",
  },
  requestKey: {
    label: "अनुरोध कुंजी",
    description:
      "दोबारा भेजने पर वही कुंजी दें, ताकि बुकिंग दो बार न हो। अगले अनुरोध के लिए नई कुंजी दें।",
  },
};
