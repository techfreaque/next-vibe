import type { translations as enTranslations } from "../en";

/** Labels for a count: one, a few (Slavic plural) and many. */
const itemsOne = {
  overdueInvoices: "बकाया ग्राहक इनवॉइस",
  billsToApprove: "मंज़ूरी के लिए सप्लायर बिल",
  billsToPay: "मंज़ूर बिल जिसका भुगतान बाकी है",
  bankLinesToBook: "बुक न हुई बैंक एंट्री",
  documentsToReview: "जाँच के लिए सप्लायर दस्तावेज़",
  mailBillsToReview: "मेलबॉक्स से आया बिल, जाँच बाकी",
  expenseReportsToApprove: "मंज़ूरी के लिए खर्च रिपोर्ट",
  draftJournalEntries: "ड्राफ़्ट जर्नल एंट्री",
  taxFilingsDue: "बाकी टैक्स फ़ाइलिंग",
  unresolvedErrors: "अनसुलझी त्रुटि",
  openSupportTickets: "जवाब की राह देखता सपोर्ट टिकट",
  subscriptionsCanceledToday: "आज रद्द हुई सदस्यता",
};

const items = {
  overdueInvoices: "बकाया ग्राहक इनवॉइस",
  billsToApprove: "मंज़ूरी के लिए सप्लायर बिल",
  billsToPay: "मंज़ूर बिल जिनका भुगतान बाकी है",
  bankLinesToBook: "बुक न हुई बैंक एंट्री",
  documentsToReview: "जाँच के लिए सप्लायर दस्तावेज़",
  mailBillsToReview: "मेलबॉक्स से आए बिल, जाँच बाकी",
  expenseReportsToApprove: "मंज़ूरी के लिए खर्च रिपोर्ट",
  draftJournalEntries: "ड्राफ़्ट जर्नल एंट्री",
  taxFilingsDue: "बाकी टैक्स फ़ाइलिंग",
  unresolvedErrors: "अनसुलझी त्रुटियाँ",
  openSupportTickets: "जवाब की राह देखते सपोर्ट टिकट",
  subscriptionsCanceledToday: "आज रद्द हुई सदस्यताएँ",
};

export const translations: typeof enTranslations = {
  title: "ध्यान देना है",
  titleShort: "काम बाकी",
  description:
    "आपकी कंपनी में बाकी काम: बकाया इनवॉइस, मंज़ूरी के लिए सप्लायर बिल, बुक न हुई बैंक एंट्री और नज़दीकी टैक्स फ़ाइलिंग।",
  tag: "बाकी काम",
  companyId: {
    label: "कंपनी",
    description: "वह कंपनी जिसका बाकी काम दिखाना है",
  },
  response: {
    items: "बाकी काम",
  },
  items,
  itemsFew: items,
  itemsOne,
  widget: {
    empty: "अभी आपके लिए कोई काम बाकी नहीं है।",
    nextDue: "अगली तारीख {{date}}",
    overdueSince: "{{date}} से बकाया",
    open: "खोलें",
    loading: "बाकी काम देखा जा रहा है…",
    selectCompany: "बाकी काम देखने के लिए कंपनी चुनें।",
  },
  success: {
    title: "बाकी काम लोड हुआ",
    description: "वह सब जिस पर ध्यान देना है",
  },
  errors: {
    unauthorized: { title: "लॉगिन नहीं", description: "पहले लॉगिन करें" },
    validation: { title: "गलत इनपुट", description: "कंपनी जाँचें" },
    forbidden: {
      title: "पहुँच नहीं",
      description: "आप इस कंपनी के सदस्य नहीं हैं",
    },
    server: {
      title: "सर्वर त्रुटि",
      description: "बाकी काम लोड नहीं हो सका",
    },
    unknown: {
      title: "अज्ञात त्रुटि",
      description: "कुछ गड़बड़ हो गई",
    },
    conflict: { title: "टकराव", description: "डेटा में टकराव" },
    network: {
      title: "नेटवर्क त्रुटि",
      description: "सर्वर तक नहीं पहुँच सके",
    },
    notFound: { title: "नहीं मिला", description: "कंपनी नहीं मिली" },
    unsavedChanges: {
      title: "बिना सहेजे बदलाव",
      description: "आपके कुछ बदलाव सहेजे नहीं गए हैं",
    },
  },
};
