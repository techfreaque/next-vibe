import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "अलर्ट",
  description:
    "अभी क्या गड़बड़ है, क्यों है और क्या करना है। सुलझे मामले अपने इतिहास के साथ यहीं रहते हैं।",
  empty: "कोई अलर्ट नहीं",
  fields: {
    state: "स्थिति",
    kind: "विषय",
    id: "मामले की ID",
    limit: "कितने",
  },
  enums: {
    kind: {
      freePool: "मुफ़्त क्रेडिट",
      payment: "भुगतान और धोखाधड़ी",
      provider: "AI प्रदाता",
      finance: "बिक्री और मार्जिन",
      system: "ऐप और सर्वर",
      signups: "साइन-अप और दुरुपयोग",
      model: "AI मॉडल",
      apiAccess: "लॉक किए गए API खाते",
    },
    state: {
      open: "खुला",
      solved: "सुलझा",
    },
    event: {
      opened: "शुरू हुआ",
      worse: "हालत बिगड़ी",
      newCause: "नई वजह",
      solved: "सुलझा",
    },
  },
  mail: {
    note: "नोट",
    normal: "आम तौर पर: {{value}}",
    cause: "सबसे संभावित वजह",
    causeCounted: "वजह",
    steps: "क्या करें",
    done: "पहले ही हो चुका: {{step}}",
    undo: "वापस लेने के लिए: {{how}}",
    ifNothing: "अगर कोई कुछ न करे",
    next: "अगला मेल",
    nextOpen: "सिर्फ़ तब, जब हालत बिगड़े, नई वजह मिले या मामला सुलझ जाए।",
    nextSolved: "कोई नहीं। यह मामला बंद है।",
  },
  close: {
    title: "अलर्ट बंद करें",
    description:
      "जब फ़ैसला हो चुका हो और कुछ करना बाकी न हो, तो खुला अलर्ट बंद करता है। नोट इतिहास में रहता है और आखिरी मेल में जाता है।",
    note: "क्या फ़ैसला हुआ?",
    notePlaceholder: "जाँच की: असली व्यक्ति है, भुगतान रहने दें।",
    submit: "अलर्ट बंद करें",
    done: "अलर्ट बंद हुआ",
    gone: "यह अलर्ट मौजूद नहीं है या पहले ही बंद है।",
  },
  check: {
    title: "खुले अलर्ट जाँचें",
    description: "निपट चुके अलर्ट बंद करता है और रुके हुए मेल भेजता है।",
    closed: "बंद हुए",
    waiting: "रुके हुए मेल",
  },
  widget: {
    history: "इतिहास",
    details: "विवरण",
  },
  errors: {
    validation: {
      title: "इनपुट जाँचें",
      description: "किसी फ़िल्टर में ऐसी वैल्यू है जो मौजूद नहीं है।",
    },
    network: {
      title: "कनेक्शन नहीं है",
      description: "अलर्ट लोड नहीं हुए। फिर से कोशिश करें।",
    },
    access: {
      title: "एक्सेस नहीं है",
      description: "अलर्ट सिर्फ़ एडमिन देख सकते हैं।",
    },
    server: {
      title: "अलर्ट लोड नहीं हुए",
      description: "थोड़ी देर में फिर कोशिश करें।",
    },
  },
};
