import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  UBL_XML: "UBL XML ई-इनवॉइस",
  EMAIL_ATTACHMENT: "ईमेल अनुलग्नक",
  PDF_UPLOAD: "PDF अपलोड",
  PHOTO_UPLOAD: "फ़ोटो अपलोड",
  MANUAL_INTAKE: "मैनुअल प्रविष्टि",

  PENDING_REVIEW: "समीक्षा लंबित",
  NEEDS_CLARIFICATION: "स्पष्टीकरण आवश्यक",
  APPROVED_TO_DRAFT: "ड्राफ्ट में स्वीकृत",
  REJECTED: "अस्वीकृत",

  INVOICE: "इनवॉइस",
  CREDIT_NOTE: "क्रेडिट नोट",
  RECEIPT: "रसीद",

  approve_to_draft: "ड्राफ्ट बिल के रूप में स्वीकृत करें",
  reject: "दस्तावेज़ अस्वीकार करें",
  save_corrections: "सुधार सहेजें",

  tags: {
    finance: "वित्त",
    suppliers: "आपूर्तिकर्ता",
    review: "दस्तावेज़ समीक्षा",
    ubl: "UBL ई-इनवॉइस",
  },

  provenance: {
    ubl_xml: "UBL XML",
    vendor_directory_match: "विक्रेता निर्देशिका",
    manual_correction: "मैनुअल सुधार",
    extracted_unverified: "असत्यापित निष्कर्षण",
    missing: "अनुपलब्ध",
  },

  reasons: {
    missing_supplier_name: "आपूर्तिकर्ता का नाम अनुपलब्ध है",
    missing_document_number: "दस्तावेज़ संख्या अनुपलब्ध है",
    missing_issue_date: "जारी करने की तिथि अनुपलब्ध है",
    missing_total_amount: "कुल राशि अनुपलब्ध है",
    missing_currency: "मुद्रा अनुपलब्ध है",
    missing_lines: "पंक्ति आइटम अनुपलब्ध हैं",
    line_sum_mismatch: "पंक्तियों का योग उप-योग से मेल नहीं खाता",
    tax_total_mismatch: "उप-योग + कर कुल राशि से मेल नहीं खाता",
    payable_total_mismatch: "देय कुल राशि मेल नहीं खाती",
    tax_subtotal_mismatch: "कर उप-योग मेल नहीं खाते",
    line_price_mismatch: "मात्रा × इकाई मूल्य मेल नहीं खाता",
    buyer_vat_mismatch: "खरीदार VAT आईडी कंपनी से मेल नहीं खाती",
    unresolved_supplier: "आपूर्तिकर्ता निर्देशिका में नहीं मिला",
    possible_duplicate: "संभावित डुप्लिकेट बिल का पता चला",
    low_extraction_confidence: "कम निष्कर्षण विश्वसनीयता",
    invalid_date: "अमान्य दस्तावेज़ तिथि",
    invalid_amount: "अमान्य मौद्रिक राशि",
  },

  fields: {
    companyId: "कंपनी",
    status: "स्थिति",
    sourceChannel: "स्रोत चैनल",
    documentType: "दस्तावेज़ प्रकार",
    sourceFilename: "फ़ाइल नाम",
    sourceMimeType: "MIME प्रकार",
    ublXml: "UBL 2.1 XML पेलोड",
    ublXmlPlaceholder:
      "UBL 2.1 Invoice या CreditNote XML पेस्ट करें या .xml फ़ाइल अपलोड करें...",
    supplierName: "आपूर्तिकर्ता का नाम",
    supplierVatNumber: "आपूर्तिकर्ता VAT संख्या",
    supplierRegistrationNumber: "आपूर्तिकर्ता पंजीकरण आईडी",
    supplierIban: "आपूर्तिकर्ता IBAN",
    matchedVendorId: "मेल खाता विक्रेता",
    documentNumber: "दस्तावेज़ संख्या",
    issueDate: "जारी तिथि",
    dueDate: "देय तिथि",
    currency: "मुद्रा",
    subtotal: "उप-योग (नेट)",
    taxAmount: "कर राशि",
    totalAmount: "कुल राशि (सकल)",
    extractedLines: "पंक्ति आइटम (JSON)",
    rawConfidenceHints: "निष्कर्षण विश्वसनीयता संकेत (JSON)",
    forceDuplicate: "डुप्लिकेट प्रविष्टि की अनुमति दें",
    reviewId: "समीक्षा आइटम",
    action: "समीक्षा कार्रवाई",
    expectedRevision: "अपेक्षित संशोधन",
    correctionReason: "सुधार का कारण",
    resolutionNote: "निपटान टिप्पणी",
    search: "खोजें",
    limit: "सीमा",
  },

  list: {
    title: "आपूर्तिकर्ता दस्तावेज़ समीक्षा इनबॉक्स",
    titleShort: "समीक्षा इनबॉक्स",
    description:
      "अनिश्चित आपूर्तिकर्ता दस्तावेज़ों की समीक्षा करें, फ़ील्ड-स्तरीय विश्वसनीयता और डुप्लिकेट जांचें, और स्वीकृत आइटम को ड्राफ्ट AP बिल में बदलें।",
    intakeAction: "दस्तावेज़ दर्ज करें",
    reviewAction: "समीक्षा और निपटान",
    openBill: "ड्राफ्ट बिल खोलें",
    refresh: "ताज़ा करें",
    selectCompany: "समीक्षा इनबॉक्स देखने के लिए एक कंपनी चुनें।",
    emptyTitle: "समीक्षा में कोई दस्तावेज़ नहीं",
    emptyDescription:
      "समीक्षा शुरू करने के लिए UBL ई-इनवॉइस या अनिश्चित दस्तावेज़ सबमिट करें।",
    loading: "समीक्षा इनबॉक्स लोड हो रहा है...",
    confidenceLabel: "विश्वसनीयता: {{percent}}%",
    duplicateAlert: "{{count}} मौजूदा बिल का संभावित डुप्लिकेट",
    revisionLabel: "संशोधन {{revision}}",
    sha256Label: "SHA-256: {{digest}}",
    stats: {
      pending: "लंबित",
      clarification: "स्पष्टीकरण",
      approved: "स्वीकृत",
      rejected: "अस्वीकृत",
    },
    success: {
      title: "समीक्षा इनबॉक्स लोड हो गया",
      description: "समीक्षा आइटम सफलतापूर्वक लोड हो गए।",
    },
  },

  intake: {
    title: "आपूर्तिकर्ता दस्तावेज़ दर्ज करें",
    titleShort: "दस्तावेज़ दर्ज करें",
    description:
      "इनबाउंड UBL 2.1 XML ई-इनवॉइस या अनिश्चित दस्तावेज़ को समीक्षा इनबॉक्स में भेजें।",
    uploadXml: "UBL .xml फ़ाइल अपलोड करें",
    uploadReady: "{{filename}} लोड हुआ ({{bytes}} बाइट्स)",
    submit: "समीक्षा के लिए कतारबद्ध करें",
    submitting: "दस्तावेज़ का विश्लेषण हो रहा है...",
    back: "इनबॉक्स पर वापस जाएं",
    openReview: "समीक्षा आइटम खोलें",
    reusedNotice:
      "समान दस्तावेज़ (SHA-256 मेल) पहले से कतार में है — मौजूदा आइटम लौटाया जा रहा है।",
    success: {
      title: "दस्तावेज़ समीक्षा के लिए कतारबद्ध",
      description: "दस्तावेज़ पार्स, स्कोर किया गया और समीक्षा इनबॉक्स में जोड़ा गया।",
    },
  },

  resolve: {
    title: "आपूर्तिकर्ता दस्तावेज़ की समीक्षा और निपटान",
    titleShort: "निपटान करें",
    description:
      "सुधार सहेजने, अस्वीकार करने या ड्राफ्ट बिल में स्वीकृत करने से पहले फ़ील्ड विश्वसनीयता, स्रोत और मूल XML जांचें।",
    back: "इनबॉक्स पर वापस जाएं",
    fieldConfidenceSection: "फ़ील्ड-स्तरीय विश्वसनीयता और स्रोत",
    uncertaintySection: "अनिश्चितता चेतावनियाँ",
    duplicateSection: "संभावित डुप्लिकेट",
    originalPayloadSection: "मूल दस्तावेज़ पेलोड",
    linesSection: "निष्कर्षित पंक्ति आइटम",
    correctionsSection: "सुधार ऑडिट ट्रेल",
    editFieldsSection: "फ़ील्ड सत्यापित या संशोधित करें",
    approveButton: "ड्राफ्ट बिल में स्वीकृत करें",
    saveCorrectionsButton: "सुधार सहेजें",
    rejectButton: "दस्तावेज़ अस्वीकार करें",
    openCreatedBill: "ड्राफ्ट बिल खोलें",
    noLines: "कोई पंक्ति आइटम नहीं निकाला गया।",
    noCorrections: "अभी तक कोई सुधार दर्ज नहीं किया गया है।",
    alreadyResolved: "यह समीक्षा आइटम पहले से हल हो चुका है ({{status}})।",
    draftCreatedBanner:
      "ड्राफ्ट AP बिल बनाया गया (कभी भी स्वतः GL में पोस्ट नहीं होता)।",
    rejectedBanner: "दस्तावेज़ अस्वीकृत। कोई बिल या लेजर प्रविष्टि नहीं बनाई गई।",
    correctionsSavedBanner: "सुधार सहेजे गए (संशोधन {{revision}})।",
    success: {
      title: "समीक्षा अपडेट हो गई",
      description: "समीक्षा निर्णय दर्ज कर लिया गया है।",
    },
  },

  errors: {
    validation: {
      title: "सत्यापन विफल",
      description: "सबमिट किए गए फ़ील्ड जांचें और पुनः प्रयास करें।",
    },
    network: {
      title: "नेटवर्क त्रुटि",
      description: "सर्वर से संपर्क नहीं हो सका।",
    },
    unauthorized: {
      title: "प्रमाणीकरण आवश्यक",
      description: "जारी रखने के लिए कृपया साइन इन करें।",
    },
    forbidden: {
      title: "पहुंच अस्वीकृत",
      description: "आपको इस कंपनी के समीक्षा इनबॉक्स तक पहुंचने की अनुमति नहीं है।",
    },
    notFound: {
      title: "नहीं मिला",
      description: "अनुरोधित समीक्षा आइटम नहीं मिला।",
    },
    server: {
      title: "सर्वर त्रुटि",
      description: "समीक्षा संसाधित करते समय एक अप्रत्याशित त्रुटि हुई।",
    },
    unknown: {
      title: "अप्रत्याशित त्रुटि",
      description: "कुछ गलत हो गया।",
    },
    unsavedChanges: {
      title: "असहेजे गए परिवर्तन",
      description: "आपके पास असहेजे गए समीक्षा परिवर्तन हैं।",
    },
    conflict: {
      title: "टकराव",
      description: "समीक्षा आइटम एक साथ बदला गया या पहले ही हल हो चुका है।",
    },
    invalidXml: "अमान्य या असुरक्षित UBL XML पेलोड: {{detail}}",
    missingPayload: "या तो UBL XML पेलोड या संरचित दस्तावेज़ फ़ील्ड प्रदान करें।",
    missingResolutionNote: "दस्तावेज़ अस्वीकार करते समय कारण आवश्यक है।",
    missingApprovalFields:
      "ड्राफ्ट बिल के लिए आपूर्तिकर्ता नाम, जारी तिथि, मुद्रा और वैध पंक्ति या सकारात्मक योग आवश्यक है।",
    invalidCurrency: "असमर्थित मुद्रा कोड: {{currency}}",
    revisionMismatch:
      "समीक्षा आइटम अपडेट हो गया है (अपेक्षित {{expected}}, वर्तमान {{current}})। पुनः लोड करें।",
    alreadyResolved:
      "यह समीक्षा आइटम पहले से अंतिम रूप दे दिया गया है और बदला नहीं जा सकता।",
  },
};
