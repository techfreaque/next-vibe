import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    studio: "Media Studio",
    defaults: "डिफ़ॉल्ट",
  },

  get: {
    title: "Studio डिफ़ॉल्ट",
    titleShort: "Studio डिफ़ॉल्ट",
    description:
      "इमेज और वीडियो Studio किस मॉडल और फ़ॉर्मेट से शुरू हो। जब generate_image या generate_video की कॉल कोई फ़ील्ड छोड़ दे, तब भी यही लागू होते हैं। कॉल में दी गई वैल्यू हमेशा जीतती है।",
    response: {
      image: "इमेज",
      video: "वीडियो",
      model: "मॉडल",
      aspectRatio: "एस्पेक्ट रेशियो",
      size: "साइज़",
      quality: "क्वालिटी",
      duration: "लंबाई (सेकंड)",
      resolution: "रेज़ोल्यूशन",
    },
    success: {
      title: "डिफ़ॉल्ट लोड हुए",
      description: "आपके सेव किए Studio डिफ़ॉल्ट।",
    },
  },

  post: {
    title: "Studio डिफ़ॉल्ट सेव करें",
    titleShort: "डिफ़ॉल्ट सेव करें",
    description:
      "किसी Studio टूल का शुरुआती मॉडल और फ़ॉर्मेट सेव करता है। उस टूल का पूरा सेट भेजें: जो फ़ील्ड छोड़ेंगे, उसका कोई डिफ़ॉल्ट नहीं रहेगा। चुना गया मॉडल जो सपोर्ट नहीं करता, वह छोड़ दिया जाता है, कभी ज़बरदस्ती नहीं लगाया जाता।",
    fields: {
      kind: {
        label: "टूल",
        description: "image या video।",
        image: "इमेज",
        video: "वीडियो",
      },
      model: {
        label: "मॉडल",
        description:
          "इमेज या वीडियो कैटलॉग से मॉडल ID, जैसे qwen-edit। खाली = सामान्य चुनाव।",
      },
      aspectRatio: {
        label: "एस्पेक्ट रेशियो",
        description:
          'डिफ़ॉल्ट रेशियो, जैसे 9:16। "auto" = कोई रेशियो नहीं भेजा जाता, मॉडल तय करता है (एडिट मॉडल सोर्स इमेज का आकार रखते हैं)।',
        auto: "सेट नहीं (मॉडल तय करेगा)",
        r1x1: "1:1",
        r16x9: "16:9",
        r9x16: "9:16",
        r4x3: "4:3",
        r3x4: "3:4",
        r3x2: "3:2",
        r2x3: "2:3",
        r21x9: "21:9",
        r9x21: "9:21 (वीडियो)",
      },
      size: {
        label: "साइज़",
        description: "सिर्फ़ इमेज। तय साइज़ वाले मॉडल के लिए।",
        square: "स्क्वायर 1024",
        landscape: "लैंडस्केप 1792",
        portrait: "पोर्ट्रेट 1792",
      },
      quality: {
        label: "क्वालिटी",
        description: "सिर्फ़ इमेज। क्वालिटी सेटिंग वाले मॉडल के लिए।",
        standard: "स्टैंडर्ड",
        hd: "HD",
      },
      duration: {
        label: "लंबाई (सेकंड)",
        description: "सिर्फ़ वीडियो, जैसे 5 या 10।",
      },
      resolution: {
        label: "रेज़ोल्यूशन",
        description: "सिर्फ़ वीडियो, जैसे 720p या 1080p।",
      },
    },
    submit: "डिफ़ॉल्ट सेव करें",
    success: {
      title: "डिफ़ॉल्ट सेव हुए",
      description: "अब से Studio इन्हीं से शुरू होगा।",
    },
    errors: {
      wrongKind: "{{field}} {{kind}} डिफ़ॉल्ट पर लागू नहीं होता।",
      unknownModel: "{{model}} कोई {{kind}} मॉडल नहीं है।",
      ratio: "इमेज के लिए {{ratio}} उपलब्ध नहीं है।",
    },
  },

  widget: {
    empty: "कोई डिफ़ॉल्ट सेव नहीं है। Studio अपने सामान्य चुनाव से शुरू होता है।",
    notSet: "सेट नहीं",
    usual: "सामान्य चुनाव",
    secondsValue: "{{seconds}} s",
    openStudio: "{{kind}} Studio खोलें",
    loading: "डिफ़ॉल्ट लोड हो रहे हैं…",
  },

  errors: {
    validation: {
      title: "डिफ़ॉल्ट गलत हैं",
      description: "टूल, मॉडल और फ़ॉर्मेट जाँचें, फिर दोबारा कोशिश करें।",
    },
    unauthorized: {
      title: "लॉग इन नहीं",
      description: "Studio डिफ़ॉल्ट सेव करने के लिए लॉग इन करें।",
    },
    forbidden: {
      title: "एक्सेस नहीं",
      description: "आप सिर्फ़ अपने डिफ़ॉल्ट बदल सकते हैं।",
    },
    notFound: {
      title: "कुछ सेव नहीं",
      description: "अभी कोई Studio डिफ़ॉल्ट सेव नहीं है।",
    },
    server: {
      title: "सेव नहीं हुआ",
      description: "आपके डिफ़ॉल्ट सेव नहीं हो सके। दोबारा कोशिश करें।",
    },
    network: {
      title: "कनेक्शन टूटा",
      description: "कनेक्शन जाँचें और दोबारा कोशिश करें।",
    },
    unknown: {
      title: "कुछ गड़बड़ हुई",
      description: "दोबारा कोशिश करें।",
    },
    conflict: {
      title: "कहीं और बदला गया",
      description:
        "आपके डिफ़ॉल्ट किसी दूसरे टैब में बदले गए। पेज रीलोड करके दोबारा कोशिश करें।",
    },
    unsavedChanges: {
      title: "बदलाव सेव नहीं हुए",
      description: "पहले अपने बदलाव सेव करें या हटाएं।",
    },
  },
};
