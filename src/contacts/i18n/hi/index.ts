import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "संपर्क",
  tags: {
    contacts: "संपर्क",
    partner: "पार्टनर",
    customer: "ग्राहक",
    vendor: "वेंडर",
  },
  enums: {
    partnerKind: {
      company: "कंपनी",
      person: "व्यक्ति",
    },
    partnerAddressType: {
      contact: "संपर्क व्यक्ति",
      invoice: "बिलिंग पता",
      delivery: "डिलीवरी पता",
      other: "अन्य पता",
    },
    partnerRoleFilter: {
      all: "सभी संपर्क",
      customer: "ग्राहक",
      vendor: "वेंडर",
      user: "अन्य संपर्क",
    },
    partnerSubscription: {
      active: "सब्सक्राइब्ड",
      canceled: "रद्द",
      none: "कोई सब्सक्रिप्शन नहीं",
    },
    partnerStatusFilter: {
      active: "सक्रिय",
      archived: "आर्काइव",
      all: "सभी",
    },
  },
  fields: {
    ids: { label: "कॉन्टैक्ट" },
    customFilters: { label: "अपने फ़ील्ड के फ़िल्टर" },
    companyId: {
      label: "कंपनी",
      description: "वह कंपनी जिसकी एड्रेस बुक में यह संपर्क है।",
    },
    partnerId: {
      label: "संपर्क",
      description: "कौन सा संपर्क खोलना है।",
    },
    parentId: {
      label: "किस कंपनी का",
      description:
        "किसी व्यक्ति या अतिरिक्त पते के लिए भरें जो किसी कंपनी संपर्क के तहत आता है।",
    },
    kind: {
      label: "प्रकार",
      description: "कंपनी या व्यक्ति।",
    },
    addressType: {
      label: "पते का प्रकार",
      description:
        "कंपनी के तहत व्यक्ति और पतों के लिए: वे कौन हैं, या इनवॉइस और माल कहाँ जाते हैं।",
    },
    name: {
      label: "नाम",
      description: "कंपनी का कानूनी नाम या व्यक्ति का पूरा नाम।",
      placeholder: "शर्मा ट्रेडर्स प्राइवेट लिमिटेड",
    },
    code: {
      label: "रेफ़रेंस",
      description: "आपका ग्राहक या सप्लायर नंबर। हर कंपनी में अलग होना चाहिए।",
      placeholder: "C-1001",
    },
    jobTitle: {
      label: "पद",
      description: "व्यक्ति की भूमिका, जैसे परचेज़ हेड।",
      placeholder: "परचेज़ हेड",
    },
    email: {
      label: "ईमेल",
      description: "इनवॉइस और कोटेशन इसी पते पर जाते हैं।",
      placeholder: "billing@example.com",
    },
    phone: {
      label: "फ़ोन",
      description: "मुख्य फ़ोन नंबर।",
      placeholder: "+91 22 4567 8901",
    },
    website: {
      label: "वेबसाइट",
      description: "कंपनी की वेबसाइट।",
      placeholder: "https://example.com",
    },
    vatNumber: {
      label: "VAT ID",
      description: "देश कोड के साथ EU VAT ID। रिवर्स चार्ज इनवॉइस के लिए ज़रूरी।",
      placeholder: "DE123456789",
    },
    taxId: {
      label: "टैक्स नंबर",
      description: "राष्ट्रीय टैक्स नंबर (जैसे GSTIN या PAN), अगर VAT ID से अलग हो।",
      placeholder: "27AAPFU0939F1ZV",
    },
    registrationNumber: {
      label: "कंपनी रजिस्ट्रेशन नंबर",
      description: "कंपनी रजिस्टर नंबर, जैसे CIN।",
      placeholder: "U74999MH2020PTC123456",
    },
    addressLine1: {
      label: "पता",
      description: "मकान/दुकान नंबर और सड़क।",
      placeholder: "12, एम.जी. रोड",
    },
    addressLine2: {
      label: "पता लाइन 2",
      description: "बिल्डिंग, मंज़िल या c/o।",
      placeholder: "तीसरी मंज़िल",
    },
    city: {
      label: "शहर",
      description: "शहर या कस्बा।",
      placeholder: "मुंबई",
    },
    region: {
      label: "राज्य",
      description: "राज्य, ज़िला या प्रांत।",
      placeholder: "महाराष्ट्र",
    },
    postalCode: {
      label: "पिन कोड",
      description: "पिन कोड या पोस्टल कोड।",
      placeholder: "400001",
    },
    country: {
      label: "देश",
      description: "दो अक्षरों वाला ISO देश कोड।",
      placeholder: "IN",
    },
    language: {
      label: "दस्तावेज़ की भाषा",
      description: "इस संपर्क को भेजे जाने वाले कोटेशन और इनवॉइस की भाषा।",
      placeholder: "hi",
    },
    isCustomer: {
      label: "ग्राहक",
      description: "आप इस संपर्क को माल या सेवा बेचते हैं।",
    },
    isVendor: {
      label: "वेंडर",
      description: "आप इस संपर्क से खरीदते हैं।",
    },
    defaultCurrency: {
      label: "करेंसी",
      description: "इस संपर्क के दस्तावेज़ों की डिफ़ॉल्ट करेंसी।",
      placeholder: "INR",
    },
    customerPaymentTermsDays: {
      label: "ग्राहक पेमेंट टर्म्स (दिन)",
      description:
        "इस ग्राहक के इनवॉइस का भुगतान कितने दिन में देय है। ड्यू डेट खाली छोड़ने पर यही उसे तय करता है।",
      placeholder: "14",
    },
    vendorPaymentTermsDays: {
      label: "वेंडर पेमेंट टर्म्स (दिन)",
      description: "इस वेंडर के बिल चुकाने के लिए आपके पास कितने दिन हैं।",
      placeholder: "30",
    },
    pricelistId: {
      label: "मूल्य सूची",
      description:
        "नए कोटेशन, ऑर्डर और इनवॉइस लाइनों के लिए ग्राहक के दाम। खाली = कंपनी की डिफ़ॉल्ट सूची।",
      placeholder: "कंपनी डिफ़ॉल्ट",
    },
    customerPaymentTermsId: {
      label: "ग्राहक भुगतान शर्तें",
      description:
        "इस ग्राहक के इनवॉइस पर किस्तें और जल्दी भुगतान पर छूट। ये दिनों वाली शर्त की जगह लेती हैं।",
      placeholder: "दिनों वाली शर्त",
    },
    vendorPaymentTermsId: {
      label: "विक्रेता भुगतान शर्तें",
      description:
        "इस विक्रेता के नए बिलों की देय तिथि तय करती हैं। ये दिनों वाली शर्त की जगह लेती हैं।",
      placeholder: "दिनों वाली शर्त",
    },
    iban: {
      label: "IBAN",
      description: "पेमेंट और रिफ़ंड के लिए बैंक खाता। सेव करते समय जाँचा जाता है।",
      placeholder: "DE89 3704 0044 0532 0130 00",
    },
    bic: {
      label: "BIC",
      description: "बैंक पहचान कोड (SWIFT)।",
      placeholder: "COBADEFFXXX",
    },
    tags: {
      label: "टैग",
      description: "संपर्कों को समूह में रखने के लिए अपने लेबल, जैसे होलसेल।",
      placeholder: "होलसेल",
    },
    notes: {
      label: "आंतरिक नोट्स",
      description: "सिर्फ़ आपकी टीम को दिखते हैं।",
      placeholder: "डिलीवरी सिर्फ़ दोपहर 12 बजे से पहले।",
    },
    isActive: {
      label: "सक्रिय",
      description:
        "आर्काइव किए गए संपर्कों का रिकॉर्ड बना रहता है, पर वे चुनने की सूची में नहीं आते।",
    },
    restore: {
      label: "वापस लाएँ",
      description: "आर्काइव करने की बजाय आर्काइव किए गए संपर्क को वापस सक्रिय करें।",
    },
    search: {
      label: "खोजें",
      description: "नाम, रेफ़रेंस, ईमेल या VAT ID।",
      placeholder: "संपर्क खोजें",
    },
    subscription: {
      label: "सब्सक्रिप्शन",
      description: "यूज़र अकाउंट का मौजूदा सब्सक्रिप्शन।",
    },
    role: {
      label: "ग्राहक या वेंडर",
      description: "ग्राहक, वेंडर या दोनों दिखाएँ।",
    },
    status: {
      label: "स्थिति",
      description: "सक्रिय, आर्काइव या सभी संपर्क।",
    },
    topLevelOnly: {
      label: "सिर्फ़ कंपनियाँ और व्यक्ति",
      description: "किसी कंपनी के तहत रखे पते और व्यक्ति छिपाएँ।",
    },
    page: {
      label: "पेज",
      description: "पेज नंबर।",
    },
    pageSize: {
      label: "प्रति पेज",
      description: "एक पेज पर कितने संपर्क।",
    },
  },
  response: {
    custom: "अपने फ़ील्ड",
    customFields: "अपने फ़ील्ड की परिभाषाएँ",
    results: "हर कॉन्टैक्ट का नतीजा",
    updated: "बदले गए",
    failed: "नहीं बदले",
    subscription: "सब्सक्रिप्शन",
    source: "रिकॉर्ड",
    partnerId: "संपर्क रिकॉर्ड",
    userId: "यूज़र अकाउंट",
    id: "संपर्क ID",
    displayName: "संपर्क",
    parentName: "कंपनी",
    partner: "संपर्क",
    children: "व्यक्ति और पते",
    total: "संपर्क",
    quoteCount: "कोटेशन",
    invoiceCount: "इनवॉइस",
    billCount: "वेंडर बिल",
    vendorId: "वेंडर रिकॉर्ड",
    createdAt: "बनाया गया",
    updatedAt: "अपडेट किया गया",
    canEdit: "बदल सकते हैं",
    selectedCompanyId: "कंपनी",
    currentPage: "पेज",
    pageSizeApplied: "प्रति पेज",
    pageCount: "पेज",
    roleCounts: "रोल के हिसाब से संपर्क",
  },
  errors: {
    bulkNotContact: "प्लेटफ़ॉर्म अकाउंट का कोई कॉन्टैक्ट रिकॉर्ड नहीं है: इसे यूज़र्स में बदलें।",
    bulkNoChange: "बदलने के लिए एक फ़ील्ड चुनें।",
    validation: {
      title: "संपर्क की जानकारी जाँचें",
      description: "कुछ फ़ील्ड खाली हैं या उनका फ़ॉर्मेट गलत है।",
    },
    network: {
      title: "कनेक्शन टूट गया",
      description: "रिक्वेस्ट सर्वर तक नहीं पहुँची। दोबारा कोशिश करें।",
    },
    unauthorized: {
      title: "साइन इन करें",
      description: "संपर्कों पर काम करने के लिए साइन इन करें।",
    },
    forbidden: {
      title: "इस कंपनी का एक्सेस नहीं है",
      description:
        "आप इस कंपनी के सदस्य नहीं हैं, या आपकी भूमिका में सिर्फ़ देखने की अनुमति है।",
    },
    notFound: {
      title: "संपर्क नहीं मिला",
      description: "यह मौजूद नहीं है या किसी दूसरी कंपनी का है।",
    },
    server: {
      title: "संपर्क सेव नहीं हो सके",
      description: "सर्वर में गड़बड़ी हुई। थोड़ी देर में दोबारा कोशिश करें।",
    },
    unknown: {
      title: "कुछ गड़बड़ हो गई",
      description: "रिक्वेस्ट किसी अज्ञात कारण से फ़ेल हो गई।",
    },
    unsavedChanges: {
      title: "बदलाव सेव नहीं हुए",
      description: "पहले अपने बदलाव सेव करें या रद्द करें।",
    },
    conflict: {
      title: "यह रेफ़रेंस पहले से इस्तेमाल में है",
      description: "इस कंपनी के किसी दूसरे संपर्क का यही रेफ़रेंस है।",
    },
    invalidVat: "VAT ID {{value}} का फ़ॉर्मेट उसके देश के हिसाब से गलत है।",
    invalidIban: "IBAN {{value}} चेकसम में फ़ेल हुआ। टाइपिंग की गलती जाँचें।",
    invalidEmail: "{{value}} सही ईमेल पता नहीं है।",
    invalidParent: "मुख्य संपर्क उसी कंपनी का कोई कंपनी संपर्क होना चाहिए।",
    duplicateCode: "इस कंपनी में {{code}} पहले से किसी दूसरे संपर्क के पास है।",
    partnerCompany: "यह संपर्क दस्तावेज़ वाली कंपनी का नहीं, किसी दूसरी कंपनी का है।",
    partnerNotCustomer: "यह संपर्क ग्राहक के रूप में चिह्नित नहीं है।",
    invalidTermsReference: "यह मूल्य सूची या भुगतान शर्तें इस कंपनी में नहीं हैं।",
  },
  create: {
    title: "नया संपर्क",
    titleShort: "नया संपर्क",
    description: "अपनी कंपनी की एड्रेस बुक में ग्राहक, वेंडर, व्यक्ति या पता जोड़ें।",
    success: {
      title: "संपर्क सेव हो गया",
      description: "अब आप इसे कोटेशन, इनवॉइस और ऑर्डर में चुन सकते हैं।",
    },
  },
  list: {
    title: "संपर्क",
    titleShort: "संपर्क",
    description:
      "आपकी कंपनी के सारे ग्राहक और वेंडर एक एड्रेस बुक में। नाम, रेफ़रेंस, ईमेल या VAT ID से खोजें।",
    success: {
      title: "संपर्क लोड हो गए",
      description: "एड्रेस बुक अप-टू-डेट है।",
    },
  },
  get: {
    title: "संपर्क",
    titleShort: "संपर्क",
    description: "एक संपर्क, उसके लोग, पते और दस्तावेज़।",
    success: {
      title: "संपर्क लोड हो गया",
      description: "सेव की गई जानकारी दिख रही है।",
    },
  },
  update: {
    title: "संपर्क बदलें",
    titleShort: "संपर्क बदलें",
    description: "नाम, पते, टैक्स ID, बैंक डिटेल और टर्म्स बदलें।",
    success: {
      title: "संपर्क अपडेट हो गया",
      description:
        "नए दस्तावेज़ों में नई जानकारी आएगी। जारी हो चुके दस्तावेज़ पुरानी जानकारी रखेंगे।",
    },
  },
  bulkUpdate: {
    title: "चुने गए कॉन्टैक्ट बदलें",
    titleShort: "कॉन्टैक्ट बदलें",
    description:
      "कई कॉन्टैक्ट में एक साथ एक फ़ील्ड सेट करें: ग्राहक या सप्लायर, करेंसी, भुगतान की शर्तें, प्राइस लिस्ट, देश या भाषा।",
    success: {
      title: "कॉन्टैक्ट अपडेट हो गए",
      description: "हर चुने गए कॉन्टैक्ट के आगे दिखता है कि वह बदला या नहीं।",
    },
  },
  archive: {
    title: "संपर्क आर्काइव करें",
    titleShort: "आर्काइव",
    description:
      "संपर्क को चुनने की सूची से हटाएँ। उसके कोटेशन, इनवॉइस और बिल जैसे हैं वैसे रहेंगे।",
    success: {
      title: "संपर्क आर्काइव हो गया",
      description: "अब यह चुनने की सूची में नहीं दिखेगा। जब चाहें वापस ला सकते हैं।",
    },
    restored: {
      title: "संपर्क वापस आ गया",
      description: "यह फिर से चुनने की सूची में दिखेगा।",
    },
  },
  widget: {
    pickSupplier: "सप्लायर चुनें या जोड़ें",
    pickChange: "बदलें",
    pickNewNamed: "“{{name}}” को नया संपर्क बनाएं",
    pickSearch: "नाम, ईमेल या VAT ID",
    pickCustomer: "ग्राहक चुनें या जोड़ें",
    openBalance: "इनवॉइस की बकाया राशि",
    noOpenBalance: "कोई बकाया नहीं",
    orders: "ऑर्डर",
    relationship: "झलक",
    noRelationship: "अभी कोई बिक्री जुड़ी नहीं है",
    reviewInvoice: "अतिदेय इनवॉइस देखें",
    documentMail: "दस्तावेज़ों के ईमेल",
    noDocumentMail: "इनवॉइस ईमेल दर्ज नहीं हैं",
    writeMail: "ईमेल लिखें",
    mailSent: "भेजा गया",
    mailFailed: "ईमेल नहीं पहुँचा",
    tickets: "सहायता टिकट",
    back: "वापस",
    cancel: "रद्द करें",
    save: "संपर्क सेव करें",
    newContact: "नया संपर्क",
    addPerson: "व्यक्ति या पता जोड़ें",
    edit: "बदलें",
    archive: "आर्काइव करें",
    restore: "वापस लाएँ",
    openContact: "संपर्क खोलें",
    allContacts: "सभी संपर्क",
    loading: "संपर्क लोड हो रहे हैं",
    loadingOne: "संपर्क लोड हो रहा है",
    loadFailed: "संपर्क लोड नहीं हो सका",
    retry: "दोबारा कोशिश करें",
    empty: "अभी कोई संपर्क नहीं",
    emptyHint: "अपना पहला ग्राहक या वेंडर जोड़ें। कोटेशन और इनवॉइस उन्हें यहीं से चुनते हैं।",
    noMatch: "इन फ़िल्टर से कोई संपर्क नहीं मिला",
    clearFilters: "फ़िल्टर हटाएँ",
    select: "खोलें",
    sectionIdentity: "पहचान",
    sectionContact: "संपर्क के तरीके",
    sectionAddress: "पता",
    sectionTax: "टैक्स और रजिस्ट्रेशन",
    sectionTerms: "टर्म्स और बैंक",
    sectionNotes: "नोट्स",
    customerBadge: "ग्राहक",
    vendorBadge: "वेंडर",
    userBadge: "यूज़र",
    archivedBadge: "आर्काइव",
    activeBadge: "सक्रिय",
    colName: "नाम",
    colReach: "ईमेल और फ़ोन",
    colPlace: "शहर",
    colRole: "भूमिका",
    address: "पता",
    terms: "पेमेंट टर्म्स",
    netDays: "{{days}} दिन नेट",
    dueOnReceipt: "मिलते ही देय",
    noChildren: "अभी कोई व्यक्ति या अतिरिक्त पता नहीं।",
    childrenTitle: "व्यक्ति और पते",
    documentsTitle: "दस्तावेज़",
    quotes: "कोटेशन",
    invoices: "इनवॉइस",
    bills: "वेंडर बिल",
    supplierSettings: "खरीद सेटिंग",
    archiveTitle: "{{name}} को आर्काइव करें?",
    archiveMessage:
      "यह चुनने की सूची से हट जाएगा। मौजूदा कोटेशन, इनवॉइस और बिल में यह बना रहेगा।",
    archiveFailed: "संपर्क आर्काइव नहीं हो सका",
    alreadyArchived: "यह संपर्क पहले से आर्काइव है",
    restoreHint: "नए दस्तावेज़ों में इस्तेमाल करने के लिए इसे वापस लाएँ।",
    count: "{{total}} में से {{shown}}",
    pageOf: "पेज {{page}} / {{pages}}",
    previous: "पिछला",
    next: "अगला",
    vatLabel: "VAT",
  },
};
