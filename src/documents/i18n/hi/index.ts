import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "दस्तावेज़",
  tags: {
    documents: "दस्तावेज़",
    attachments: "अटैचमेंट",
  },
  enums: {
    recordType: {
      company: "कंपनी की सामान्य फ़ाइल",
      privateCompany: "कंपनी की निजी फ़ाइल",
      invoice: "इनवॉइस",
      estimate: "कोटेशन",
      bill: "विक्रेता बिल",
      salesOrder: "बिक्री ऑर्डर",
      purchaseOrder: "खरीद ऑर्डर",
      journalEntry: "जर्नल एंट्री",
      product: "उत्पाद",
      contact: "संपर्क",
      bankStatementLine: "बैंक स्टेटमेंट की प्रविष्टि",
      expenseReport: "खर्च रिपोर्ट",
      vendorCredit: "सप्लायर क्रेडिट नोट",
    },
  },
  filing: {
    copyAddress: "फ़ाइल का पता कॉपी करें",
    duplicateNext:
      "दूसरी फ़ाइल चुनें, या दस्तावेज़ों पर लौटकर ऊपर दिया गया फ़ाइल नाम खोजें।",
    fileFormat: "फ़ाइल का प्रारूप",
    technicalDetails: "तकनीकी जानकारी",
    formatCode: "प्रारूप का कोड",
    checkValue: "फ़ाइल की जाँच का मान (SHA-256)",
    folder: "फ़ोल्डर",
    folderHelp: "किसी मौजूदा या नए फ़ोल्डर का नाम लिखें।",
    withoutFolder: "बिना फ़ोल्डर के",
    inFolder: "“{{folder}}” फ़ोल्डर में",
    save: "फ़ाइल सहेजें",
    saved: "“{{filename}}” सहेजी गई।",
    back: "दस्तावेज़ों पर लौटें",
    linkRecord: "ग्राहक या किसी अन्य रिकॉर्ड से जोड़ें",
    extras: "नोट और खोज-शब्द",
    share: "सहकर्मी के लिए लिंक कॉपी करें",
    copied: "लिंक कॉपी हो गया",
    afterCopy: "इसे ऐसे सहकर्मी को संदेश में भेजें जिसे फ़ाइल खोलने की अनुमति पहले से है।",
    copyError: "लिंक फिर से कॉपी करें।",
    keepExtension: "फ़ाइल के नाम का मूल एक्सटेंशन रहने दें।",
    open: "फ़ाइल देखें",
  },
  errors: {
    recordRequired: "वह रिकॉर्ड चुनें जिसमें फ़ाइल जोड़नी है।",
    validation: {
      title: "फ़ाइल की जानकारी जाँचें",
      description: "कुछ फ़ील्ड खाली हैं या उनका फ़ॉर्मेट गलत है।",
    },
    unauthorized: {
      title: "पहले साइन इन करें",
      description: "कंपनी की फ़ाइलों पर काम करने के लिए साइन इन करें।",
    },
    forbidden: {
      title: "एक्सेस नहीं है",
      description: "इस कंपनी में आपकी भूमिका इसकी अनुमति नहीं देती।",
    },
    notFound: {
      title: "नहीं मिला",
      description: "यह फ़ाइल या रिकॉर्ड इस कंपनी में मौजूद नहीं है।",
    },
    conflict: {
      title: "पहले से अटैच है",
      description: "यही फ़ाइल इस रिकॉर्ड से पहले से अटैच है।",
    },
    server: {
      title: "सेव नहीं हो सका",
      description: "सर्वर में गड़बड़ी हुई। थोड़ी देर में फिर कोशिश करें।",
    },
    network: {
      title: "कनेक्शन नहीं है",
      description: "अपना कनेक्शन जाँचें और फिर कोशिश करें।",
    },
    unknown: {
      title: "कुछ गड़बड़ हो गई",
      description: "एक अनपेक्षित गड़बड़ी हुई। फिर कोशिश करें।",
    },
    unsavedChanges: {
      title: "बदलाव सेव नहीं हुए",
      description: "पहले चुनी गई फ़ाइल अपलोड करें या हटा दें।",
    },
    tooLarge: "फ़ाइल {{size}} से बड़ी है।",
    badType:
      "ये फ़ॉर्मेट चलते हैं: PDF, XML, PNG, JPEG, WebP, TXT, CSV, DOCX, XLSX, ODT और ODS। फ़ाइल का कंटेंट उसके एक्सटेंशन से मेल खाना चाहिए।",
    invalidContent: "फ़ाइल का कंटेंट पढ़ा नहीं जा सका।",
    duplicate: "यही फ़ाइल पहले से {{filename}} नाम से अटैच है।",
    evidence:
      "यह फ़ाइल अकाउंटिंग सबूत के तौर पर रखी जाती है, इसलिए डिलीट नहीं हो सकती। इसकी जगह नया वर्ज़न अपलोड करें।",
    recordClosed:
      "यह खर्च रिपोर्ट पोस्ट, भुगतान या रद्द हो चुकी है, इसमें नई फ़ाइल नहीं जुड़ सकती।",
    deleteRole:
      "इस फ़ाइल को सिर्फ़ अपलोड करने वाला, मालिक या एडमिन डिलीट कर सकता है।",
    includeDeleted: "डिलीट की गई फ़ाइलें सिर्फ़ मालिक और एडमिन देख सकते हैं।",
  },
  fields: {
    companyId: {
      label: "कंपनी",
      description: "वह कंपनी जिसकी यह फ़ाइल है।",
    },
    recordType: {
      label: "रिकॉर्ड का प्रकार",
      description: "फ़ाइल किस तरह के रिकॉर्ड से जुड़ी है।",
    },
    recordId: {
      label: "रिकॉर्ड",
      description: "इनवॉइस, ऑर्डर, एंट्री, उत्पाद या संपर्क की ID।",
    },
    filename: {
      label: "फ़ाइल का नाम",
      description: "एक्सटेंशन के साथ नाम, जैसे signed-order.pdf।",
    },
    mimeType: {
      label: "फ़ाइल का प्रकार",
      description: "फ़ाइल का MIME टाइप, जैसे application/pdf।",
    },
    contentBase64: {
      label: "फ़ाइल",
      description: "Base64 में एन्कोड किया गया फ़ाइल कंटेंट। अधिकतम 10 MB।",
    },
    note: {
      label: "नोट",
      description: "वैकल्पिक: यह फ़ाइल क्या है, जैसे ग्राहक ने साइन किया।",
    },
    tags: {
      label: "टैग",
      description: "वैकल्पिक लेबल, ताकि बाद में फ़ाइल आसानी से मिले।",
    },
    tag: {
      label: "टैग",
      description: "सिर्फ़ इस टैग वाली फ़ाइलें दिखाएँ।",
    },
    search: {
      label: "खोजें",
      description: "फ़ाइल का नाम, नोट या उससे जुड़े रिकॉर्ड का नाम या नंबर डालकर खोजें।",
      placeholder: "फ़ाइलें खोजें",
    },
    includeDeleted: {
      label: "डिलीट की गई दिखाएँ",
      description: "डिलीट की गई फ़ाइलें भी दिखाएँ (मालिक और एडमिन)।",
    },
    page: { label: "पेज", description: "पेज नंबर।" },
    pageSize: { label: "हर पेज पर", description: "हर पेज पर कितनी फ़ाइलें।" },
    attachmentId: {
      label: "फ़ाइल",
      description: "अटैच की गई फ़ाइल की ID।",
    },
    reason: {
      label: "कारण",
      description: "फ़ाइल क्यों हटाई जा रही है। यह ऑडिट ट्रेल में दर्ज रहता है।",
    },
  },
  response: {
    id: "फ़ाइल ID",
    filename: "फ़ाइल का नाम",
    mimeType: "प्रकार",
    length: "साइज़",
    recordType: "रिकॉर्ड का प्रकार",
    recordId: "रिकॉर्ड ID",
    recordLabel: "रिकॉर्ड",
    note: "नोट",
    tags: "टैग",
    uploadedBy: "अपलोड करने वाला",
    createdAt: "अपलोड हुई",
    deletedAt: "डिलीट हुई",
    sha256: "SHA-256",
    total: "फ़ाइलें",
    canWrite: "अपलोड कर सकते हैं",
    contentBase64: "कंटेंट",
    bytesNote: "डाउनलोड",
    isEvidence: "अकाउंटिंग सबूत",
  },
  upload: {
    title: "फ़ाइल अपलोड करें",
    description: "कंपनी की फ़ाइल अपलोड करें या उसे किसी रिकॉर्ड में जोड़ें।",
    success: {
      title: "फ़ाइल अटैच हो गई",
      description: "फ़ाइल रिकॉर्ड के साथ सेव हो गई है।",
    },
    widget: {
      destination: "किससे जोड़ें",
      privateFileHint: "यह फ़ाइल सिर्फ़ कंपनी के मालिक और एडमिन खोल सकते हैं।",
      chooseTypeHint: "कंपनी की सामान्य फ़ाइल अपलोड करें या उससे जुड़ा रिकॉर्ड चुनें।",
      pick: "फ़ाइल चुनें",
      reading: "फ़ाइल पढ़ी जा रही है...",
      submit: "अटैच करें",
      attached: "{{filename}} अटैच हो गई",
      another: "एक और अटैच करें",
      hint: "PDF, इमेज, ऑफ़िस फ़ाइलें, XML, TXT या CSV। अधिकतम आकार {{size}}।",
    },
  },
  list: {
    title: "दस्तावेज़",
    titleShort: "दस्तावेज़",
    description: "कंपनी के दस्तावेज़ और उसके रिकॉर्ड से जुड़ी फ़ाइलें।",
    success: {
      title: "फ़ाइलें लोड हो गईं",
      description: "फ़ाइलों की लिस्ट अप टू डेट है।",
    },
    widget: {
      upload: "फ़ाइल अपलोड करें",
      empty: "अभी कोई फ़ाइल नहीं है।",
      emptyHint: "कंपनी की सामान्य फ़ाइल अपलोड करें या उससे जुड़ा रिकॉर्ड चुनें।",
      emptyRecord: "इस रिकॉर्ड पर अभी कोई फ़ाइल नहीं है।",
      count: "{{count}} फ़ाइलें",
      countOne: "1 फ़ाइल",
      presetRecent: "हाल के अपलोड",
      presetInvoices: "इनवॉइस",
      presetBills: "विक्रेता बिल",
      presetOrders: "बिक्री ऑर्डर",
      presetEntries: "जर्नल एंट्री",
      download: "डाउनलोड करें",
      openRecord: "रिकॉर्ड खोलें",
      delete: "डिलीट करें",
      deleted: "डिलीट की गई",
      evidence: "सबूत",
      by: "{{name}} द्वारा",
      noCompany: "फ़ाइलें रखने के लिए किसी कंपनी से जुड़ें या नई कंपनी बनाएँ।",
      panelTitle: "फ़ाइलें",
      attach: "फ़ाइल अटैच करें",
      allTypes: "सभी प्रकार",
      back: "वापस",
      retry: "फिर कोशिश करें",
      loading: "फ़ाइलें लोड हो रही हैं...",
      emptyFiltered: "इन फ़िल्टर से कोई फ़ाइल मेल नहीं खाती।",
      clearFilters: "फ़िल्टर हटाएँ",
      colFile: "फ़ाइल",
      colRecord: "रिकॉर्ड",
      colSize: "साइज़",
      colUploaded: "अपलोड हुई",
    },
  },
  download: {
    title: "फ़ाइल डाउनलोड करें",
    description: "अटैच की गई एक फ़ाइल उसके नाम और प्रकार के साथ पाएँ।",
    success: {
      title: "फ़ाइल तैयार है",
      description: "फ़ाइल डाउनलोड के लिए तैयार है।",
    },
    agentNote:
      "फ़ाइल का कंटेंट AI या MCP कॉलर को नहीं भेजा जाता। फ़ाइल डाउनलोड करने या देखने के लिए वेब ऐप में रिकॉर्ड खोलें।",
    widget: {
      download: "डाउनलोड करें",
      noPreview: "इस फ़ाइल टाइप का प्रीव्यू नहीं है। खोलने के लिए इसे डाउनलोड करें।",
      webOnly: "यह फ़ाइल डाउनलोड करने के लिए वेब ऐप खोलें।",
      back: "वापस",
      openPdf: "PDF खोलें",
      details: "फ़ाइल का विवरण",
      previewExcerpt:
        "यहाँ फ़ाइल का शुरुआती हिस्सा दिख रहा है। बाकी पढ़ने के लिए फ़ाइल डाउनलोड करें।",
      previewAlt: "{{filename}} का प्रीव्यू",
    },
  },
  delete: {
    title: "फ़ाइल डिलीट करें",
    description:
      "रिकॉर्ड से फ़ाइल हटाएँ। पोस्ट हो चुके अकाउंटिंग रिकॉर्ड की फ़ाइलें सबूत के तौर पर बनी रहती हैं।",
    success: {
      title: "फ़ाइल डिलीट हो गई",
      description: "फ़ाइल रिकॉर्ड से छिपा दी गई है और ऑडिट ट्रेल में बनी रहती है।",
    },
    widget: {
      confirm: "फ़ाइल डिलीट करें",
      done: "{{filename}} डिलीट हो गई",
      warning:
        "फ़ाइल रिकॉर्ड से हट जाएगी। मालिक और एडमिन इसे डिलीट की गई फ़ाइलों में अब भी देख सकते हैं।",
    },
  },
};
