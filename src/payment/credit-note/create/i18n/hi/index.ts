import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "बिलिंग",
  tags: {
    payment: "पेमेंट",
    invoice: "इनवॉइस",
    ar: "प्राप्य खाते",
    creditNote: "क्रेडिट नोट",
  },
  post: {
    title: "क्रेडिट नोट बनाएँ",
    titleShort: "क्रेडिट नोट",
    description:
      "पोस्ट हो चुके इनवॉइस पर पूरा या आंशिक क्रेडिट जारी करें। यह नोट संबंधित प्राप्य, राजस्व और VAT को उलट देता है।",
    form: {
      title: "क्रेडिट नोट बनाएँ",
      description: "मौजूदा इनवॉइस के विरुद्ध क्रेडिट जारी करें",
    },
    response: {
      success: "क्रेडिट नोट बन गया",
      message: "स्टेटस मैसेज",
      creditNote: {
        title: "क्रेडिट नोट",
        subtitle: "बने क्रेडिट नोट का ब्योरा",
        id: "क्रेडिट नोट ID",
        invoiceId: "मूल इनवॉइस ID",
        companyId: "कंपनी ID",
        currency: "मुद्रा",
        status: "स्टेटस",
        amount: "राशि",
        reason: "कारण",
        createdAt: "बनाया गया",
        updatedAt: "अपडेट किया गया",
      },
    },
    errors: {
      invalidCorrection: "बिल की कुल रकम घटाने वाली कम कीमत दर्ज करें।",
      alreadyCorrected:
        "इस वस्तु की कीमत पहले ही सुधारी जा चुकी है। बदलाव देखने के लिए क्रेडिट नोट खोलें।",
      creditLines: "मूल इनवॉइस से धनात्मक मात्रा और VAT दरों के साथ क्रेडिट लाइनें डालें।",
      creditLimit: "इस इनवॉइस पर अब इतना क्रेडिट नहीं दिया जा सकता।",
      originalPosting: "क्रेडिट जारी करने से पहले मूल इनवॉइस की पोस्टिंग का मिलान करें।",
      posting: "कंपनी की मुद्रा, खुली अकाउंटिंग अवधि और मूल पोस्टिंग अकाउंट जाँचें।",
      unauthorized: {
        title: "अनधिकृत",
        description: "ऑथेंटिकेशन ज़रूरी है",
      },
      validation: {
        title: "वैलिडेशन एरर",
        description: "पैरामीटर गलत हैं",
      },
      server: {
        title: "सर्वर एरर",
        description: "आंतरिक सर्वर एरर हुई",
      },
      unknown: {
        title: "अज्ञात एरर",
        description: "कोई अज्ञात एरर हुई",
      },
      network: {
        title: "नेटवर्क एरर",
        description: "नेटवर्क एरर हुई",
      },
      forbidden: {
        title: "प्रतिबंधित",
        description: "एक्सेस प्रतिबंधित",
      },
      notFound: {
        title: "नहीं मिला",
        description: "इनवॉइस नहीं मिला",
      },
      conflict: {
        title: "क्रेडिट नहीं दिया जा सकता",
        description:
          "क्रेडिट नोट केवल उन चालानों के लिए जारी कर सकते हैं जिनका भुगतान लंबित है या हो चुका है",
      },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "कुछ बदलाव सेव नहीं हुए हैं",
      },
    },
    success: {
      title: "सफल",
      description: "क्रेडिट नोट बना और जर्नल एंट्री पोस्ट हुई",
    },
    widget: {
      correctionHint: "सही दाम दर्ज करें।",
      correctPrice: "बिल में कीमत सुधारें",
      chooseLine: "किस वस्तु की कीमत गलत है?",
      newPrice: "कर से पहले सही इकाई कीमत",
      openAfter: "सुधार के बाद बकाया {{amount}}",
      sentNote: "क्रेडिट नोट भेज दिया गया",
      resendNote: "फिर से भेजें",
      prepareSupplement: "अंतर की रकम का बिल तैयार करें",
      openAfterSupplement:
        "अतिरिक्त बिल जारी करने के बाद ग्राहक को कुल {{amount}} चुकाने होंगे।",
      supplementHint:
        "अतिरिक्त {{amount}} के लिए अलग बिल बनाएँ। पहले से दर्ज भुगतान मूल बिल में ही रहेगा।",
      supplementLine: "{{item}} ({{reference}} के दाम का अंतर)",
      sendNote: "क्रेडिट नोट भेजें",
      readFailed: "चुना हुआ इनवॉइस लोड नहीं हो सका",
      retryRead: "इनवॉइस दोबारा लोड करें",
      number: "क्रेडिट नोट नंबर",
      amountLabel: "{{label}} · {{amount}}",
      available: "उपलब्ध क्रेडिट",
      dismiss: "बंद करें",
      namedSource: "स्रोत इनवॉइस {{reference}}",
      sourceInvoice: "स्रोत इनवॉइस",
      changeInvoice: "इनवॉइस बदलें",
      openNamedNote: "क्रेडिट नोट {{reference}} खोलें",
      openNote: "क्रेडिट नोट खोलें",
      itemsHint:
        "जितना क्रेडिट देना है, उतनी मात्रा या कीमत डालें। जारी करने से पहले आप सब कुछ जाँचेंगे।",
      remainsAfter: "इनवॉइस की सुधारी गई कुल राशि {{amount}}",
      settleCredit: "लौटाएँ या रखें",
      reviewCredit: "क्रेडिट देखें",
      backToItems: "आइटम पर वापस",
      reviewStep: "क्रेडिट होने वाले आइटम",
      openNamedSource: "इनवॉइस {{reference}} खोलें",
      openSource: "स्रोत इनवॉइस खोलें",
      chooseInvoice: "जारी किया हुआ इनवॉइस चुनें",
      modes: { amount: "एक रकम", items: "चुने हुए आइटम", full: "पूरा इनवॉइस" },
      amountQuestion: "कितना ज़्यादा लिया गया?",
      amountHint: "VAT के साथ। VAT भी साथ में ठीक हो जाता है।",
      amountLimit:
        "ज़्यादा से ज़्यादा {{amount}} का क्रेडिट हो सकता है। इससे कम राशि डालें।",
      amountLine: "{{reference}} की कीमत में सुधार",
      partial: "चुने हुए आइटम",
      creditTotal: "जारी होने वाला क्रेडिट",
      unavailable: "इस इनवॉइस में क्रेडिट देने लायक कोई राशि नहीं बची।",
      issue: "क्रेडिट नोट जारी करें",
      issued: "क्रेडिट नोट जारी हुआ",
      back: "वापस",
      submit: "क्रेडिट नोट बनाएँ",
    },
  },
  invoiceId: {
    label: "इनवॉइस ID",
    description: "जिस इनवॉइस पर क्रेडिट दिया जा रहा है",
    placeholder: "इनवॉइस ID डालें",
  },
  companyId: {
    label: "कंपनी ID",
    description: "क्रेडिट नोट जारी करने वाली कंपनी",
    placeholder: "कंपनी ID डालें",
  },
  reason: {
    label: "कारण",
    description: "यह क्रेडिट क्यों जारी हो रहा है",
    placeholder: "क्रेडिट का कारण बताएँ",
  },
  lineItems: {
    label: "लाइन आइटम",
    description: "वैकल्पिक आंशिक क्रेडिट लाइनें। न दें तो पूरा क्रेडिट लगेगा।",
    placeholder: "",
  },
};
