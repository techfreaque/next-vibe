import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "पेमेंट",
  },
  get: {
    title: "बिलिंग के आँकड़े",
    titleShort: "आँकड़े",
    description:
      "खुले और बकाया इनवॉइस, अनचुकाए बिल, ड्राफ़्ट और भेजे गए एस्टिमेट, डैशबोर्ड के लिए आँकड़ों में।",
    fields: {
      recurringSearch: "आवर्ती इनवॉइस खोजें",
      companyId: {
        label: "कंपनी",
        description: "जिस कंपनी का डैशबोर्ड डेटा दिखाना है",
      },
      range: "अवधि",
      figures: "केवल ये आँकड़े",
    },
    figures: {
      recurringMonthly: {
        label: "आवर्ती: हर महीने की राशि",
        description:
          "चालू इनवॉइस से एक महीने में मिलने वाली रकम। तिमाही और सालाना रकम बराबर बांटी गई है।",
      },
      recurringRunning: "आवर्ती: चालू",
      recurringDueSoon: "आवर्ती: अगले 7 दिनों में देय",
      recurringOverdue: "आवर्ती: बकाया भुगतान",
      openInvoices: {
        label: "खुले इनवॉइस",
      },
      overdueInvoices: {
        label: "ग्राहकों से अतिदेय",
      },
      unpaidBills: {
        label: "अनचुकाए बिल",
      },
      billsToPay: {
        label: "चुकाने वाले बिल",
        description: "मंज़ूर सप्लायर बिल, पहले से चुकाई रकम घटाकर",
      },
      draftInvoices: {
        label: "ड्राफ़्ट इनवॉइस",
        note: "अभी जारी नहीं हुआ",
      },
      sentQuotes: {
        label: "भेजे गए एस्टिमेट",
      },
      recentInvoices: {
        label: "हाल के इनवॉइस",
      },
      recentQuotes: {
        label: "हाल के एस्टिमेट",
      },
      billsReceived: {
        label: "मिले हुए बिल",
      },
      billsSettled: {
        label: "चुकाए गए बिल",
      },
      recentBills: {
        label: "सप्लायर के नए बिल",
      },
      customersOverLimit: {
        label: "सीमा पार कर चुके ग्राहक",
        description: "तय क्रेडिट सीमा से ज़्यादा बकाया",
      },
      lateInstalments: {
        label: "देर से चल रही किस्तें",
        description: "चालू भुगतान योजनाओं की वे किस्तें जिनकी तारीख निकल गई",
      },
      lateFeesApproved: "मंज़ूर विलंब शुल्क",
      lateFeesWaived: "न लगाया गया विलंब शुल्क",
      lateFeeOverdueInvoices: "देर वाले बिल",
      lateFeesToApprove: {
        label: "मंज़ूरी के लिए विलंब शुल्क",
        description: "बकाया बिलों पर गिना गया, फ़ैसला बाकी",
      },
    },
    documents: {
      one: "1 दस्तावेज़",
      many: "{{count}} दस्तावेज़",
    },
    drafts: {
      one: "1 ड्राफ़्ट",
      many: "{{count}} ड्राफ़्ट",
    },
    columns: {
      supplier: "सप्लायर",
      date: "तारीख़",
      customer: "ग्राहक",
      number: "नंबर",
      due: "देय",
      validUntil: "कब तक मान्य",
      status: "स्टेटस",
      total: "कुल",
      open: "खुला",
    },
    noCustomer: "कोई ग्राहक नहीं",
    unnumbered: "ड्राफ़्ट",
    actions: {
      send: "भेजें",
      makeInvoice: "बिल बनाएं",
    },
    links: {
      recurring: "आवर्ती इनवॉइस",
      invoices: "सभी इनवॉइस",
      quotes: "एस्टिमेट",
      bills: "सप्लायर बिल",
    },
    errors: {
      validation: {
        title: "वैलिडेशन एरर",
        description: "रिक्वेस्ट पैरामीटर गलत हैं",
      },
      network: {
        title: "नेटवर्क एरर",
        description: "नेटवर्क कनेक्शन में एरर",
      },
      unauthorized: {
        title: "अनधिकृत",
        description: "ऑथेंटिकेशन ज़रूरी है",
      },
      forbidden: {
        title: "प्रतिबंधित",
        description: "इस कंपनी का सदस्य होना ज़रूरी है",
      },
      notFound: {
        title: "नहीं मिला",
        description: "कंपनी नहीं मिली",
      },
      server: {
        title: "सर्वर एरर",
        description: "आंतरिक सर्वर एरर हुआ",
      },
      unknown: {
        title: "अज्ञात एरर",
        description: "कोई अज्ञात एरर हुआ",
      },
      unsavedChanges: {
        title: "बिना सेव बदलाव",
        description: "कुछ बदलाव सेव नहीं हुए हैं",
      },
      conflict: {
        title: "टकराव",
        description: "टकराव हुआ",
      },
    },
    success: {
      title: "सफल",
      description: "डैशबोर्ड डेटा लोड हुआ",
    },
  },
};
