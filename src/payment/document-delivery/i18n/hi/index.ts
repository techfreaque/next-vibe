import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "payment",
    pdf: "pdf",
    email: "email",
  },
  pdf: {
    invoiceTitle: "इनवॉइस PDF",
    invoiceDescription:
      "कानूनी फ़ील्ड, पेमेंट QR कोड और एम्बेडेड ZUGFeRD XML वाला ब्रांडेड PDF/A-3 इनवॉइस डाउनलोड करें।",
    estimateTitle: "कोटेशन PDF",
    estimateDescription: "ब्रांडेड PDF कोटेशन डाउनलोड करें।",
    success: "PDF बन गई",
    downloadAction: "PDF डाउनलोड करें",
    zugferdBadge: "ZUGFeRD / Factur-X EN 16931 एम्बेडेड",
    qrBadgeEpc: "EPC / GiroCode SEPA QR शामिल",
    qrBadgePayBySquare: "PAY by square QR शामिल",
    filename: "फ़ाइल का नाम",
    documentNumber: "दस्तावेज़ नंबर",
    paymentUrl: "ऑनलाइन पेमेंट लिंक",
    qrSection: "पेमेंट QR कोड",
    back: "वापस",
  },
  deliver: {
    notSent: "ईमेल नहीं भेजा गया",
    retryAction: "फिर से भेजें",
    checkOriginal:
      "हम पुष्टि नहीं कर सकते कि मेल सर्वर ने यह ईमेल स्वीकार किया। दूसरी प्रति भेजने से पहले पहली कोशिश की जाँच करें।",
    retryUnavailable: "यह ईमेल अभी दोबारा नहीं भेजा जा सकता।",
    logTitle: "ईमेल डिलीवरी लॉग",
    logDescription: "भेजे गए इनवॉइस ईमेल देखें और प्लेटफ़ॉर्म मेलर से PDF अटैचमेंट दोबारा भेजें।",
    logSuccess: "डिलीवरी लॉग लोड हुआ",
    sendTitle: "बिल ईमेल से भेजें",
    sendDescription: "ग्राहक को बिल PDF अटैचमेंट के रूप में मिलेगा।",
    sendSuccess: "PDF अटैचमेंट के साथ ईमेल भेजा गया",
    recipientEmail: "प्राप्तकर्ता का ईमेल",
    recipientName: "प्राप्तकर्ता का नाम",
    customMessage: "निजी मैसेज (वैकल्पिक)",
    isResend: "दोबारा भेजें",
    sendAction: "PDF के साथ ईमेल भेजें",
    resendAction: "PDF दोबारा भेजें",
    emptyLog: "अभी तक कोई ईमेल नहीं भेजा गया",
    emptyLogHint: "डिलीवरी यहाँ दर्ज करने के लिए ऊपर की PDF भेजें।",
    sentAt: "भेजा गया",
    sender: "प्रेषक",
    status: "स्टेटस",
    attachment: "अटैचमेंट",
    statusSent: "भेजा गया",
    statusFailed: "फ़ेल",
    resendBadge: "दोबारा भेजा गया",
    subjectInvoice: "{{company}} की ओर से इनवॉइस {{number}}",
    subjectCreditNote: "{{company}} की ओर से क्रेडिट नोट {{number}}",
    subjectEstimate: "{{company}} की ओर से कोटेशन {{number}}",
    bodyIntro: "{{document}} PDF के रूप में संलग्न है।",
    bodyPayOnline: "ऑनलाइन भुगतान करें:",
    bodyViewLink: "दस्तावेज़ देखें:",
    theaBlocked: "ERP ईमेल प्लेटफ़ॉर्म के hi@ मेलर से ही जाने चाहिए, thea@ से कभी नहीं।",
    mailerUnavailable: "प्लेटफ़ॉर्म मेलर कॉन्फ़िगर नहीं है। डिफ़ॉल्ट SMTP अकाउंट जाँचें।",
    providerIssued:
      "इस भुगतान का इनवॉइस Stripe पहले ही जारी कर चुका है ({{number}})। यह रिकॉर्ड सिर्फ़ हिसाब-किताब के लिए है और भेजा नहीं जाता।",
    recipientNotCustomer:
      "{{email}} इस ग्राहक का संपर्क नहीं है। दस्तावेज़ सिर्फ़ उन्हीं ईमेल पतों पर जाते हैं जो ग्राहक के साथ सेव हैं।",
    dailyLimitReached:
      "आज की सीमा पूरी हो गई: आपकी कंपनी आज {{limit}} दस्तावेज़ ईमेल भेज चुकी है। UTC आधी रात के बाद फिर से भेज सकेंगे।",
  },
  fields: {
    invoiceId: "इनवॉइस",
    estimateId: "कोटेशन",
    documentType: "दस्तावेज़ का प्रकार",
    pdfBase64: "PDF डेटा",
    contentType: "कंटेंट टाइप",
    hasZugferd: "ZUGFeRD एम्बेडेड",
    qrKind: "QR फ़ॉर्मेट",
    qrSvg: "QR प्रिव्यू",
    deliveries: "डिलीवरी",
    deliveryId: "डिलीवरी",
    messageId: "मैसेज ID",
  },
  errors: {
    validation: {
      title: "अपना इनपुट जाँचें",
      description: "सही दस्तावेज़ और प्राप्तकर्ता का ईमेल पता दें।",
    },
    network: {
      title: "नेटवर्क एरर",
      description: "अपना कनेक्शन जाँचें और दोबारा कोशिश करें।",
    },
    unauthorized: {
      title: "साइन इन ज़रूरी है",
      description: "दस्तावेज़ PDF और ईमेल डिलीवरी के लिए साइन इन करें।",
    },
    forbidden: {
      title: "एक्सेस अस्वीकृत",
      description: "कंपनी में आपकी भूमिका यह काम करने नहीं देती।",
    },
    notFound: {
      title: "दस्तावेज़ नहीं मिला",
      description: "माँगा गया इनवॉइस, क्रेडिट नोट या कोटेशन मौजूद नहीं है।",
    },
    server: {
      title: "दस्तावेज़ डिलीवरी फ़ेल हुई",
      description: "PDF बन नहीं सकी या ईमेल नहीं भेजा जा सका। दोबारा कोशिश करें।",
    },
    unknown: {
      title: "अनपेक्षित एरर",
      description: "दोबारा कोशिश करें।",
    },
    unsavedChanges: {
      title: "बिना सेव किए बदलाव",
      description: "आपके बदलाव अभी इसी फ़ॉर्म में हैं।",
    },
    conflict: {
      title: "दस्तावेज़ तैयार नहीं",
      description: "ईमेल से भेजने से पहले दस्तावेज़ जारी करें।",
    },
  },
};
