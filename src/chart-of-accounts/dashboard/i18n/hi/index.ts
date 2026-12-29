import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "अकाउंटिंग",
  },
  title: "अकाउंटिंग डैशबोर्ड",
  get: {
    title: "अकाउंटिंग डैशबोर्ड",
    titleShort: "डैशबोर्ड",
    description: "बकाया बैलेंस, कैश, मुनाफ़ा और मौजूदा अकाउंटिंग अवधि देखें।",
    companyId: {
      label: "कंपनी",
      description: "जिस कंपनी का डैशबोर्ड लोड करना है",
    },
    period: "अवधि",
    selectCompany: {
      title: "अकाउंटिंग रिकॉर्ड लोड करने के लिए कंपनी चुनें।",
      message: "बैलेंस, खुली अवधि और अकाउंटिंग शॉर्टकट देखने के लिए ऊपर कंपनी चुनें।",
      action: "कंपनियाँ प्रबंधित करें",
    },
    setup: {
      title: "अपना लेखा-जोखा तैयार करें",
      message: "लेन-देन दर्ज करने से पहले अपने कारोबार के खाते और कर की सेटिंग तैयार करें।",
      askAdmin: "खाते तैयार करने के लिए कंपनी के एडमिन से कहें।",
      action: "शुरू करें",
    },
    actions: {
      newExpense: "खर्च लिखें",
      newEntry: "नई एंट्री",
      createPeriod: "अवधि बनाएँ",
    },
    groups: {
      daily: "दैनिक काम और समीक्षा",
      reports: "वित्तीय रिपोर्ट",
      setup: "सेटअप और एक्सपोर्ट",
    },
    links: {
      bills: "बिल",
      invoices: "इनवॉइस",
      bank: "बैंक मिलान",
      journalEntries: "जर्नल एंट्री",
      postingReview: "पोस्टिंग समीक्षा",
      periods: "अवधियाँ",
      supplierEvidence: "सप्लायर दस्तावेज़",
      profitLoss: "लाभ और हानि",
      trialBalance: "ट्रायल बैलेंस",
      balanceSheet: "बैलेंस शीट",
      receivablesAging: "बकाया इनवॉइस",
      payablesAging: "देय सप्लायर बिल",
      vatReturn: "VAT ड्राफ़्ट और एक्सपोर्ट",
      taxReport: "टैक्स रिपोर्ट",
      statutoryStatements: "वित्तीय विवरण (ड्राफ़्ट)",
      journalExport: "जर्नल एक्सपोर्ट",
      chartOfAccounts: "चार्ट ऑफ़ अकाउंट्स",
      exchangeRates: "एक्सचेंज रेट",
      companies: "कंपनियाँ",
    },
    errors: {
      unauthorized: {
        title: "अनधिकृत",
        description: "लॉगिन ज़रूरी है",
      },
      validation: {
        title: "वैलिडेशन एरर",
        description: "अपने इनपुट जाँचें",
      },
      forbidden: {
        title: "मना है",
        description: "इस कंपनी का एक्सेस नहीं",
      },
      server: {
        title: "सर्वर एरर",
        description: "डैशबोर्ड लोड नहीं हो सका",
      },
      unknown: {
        title: "अनजान एरर",
        description: "अप्रत्याशित एरर आई",
      },
      conflict: {
        title: "टकराव",
        description: "डेटा टकराव",
      },
      network: {
        title: "नेटवर्क एरर",
        description: "सर्वर तक नहीं पहुँच सके",
      },
      notFound: {
        title: "नहीं मिला",
        description: "कंपनी नहीं मिली",
      },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "आपके बदलाव सेव नहीं हुए हैं",
      },
    },
    success: {
      title: "डैशबोर्ड लोड हुआ",
      description: "अकाउंटिंग ओवरव्यू मिल गया",
    },
  },
};
