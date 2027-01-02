import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    purchasing: "परचेज़",
    vendorPrice: "वेंडर प्राइस",
  },
  fields: {
    companyId: {
      label: "कंपनी",
      description: "वह कंपनी जिसके वेंडर प्राइस आप मैनेज करते हैं।",
      placeholder: "कंपनी चुनें",
    },
    vendorId: {
      label: "वेंडर",
      description: "वह सप्लायर जो यह प्रोडक्ट बेचता है।",
      placeholder: "वेंडर चुनें",
    },
    productId: {
      label: "प्रोडक्ट",
      description: "वह प्रोडक्ट जो आप इस वेंडर से खरीदते हैं।",
      placeholder: "प्रोडक्ट चुनें",
    },
    vendorProductCode: {
      label: "वेंडर प्रोडक्ट कोड",
      description: "वेंडर का अपना आर्टिकल नंबर, जो ऑर्डर पर छपता है।",
      placeholder: "जैसे ACM-4711",
    },
    vendorProductName: {
      label: "वेंडर प्रोडक्ट नाम",
      description: "वह नाम जिससे वेंडर इस प्रोडक्ट को बेचता है।",
      placeholder: "जैसे ऑफ़िस चेयर, काली",
    },
    currency: {
      label: "करेंसी",
      description: "प्राइस की करेंसी। डिफ़ॉल्ट रूप से वेंडर की करेंसी।",
      placeholder: "EUR",
    },
    price: {
      label: "यूनिट प्राइस",
      description: "इस क्वांटिटी से आगे प्रति यूनिट नेट प्राइस।",
      placeholder: "0.00",
    },
    minQuantity: {
      label: "मिनिमम क्वांटिटी",
      description:
        "प्राइस इसी क्वांटिटी से लागू होता है। रीप्लेनिशमेंट इससे कम कभी ऑर्डर नहीं करता।",
      placeholder: "1",
    },
    leadTimeDays: {
      label: "लीड टाइम (दिन)",
      description: "ऑर्डर से डिलीवरी तक कितने दिन।",
      placeholder: "0",
    },
    isPreferred: {
      label: "प्रेफ़र्ड वेंडर",
      description:
        "रीप्लेनिशमेंट सबसे पहले इसी वेंडर से ऑर्डर करता है। हर प्रोडक्ट का सिर्फ़ एक प्रेफ़र्ड वेंडर हो सकता है।",
    },
    validFrom: {
      label: "कब से लागू",
      description: "प्राइस लागू होने का पहला दिन। खाली छोड़ें तो अभी से लागू।",
    },
    validTo: {
      label: "कब तक लागू",
      description: "प्राइस लागू रहने का आखिरी दिन। खाली छोड़ें तो कोई एंड डेट नहीं।",
    },
    search: {
      label: "खोजें",
      description: "वेंडर, प्रोडक्ट या वेंडर प्रोडक्ट कोड।",
      placeholder: "प्राइस खोजें",
    },
    includeArchived: {
      label: "आर्काइव्ड भी दिखाएँ",
      description: "आर्काइव किए गए प्राइस भी लिस्ट में दिखाएँ।",
    },
    priceId: {
      label: "वेंडर प्राइस",
      description: "वह वेंडर प्राइस जिसे बदलना है।",
    },
  },
  response: {
    id: "ID",
    vendorName: "वेंडर",
    productName: "प्रोडक्ट",
    isActive: "एक्टिव",
    canWrite: "एडिट कर सकते हैं",
    total: "प्राइस",
  },
  list: {
    title: "वेंडर प्राइस",
    titleShort: "वेंडर प्राइस",
    description:
      "हर वेंडर किस प्रोडक्ट का कितना लेता है, किस क्वांटिटी से और कितने दिन में डिलीवर करता है।",
    success: {
      title: "वेंडर प्राइस लोड हो गए",
      description: "वेंडर प्राइस अप टू डेट हैं।",
    },
    widget: {
      import: "DATANORM आयात करें",
      add: "वेंडर प्राइस जोड़ें",
      edit: "एडिट करें",
      archive: "आर्काइव करें",
      empty:
        "अभी कोई वेंडर प्राइस नहीं है। एक जोड़ें, ताकि परचेज़ ऑर्डर और रीप्लेनिशमेंट को पता रहे कि कितना देना है।",
      preferred: "प्रेफ़र्ड",
      archived: "आर्काइव्ड",
      expired: "एक्सपायर्ड",
      fromQuantity: "{{quantity}} से",
      leadTime: "{{days}} दिन",
      validRange: "{{from}} से {{to}} तक",
      validFromOnly: "{{from}} से",
      validToOnly: "{{to}} तक",
      always: "हमेशा",
      noCompany: "आप अभी किसी कंपनी के मेंबर नहीं हैं।",
      panelTitle: "वेंडर प्राइस",
    },
  },
  create: {
    title: "वेंडर प्राइस जोड़ें",
    titleShort: "नया वेंडर प्राइस",
    description:
      "दर्ज करें कि वेंडर किसी प्रोडक्ट का कितना लेता है। परचेज़ ऑर्डर लाइन और रीप्लेनिशमेंट इसी का इस्तेमाल करते हैं।",
    success: {
      title: "वेंडर प्राइस सेव हो गया",
      description: "इस प्रोडक्ट की नई परचेज़ ऑर्डर लाइन में यही प्राइस लगेगा।",
    },
  },
  update: {
    title: "वेंडर प्राइस एडिट करें",
    titleShort: "प्राइस एडिट करें",
    description: "प्राइस, क्वांटिटी, लीड टाइम या वैलिडिटी बदलें।",
    success: {
      title: "वेंडर प्राइस अपडेट हो गया",
      description: "बदलाव नई परचेज़ ऑर्डर लाइन पर लागू होगा।",
    },
  },
  archive: {
    title: "वेंडर प्राइस आर्काइव करें",
    titleShort: "आर्काइव करें",
    description: "नए ऑर्डर में यह प्राइस अब इस्तेमाल न हो।",
    consequence:
      "मौजूदा परचेज़ ऑर्डर के प्राइस नहीं बदलेंगे। नई लाइन और रीप्लेनिशमेंट इस प्राइस को नज़रअंदाज़ करेंगे।",
    success: {
      title: "वेंडर प्राइस आर्काइव हो गया",
      description: "नए ऑर्डर अब इस प्राइस का इस्तेमाल नहीं करेंगे।",
    },
  },
  widget: {
    back: "वापस",
    cancel: "कैंसल",
    create: "प्राइस सेव करें",
    save: "बदलाव सेव करें",
    more: "आपूर्तिकर्ता का कोड, न्यूनतम मात्रा और तारीखें",
  },
  datanorm: {
    title: "DATANORM कैटलॉग आयात करें",
    titleShort: "DATANORM",
    description:
      "अपने थोक विक्रेता के आइटम, भाव और समूह लाएँ। सहेजने से पहले दिखता है कि क्या बदलेगा।",
    enter: "आयात करें",
    entered: "आयात हुआ",
    version: "DATANORM संस्करण",
    articles: "आइटम",
    changeNew: "नए",
    changePrice: "नया भाव",
    changeSame: "बिना बदलाव",
    changeArchived: "संग्रहित",
    changeNumber: "नया नंबर",
    charset: "कैरेक्टर सेट",
    charsets: {
      utf8: "UTF-8",
      windows1252: "Windows (ANSI)",
      dos: "DOS (850/437)",
    },
    noteCharset: "{{charset}} के रूप में पढ़ा गया। नीचे की सूची में विशेष अक्षर जाँच लें।",
    tiers: "मात्रा भाव",
    categories: "आइटम समूह",
    unknown: "अनजान आइटम",
    withoutPrice: "बिना भाव",
    withoutListPrice: "बिना सूची भाव",
    withoutDiscount: "बिना छूट",
    missingGroups: "बिना छूट वाले छूट समूह",
    unreadable: "न पढ़ी जा सकी पंक्तियाँ",
    choose: "फ़ाइलें चुनें",
    other: "दूसरी फ़ाइलें चुनें",
    done: "कैटलॉग आयात हो गया।",
    show: "सप्लायर भाव देखें",
    summary: "नतीजा",
    check: "क्या बदलेगा",
    nothing: "कुछ नहीं बदलता।",
    noteDiscount:
      "सूची भाव है पर छूट नहीं, नए आइटम सूची भाव पर सहेजे जाते हैं: {{count}} (समूह: {{groups}})। अपना भाव पाने के लिए .RAB फ़ाइल जोड़ें।",
    noteListPrice:
      "बिना सूची भाव के नए आइटम, आप तय करने तक बिक्री भाव 0 रहता है: {{count}}।",
    notePrice: "बिना भाव के नए आइटम, छोड़े गए: {{count}}।",
    noteUnknown:
      "ऐसे आइटम की भाव पंक्तियाँ जो इस सप्लायर ने अभी नहीं भेजे: {{count}}। पहले DATANORM.001 आयात करें।",
    noteUnreadable: "न पढ़ी जा सकीं पंक्तियाँ, छोड़ी गईं: {{count}} ({{lines}})",
    noteKept: "पहले से मौजूद उत्पादों के नाम और बिक्री भाव वैसे ही रहते हैं।",
    unit: "इकाई",
    listPrice: "सूची भाव",
    yourPrice: "आपका भाव",
    change: "बदलाव",
    more: "पहले {{count}} आइटम दिखाए गए हैं।",
    import: "अभी आयात करें",
    entering: "आयात हो रहा है…",
    files: {
      label: "DATANORM फ़ाइलें",
      description:
        "थोक विक्रेता की फ़ाइलें: DATANORM.001 और हों तो .RAB, .WRG और DATPREIS। सभी एक साथ चुनें।",
    },
    success: {
      title: "फ़ाइलें पढ़ी गईं",
      description: "नतीजे में दिखता है कि क्या बदला।",
    },
    errors: {
      tooLarge: "फ़ाइलें बहुत बड़ी या बहुत अधिक हैं। एक बार में कम आयात करें।",
      notDatanorm: "ये DATANORM 4 या 5 फ़ाइलें नहीं हैं।",
      noArticles: "फ़ाइलों में न आइटम हैं न भाव।",
      partial:
        "आयात बीच में रुक गया। वही फ़ाइलें दोबारा आयात करें: कुछ भी दो बार नहीं जुड़ेगा।",
      tooMany: "{{max}} से अधिक आइटम। कैटलॉग हिस्सों में आयात करें।",
    },
  },
  errors: {
    validation: {
      title: "प्राइस जाँचें",
      description: "एक या ज़्यादा फ़ील्ड खाली हैं या गलत हैं।",
    },
    network: {
      title: "कनेक्शन की समस्या",
      description: "सर्वर तक नहीं पहुँच पाए। फिर से कोशिश करें।",
    },
    unauthorized: {
      title: "साइन इन ज़रूरी है",
      description: "वेंडर प्राइस मैनेज करने के लिए साइन इन करें।",
    },
    forbidden: {
      title: "एक्सेस नहीं है",
      description: "इसके लिए इस कंपनी के परचेज़ में राइट एक्सेस चाहिए।",
    },
    notFound: {
      title: "वेंडर प्राइस नहीं मिला",
      description: "यह वेंडर प्राइस मौजूद नहीं है या किसी दूसरी कंपनी का है।",
    },
    server: {
      title: "सर्वर एरर",
      description: "वेंडर प्राइस सेव नहीं हो पाया। फिर से कोशिश करें।",
    },
    unknown: {
      title: "अनपेक्षित एरर",
      description: "कुछ गड़बड़ हो गई। फिर से कोशिश करें।",
    },
    unsavedChanges: {
      title: "बदलाव सेव नहीं हुए",
      description: "पहले अपने बदलाव सेव करें या हटा दें।",
    },
    conflict: {
      title: "कॉन्फ़्लिक्ट",
      description: "इस बीच वेंडर प्राइस बदल गया है। रीलोड करके फिर से कोशिश करें।",
    },
    vendorNotFound: "यह वेंडर मौजूद नहीं है, इनएक्टिव है या किसी दूसरी कंपनी का है।",
    productNotFound: "यह प्रोडक्ट मौजूद नहीं है या किसी दूसरी कंपनी का है।",
    invalidValidity: "एंड डेट, स्टार्ट डेट के बराबर या उसके बाद होनी चाहिए।",
    noCompany: "आप अभी किसी कंपनी के मेंबर नहीं हैं।",
  },
};
