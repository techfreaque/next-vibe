import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "पेमेंट",
    settings: "सेटिंग्स",
  },
  settings: {
    stripeAccountLabelHint: "आपके लिए एक नोट। ग्राहकों को यह नहीं दिखता।",
    invalidBic: "BIC {{value}} सही नहीं है। इसमें 8 या 11 अक्षर होते हैं।",
    invalidIban: "IBAN {{value}} सही नहीं है। इसे अपने बैंक स्टेटमेंट से मिलाएँ।",
    noBankHint: "ग्राहक नहीं देख पाते कि पैसा कहाँ भेजना है। खाताधारक और IBAN जोड़ें।",
    noBankTitle: "आपके इनवॉइस पर कोई बैंक खाता नहीं दिखता",
    title: "पेमेंट सेटिंग्स",
    titleShort: "सेटिंग्स",
    description: "ग्राहक पैसे कहाँ भेजें और क्या वे ऑनलाइन भुगतान कर सकते हैं।",
    saveTitle: "पेमेंट सेटिंग्स बदलें",
    saveSuccess: "सेव हुआ",
    loadSuccess: "पेमेंट सेटिंग्स लोड हुईं",
    bankSection: "बैंक ट्रांसफ़र",
    bankAccountHolder: "खाताधारक",
    bankIban: "IBAN",
    bankBic: "BIC / SWIFT",
    stripeSection: "ऑनलाइन भुगतान",
    stripeEnabled: "हर इनवॉइस पर पेमेंट लिंक डालें",
    stripeAccountLabel: "पेमेंट खाते का नाम",
    stripeClearingAccountId: "ऑनलाइन भुगतान का लेजर खाता",
    autoBookStripePayments: "ऑनलाइन भुगतान अपने आप बुक करें",
    onlinePaymentProvider: "पेमेंट प्रोवाइडर",
    onlinePaymentsPaused:
      "कोई पेमेंट प्रोवाइडर जुड़ा नहीं है, इसलिए इनवॉइस पर लिंक नहीं है। ग्राहक बैंक ट्रांसफ़र से भुगतान करते हैं।",
    recurringSection: "आवर्ती इनवॉइस",
    recurringInvoicesEnabled: "आवर्ती इनवॉइस अपनी तारीख पर अपने आप बनाएँ",
    saveAction: "सेव करें",
    editAction: "बदलें",
    notConfigured: "नहीं भरा",
    enabledLabel: "चालू",
    disabledLabel: "बंद",
    back: "वापस",
    openRecurring: "सभी देखें",
    pickCompany: "पेमेंट सेटिंग्स देखने के लिए कंपनी चुनें",
    retry: "फिर से कोशिश करें",
    noBankAction: "बैंक खाता जोड़ें",
  },
  fields: {
    companyId: "कंपनी",
  },
  errors: {
    validation: {
      title: "अपना इनपुट जाँचें",
      description: "तारीखें, राशियाँ और ज़रूरी फ़ील्ड जाँचें।",
    },
    network: {
      title: "नेटवर्क एरर",
      description: "अपना कनेक्शन जाँचें और दोबारा कोशिश करें।",
    },
    unauthorized: {
      title: "साइन इन ज़रूरी है",
      description: "आवर्ती इनवॉइस और पेमेंट सेटिंग्स संभालने के लिए साइन इन करें।",
    },
    forbidden: {
      title: "एक्सेस अस्वीकृत",
      description: "कंपनी में आपकी भूमिका यह काम करने नहीं देती।",
    },
    notFound: {
      title: "रिकॉर्ड नहीं मिला",
      description: "माँगी गई कंपनी, इनवॉइस या शेड्यूल मौजूद नहीं है।",
    },
    server: {
      title: "कार्रवाई फ़ेल हुई",
      description: "दोबारा कोशिश करें।",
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
      title: "कार्रवाई रोकी गई",
      description: "इनवॉइस या कंपनी सेटिंग्स की स्थिति जाँचें।",
    },
  },
};
