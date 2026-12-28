import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "IndexNow सबमिट",
    titleShort: "IndexNow",
    description:
      "हर नए या बदले sitemap URL के साथ Bing, Yandex, Seznam, Naver और Yep को पिंग करें। सिर्फ़ प्रोडक्शन, पहले भेजे गए URL छोड़ देता है।",
    tag: "SEO",
    fields: {
      force: {
        label: "सब कुछ दोबारा भेजें",
        description: "हर sitemap URL दोबारा भेजें, सिर्फ़ नए या बदले हुए नहीं।",
      },
      dryRun: {
        label: "ड्राई रन",
        description: "लंबित URL को भेजे बिना गिनें।",
      },
    },
    response: {
      status: "स्टेटस",
      host: "होस्ट",
      totalUrls: "Sitemap URL",
      pendingUrls: "लंबित URL",
      submittedUrls: "भेजे गए URL",
      requests: "भेजी गई रिक्वेस्ट",
    },
    errors: {
      unauthorized: {
        title: "साइन इन नहीं है",
        description: "URL सबमिट करने के लिए एडमिन के रूप में साइन इन करें।",
      },
      forbidden: {
        title: "सिर्फ़ एडमिन",
        description: "IndexNow पर URL सिर्फ़ एडमिन सबमिट कर सकते हैं।",
      },
      server: {
        title: "सबमिशन फ़ेल हुआ",
        description:
          "IndexNow ने सबमिशन ठुकरा दिया या sitemap बन नहीं सका। सर्वर लॉग जाँचें।",
      },
      unknown: {
        title: "अनपेक्षित एरर",
        description: "URL सबमिट करते समय कुछ गड़बड़ हुई।",
      },
      validation: {
        title: "इनपुट गलत है",
        description: "भेजे गए विकल्प जाँचें।",
      },
      keyUnreachable: {
        title: "की फ़ाइल नहीं मिली",
        description:
          "साइट रूट पर IndexNow की फ़ाइल ने key के साथ 200 नहीं लौटाया, इसलिए कुछ नहीं भेजा गया। सर्वर लॉग जाँचें।",
      },
      network: {
        title: "IndexNow तक नहीं पहुँच सके",
        description:
          "IndexNow API ने जवाब नहीं दिया। अगला रन लंबित URL दोबारा आज़माएगा।",
      },
    },
    success: {
      title: "हो गया",
      description: "IndexNow रन पूरा हुआ।",
    },
  },
  widget: {
    intro: "देखें कि साइटमैप के कौन-से पेज अभी IndexNow पर भेजने बाकी हैं।",
    url: "पेज का URL",
    urlHelp:
      "पूरा साइटमैप देखने के लिए इसे खाली छोड़ें। आप पूरा URL या /en-GLOBAL/story जैसा पाथ भी डाल सकते हैं।",
    checkUrl: "यह पेज जाँचें",
    checkSitemap: "बाकी URL जाँचें",
    working: "साइटमैप की जाँच हो रही है…",
    submissionOptions: "भेजने के विकल्प",
    clearUrl: "साइटमैप के बदलाव भेजने के लिए पेज का URL हटाएँ।",
    submitHelp: "सर्च इंजन को सिर्फ़ लाइव साइट से सूचना भेजी जा सकती है।",
    submit: "नए और बदले हुए URL भेजें",
    cancel: "रद्द करें",
    indexingNote:
      "IndexNow बताता है कि URL भेजा गया है। उसे इंडेक्स में शामिल करने का फ़ैसला सर्च इंजन करते हैं।",
    checkedUrl: "जाँचा गया पेज",
    inSitemap: "साइटमैप में है और भेजना बाकी है",
    alreadySent: "यह वर्शन IndexNow पर भेजा जा चुका है",
    outsideSitemap: "यह पेज साइटमैप में नहीं है",
  },
  enums: {
    status: {
      submitted: "भेजे गए",
      unchanged: "कुछ नया नहीं",
      dryRun: "साइटमैप की जाँच पूरी हुई",
      notProduction: "छोड़ा गया (प्रोडक्शन नहीं)",
    },
  },
  task: {
    description:
      "हर 15 मिनट में: नए या बदले sitemap URL IndexNow (Bing, Yandex और पार्टनर) को भेजता है।",
  },
};
