import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    scheme: {
      core: "CORE (ग्राहक और कारोबार दोनों)",
      b2b: "B2B (सिर्फ़ कारोबार)",
    },
    mandateStatus: {
      active: "एक्टिव",
      revoked: "रद्द",
      expired: "लैप्स",
    },
    sequence: {
      first: "पहला कलेक्शन",
      recurring: "आवर्ती",
    },
    itemStatus: {
      submitted: "बैंक को भेजा गया",
      returned: "लौटाया गया",
    },
    mandateAction: {
      save: "मैंडेट सेव करें",
      revoke: "मैंडेट रद्द करें",
    },
    skip: {
      noMandate: "कोई एक्टिव मैंडेट नहीं",
      mandateExpired: "मैंडेट लैप्स: 36 महीने से इस्तेमाल नहीं हुआ",
      notEur: "यूरो में नहीं",
      preNotification: "इनवॉइस बहुत नया है: ग्राहक को समय पर बताना ज़रूरी है",
      alreadySubmitted: "पहले से किसी कलेक्शन में है",
      nothingOpen: "कुछ बकाया नहीं",
    },
  },
  tags: {
    directDebit: "डायरेक्ट डेबिट",
    sepa: "SEPA",
  },
  overview: {
    title: "डायरेक्ट डेबिट",
    titleShort: "डायरेक्ट डेबिट",
    description:
      "जिन ग्राहकों ने SEPA मैंडेट साइन किया है, उनके बकाया इनवॉइस की रकम सीधे उनके खाते से लें। कलेक्शन फ़ाइल यहाँ बनाएँ और अपने बैंक में अपलोड करें। बैंक स्टेटमेंट की लाइन मैच होते ही पैसा बुक हो जाता है।",
    success: "डायरेक्ट डेबिट लोड हो गया",
    show: "देखें",
    createCollection: "कलेक्शन फ़ाइल बनाएँ",
    addMandate: "मैंडेट जोड़ें",
    settings: "क्रेडिटर ID",
    notAvailableTitle: "डायरेक्ट डेबिट उपलब्ध नहीं",
    setupTitle: "सेटअप अधूरा है",
    setupMessage:
      "कलेक्शन फ़ाइल बनाने से पहले अपना SEPA क्रेडिटर ID और बैंक खाता (पेमेंट सेटिंग्स में IBAN) डालें।",
    rules:
      "ग्राहक को {{notice}} दिन पहले बताएँ, बैंक को फ़ाइल {{lead}} कामकाजी दिन पहले भेजें, {{months}} महीने इस्तेमाल न होने पर मैंडेट लैप्स हो जाता है।",
    change: "बदलें",
    revoke: "रद्द करें",
    markReturned: "लौटाया गया मार्क करें",
    nextTitle: "{{date}} को वसूली के लिए {{count}} इनवॉइस, {{total}}",
    noMandates: "अभी कोई मैंडेट नहीं",
    openFile: "फ़ाइल खोलें",
    enterCreditorId: "लेनदार ID दर्ज करें",
    enterIban: "अपना बैंक खाता जोड़ें",
  },
  mandate: {
    title: "SEPA मैंडेट",
    titleShort: "मैंडेट",
    description:
      "ग्राहक की साइन की हुई अनुमति, जिससे उसके खाते से पैसा लिया जा सके। साइन किया फ़ॉर्म संभालकर रखें: बैंक इसे माँग सकता है।",
    success: "मैंडेट सेव हो गया",
    submit: "मैंडेट सेव करें",
    revokeTitle: "मैंडेट रद्द करें",
    revokeDescription:
      "इस मैंडेट पर अब कोई कलेक्शन नहीं होगा। बकाया इनवॉइस बकाया ही रहेंगे।",
    revokeSubmit: "रद्द करें",
    errors: {
      notFound: "यह मैंडेट मौजूद नहीं है।",
      pickMandate: "रद्द करने के लिए मैंडेट चुनें।",
      notActive: "यह मैंडेट अब एक्टिव नहीं है।",
      pickCustomer: "वह ग्राहक चुनें जिसने मैंडेट साइन किया।",
      customerNotFound: "यह ग्राहक इस कंपनी में मौजूद नहीं है।",
      badIban: "IBAN नहीं है या गलत है। इसे यहाँ या ग्राहक के कॉन्टैक्ट में डालें।",
      badBic: "BIC सही नहीं है। पता न हो तो खाली छोड़ दें।",
      signedInFuture: "साइन करने की तारीख आगे की नहीं हो सकती।",
      referenceTaken:
        "मैंडेट रेफ़रेंस {{reference}} पहले से इस्तेमाल में है। हर मैंडेट का अपना रेफ़रेंस होना चाहिए।",
      alreadyActive:
        "इस ग्राहक का इस स्कीम में पहले से एक एक्टिव मैंडेट है। उसे बदलें या रद्द करें।",
    },
    more: "संदर्भ, खाताधारक और नोट",
  },
  settings: {
    title: "SEPA क्रेडिटर ID",
    titleShort: "क्रेडिटर ID",
    description:
      "राष्ट्रीय बैंक या टैक्स ऑफ़िस से मिला आपका क्रेडिटर आइडेंटिफ़ायर। यह हर कलेक्शन फ़ाइल में जाता है।",
    success: "सेव हो गया",
    submit: "सेव करें",
    ibanFrom: "कलेक्शन का पैसा पेमेंट सेटिंग्स वाले {{iban}} में आता है।",
    noIban:
      "कंपनी का कोई IBAN अभी नहीं है। इसे पेमेंट सेटिंग्स में जोड़ें, फिर कलेक्शन फ़ाइलें बनाएँ।",
    errors: {
      badCreditorId:
        "यह क्रेडिटर ID सही नहीं है। यह देश कोड और दो चेक अंकों से शुरू होता है, जैसे DE98ZZZ09999999999.",
    },
  },
  collection: {
    title: "कलेक्शन फ़ाइल",
    titleShort: "कलेक्शन",
    description:
      "एक्टिव मैंडेट वाले ग्राहकों के वे सभी बकाया इनवॉइस लेता है जो कलेक्शन की तारीख तक ड्यू हैं। पहले प्रीव्यू देखें, फिर प्रीव्यू बंद करके फ़ाइल बनाएँ।",
    success: "हो गया",
    submit: "हिसाब लगाएँ",
    download: "{{fileName}} डाउनलोड करें",
    copy: "XML कॉपी करें",
    copied: "कॉपी हो गया",
    copyFailed: "कॉपी नहीं हो सका",
    created: "कलेक्शन {{number}} बन गया",
    previewTitle: "प्रीव्यू: अभी कोई फ़ाइल नहीं बनी",
    summary: "{{count}} इनवॉइस, {{total}}",
    errors: {
      tooEarly: "बैंक को फ़ाइल पहले चाहिए। कलेक्शन की सबसे जल्दी तारीख {{date}} है।",
      noCreditorId: "पहले अपना SEPA क्रेडिटर ID डालें।",
      noCompanyIban: "पेमेंट सेटिंग्स में कंपनी का IBAN या BIC नहीं है या गलत है।",
      nothingToCollect: "{{date}} को लेने के लिए कुछ नहीं है।",
      notFound: "यह वसूली फ़ाइल कंपनी में मौजूद नहीं है।",
    },
    create: "वसूली फ़ाइल बनाएँ",
    uploadHint:
      "{{count}} इनवॉइस, {{total}}। फ़ाइल डाउनलोड करें और अपनी ऑनलाइन बैंकिंग में अपलोड करें।",
    nothing: "इस दिन कोई इनवॉइस वसूला नहीं जा सकता",
    nothingHint:
      "ग्राहक का मैंडेट सक्रिय होना चाहिए और इनवॉइस वसूली की तारीख तक देय होना चाहिए।",
    leftOut: "छोड़े गए: {{count}}",
    intro:
      "दिन और इनवॉइस चुनें। फ़ाइल आपके बैंक को जाती है, जो आपके ग्राहकों के खातों से पैसा वसूलता है।",
  },
  returned: {
    title: "लौटा हुआ डायरेक्ट डेबिट",
    titleShort: "रिटर्न",
    description:
      "बैंक ने एक कलेक्शन लौटा दिया है। बैंक स्टेटमेंट से रीज़न कोड डालें: इनवॉइस फिर से बकाया हो जाता है, और खाता बंद होने या मैंडेट न होने पर मैंडेट खत्म हो जाता है।",
    success: "रिटर्न दर्ज हो गया",
    submit: "रिटर्न दर्ज करें",
    done: "{{invoice}} का रिटर्न दर्ज हो गया",
    mandateRevoked: "मैंडेट रद्द कर दिया गया: ग्राहक से नई बैंक डिटेल्स माँगें।",
    invoiceOpenAgain: "यह इनवॉइस अगले कलेक्शन में जा सकता है।",
    revokeReason: "बैंक ने लौटाया ({{code}})",
    errors: {
      notFound: "यह कलेक्शन लाइन मौजूद नहीं है।",
      alreadyReturned: "यह कलेक्शन पहले से लौटाया गया मार्क है।",
    },
  },
  fields: {
    companyId: "कंपनी",
    collectionDate: "कलेक्शन की तारीख",
    collectionDateHint:
      "जिस दिन पैसा लिया जाएगा (YYYY-MM-DD)। खाली का मतलब सबसे जल्दी संभव दिन।",
    datePlaceholder: "2026-12-31",
    profile: "नियम",
    rules: "नियम",
    creditorId: "क्रेडिटर ID",
    creditorIdHint: "देश कोड, चेक अंक, बिज़नेस कोड और राष्ट्रीय ID।",
    creditorIdPlaceholder: "DE98ZZZ09999999999",
    creditorIban: "पैसा यहाँ आता है",
    mandates: "मैंडेट",
    candidates: "इस तारीख के इनवॉइस",
    collections: "कलेक्शन फ़ाइलें",
    items: "कलेक्ट किए गए इनवॉइस",
    action: "कार्रवाई",
    mandateId: "मैंडेट",
    mandateIdHint: "खाली छोड़ने पर नया मैंडेट बनता है।",
    partnerId: "ग्राहक",
    partnerIdHint: "वह कॉन्टैक्ट जिसने मैंडेट साइन किया।",
    scheme: "स्कीम",
    schemeHint: "CORE सबके लिए है। B2B सिर्फ़ कारोबारों के लिए, रिफ़ंड का अधिकार नहीं।",
    reference: "मैंडेट रेफ़रेंस",
    referenceHint: "साइन किए फ़ॉर्म पर छपा होता है। खाली छोड़ने पर नया बनता है।",
    signedOn: "साइन की तारीख",
    signedOnHint: "साइन किए फ़ॉर्म की तारीख (YYYY-MM-DD)। खाली का मतलब आज।",
    iban: "IBAN",
    ibanHint: "खाली छोड़ने पर ग्राहक के कॉन्टैक्ट से IBAN लिया जाता है।",
    bic: "BIC",
    debtorName: "खाताधारक",
    debtorNameHint: "खाली छोड़ने पर ग्राहक का नाम लिया जाता है।",
    revokeReason: "कारण",
    note: "नोट",
    mandate: "मैंडेट",
    excludeInvoices: "छोड़ें",
    excludeInvoicesHint: "जिन इनवॉइस नंबरों को छोड़ना है, कॉमा लगाकर लिखें।",
    preview: "सिर्फ़ प्रीव्यू",
    previewHint: "फ़ाइल बनाए बिना इनवॉइस दिखाता है।",
    collectionNumber: "कलेक्शन",
    total: "कुल",
    itemCount: "इनवॉइस",
    included: "फ़ाइल में",
    skipped: "छोड़े गए",
    fileName: "फ़ाइल",
    sha256: "SHA-256",
    content: "XML",
    itemId: "कलेक्शन लाइन",
    itemIdHint: "वह कलेक्ट किया इनवॉइस जो बैंक ने लौटाया।",
    reasonCode: "रीज़न कोड",
    reasonCodeHint: "बैंक स्टेटमेंट के चार अक्षर, जैसे AM04 (पैसे नहीं) या MD01 (मैंडेट नहीं)।",
    reasonCodePlaceholder: "AM04",
    status: "स्टेटस",
    invoiceNumber: "इनवॉइस",
    invoiceDate: "इनवॉइस की तारीख",
    dueDate: "ड्यू",
    amount: "रकम",
    mandateRevoked: "मैंडेट रद्द",
    lastCollection: "आखिरी कलेक्शन",
    sequence: "कलेक्शन का प्रकार",
    existingCollectionId: "पिछली वसूली",
    existingCollectionIdHint:
      "नई फ़ाइल बनाने के बजाय इस वसूली की सहेजी गई फ़ाइल लौटाता है।",
  },
  errors: {
    validation: {
      title: "अपनी जानकारी जाँचें",
      description: "कुछ फ़ील्ड खाली हैं या गलत हैं।",
    },
    network: {
      title: "नेटवर्क की गड़बड़ी",
      description: "सर्वर तक नहीं पहुँच सके। फिर से कोशिश करें।",
    },
    unauthorized: {
      title: "साइन इन ज़रूरी है",
      description: "आगे बढ़ने के लिए साइन इन करें।",
    },
    forbidden: {
      title: "एक्सेस नहीं है",
      description:
        "डायरेक्ट डेबिट के लिए इस कंपनी में अकाउंटेंट, एडमिन या ओनर के अधिकार चाहिए।",
    },
    notFound: {
      title: "नहीं मिला",
      description: "यह कंपनी मौजूद नहीं है।",
    },
    server: {
      title: "कुछ गड़बड़ हो गई",
      description: "कुछ भी सेव नहीं हुआ। फिर से कोशिश करें।",
    },
    unknown: {
      title: "अनपेक्षित गड़बड़ी",
      description: "कुछ अनपेक्षित हुआ। फिर से कोशिश करें।",
    },
    unsavedChanges: {
      title: "बिना सेव किए बदलाव",
      description: "आपके कुछ बदलाव अभी सेव नहीं हुए हैं।",
    },
    conflict: {
      title: "अभी संभव नहीं",
      description: "रिकॉर्ड बदल गया है। पेज रीलोड करके फिर से कोशिश करें।",
    },
    notAvailable:
      "{{country}} की कंपनियों के लिए SEPA डायरेक्ट डेबिट उपलब्ध नहीं है। इसके लिए SEPA देश की कंपनी और यूरो में इनवॉइस चाहिए।",
  },
};
