import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    clients: "क्लाइंट",
  },
  get: {
    title: "क्लाइंट ओवरव्यू",
    titleShort: "क्लाइंट",
    description:
      "वे सभी कंपनियाँ जिनका हिसाब आप रखते हैं: खुले काम, बकाया टैक्स फ़ाइलिंग और क्लोज़ की स्थिति। कंपनी के काम देखने के लिए लाइन खोलें।",
    success: "क्लाइंट लोड हुए",
    show: "रिफ़्रेश करें",
    empty: "कोई कंपनी नहीं मिली",
    emptyHint:
      "आपको वे कंपनियाँ दिखती हैं जिनके आप सदस्य हैं। क्लाइंट से कहें कि आपको अकाउंटेंट के रूप में बुलाए।",
  },
  fields: {
    search: "खोजें",
    searchPlaceholder: "कंपनी का नाम",
    onlyOpen: "सिर्फ़ खुले कामों वाली",
    onlyOpenHint: "बिना काम वाली कंपनियाँ छिपाता है।",
    clients: "हर क्लाइंट का बाकी काम",
    totals: "कुल",
  },
  totals: {
    companies: "क्लाइंट कंपनियाँ",
    withOpenItems: "{{count}} में खुले काम",
    taxFilingsDue: "बकाया टैक्स फ़ाइलिंग",
    documentsToBook: "बुक करने को दस्तावेज़ और बैंक लाइनें",
    periodsToClose: "क्लोज़ करने को महीने",
  },
  columns: {
    company: "कंपनी",
    role: "आपकी भूमिका",
    openItems: "खुले काम",
    overdueInvoices: "ओवरड्यू इनवॉइस",
    billsToPay: "चुकाने वाले बिल",
    toBook: "बुक करना है",
    tax: "टैक्स फ़ाइलिंग",
    close: "क्लोज़",
  },
  tax: {
    none: "कुछ बकाया नहीं",
    due: "{{count}} बकाया, अगली {{date}}",
    count: "{{count}} बकाया",
  },
  close: {
    open: "पिछले {{count}} महीने खुले",
    closedThrough: "{{period}} तक क्लोज़",
    none: "अभी कोई महीना क्लोज़ नहीं",
  },
  roles: {
    owner: "मालिक",
    admin: "एडमिन",
    accountant: "अकाउंटेंट",
    member: "सदस्य",
    viewer: "सिर्फ़ देखना",
  },
  errors: {
    validation: {
      title: "इनपुट जाँचें",
      description: "कुछ फ़ील्ड गलत हैं।",
    },
    network: {
      title: "कनेक्शन की दिक्कत",
      description: "रिक्वेस्ट सर्वर तक नहीं पहुँची। फिर से कोशिश करें।",
    },
    unauthorized: {
      title: "साइन इन ज़रूरी",
      description: "अपने क्लाइंट देखने के लिए साइन इन करें।",
    },
    forbidden: {
      title: "अनुमति नहीं",
      description: "आप यह ओवरव्यू नहीं खोल सकते।",
    },
    notFound: {
      title: "नहीं मिला",
      description: "कुछ नहीं मिला।",
    },
    server: {
      title: "ओवरव्यू नहीं खुला",
      description: "क्लाइंट ओवरव्यू लोड नहीं हो पाया। फिर से कोशिश करें।",
    },
    unknown: {
      title: "कुछ गड़बड़ हुई",
      description: "अनपेक्षित गड़बड़ी हुई। फिर से कोशिश करें।",
    },
    unsavedChanges: {
      title: "बदलाव सेव नहीं हुए",
      description: "पहले अपने बदलाव सेव करें या हटाएँ।",
    },
    conflict: {
      title: "इस बीच बदल गया",
      description: "डेटा बदल गया। रीलोड करके फिर कोशिश करें।",
    },
  },
};
