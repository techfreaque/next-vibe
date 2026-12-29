import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { payment: "भुगतान", invoice: "इनवॉइस" },
  title: "ग्राहक की ज़्यादा जमा रकम निपटाएँ",
  description:
    "ग्राहक ने बिल से ज़्यादा जो चुकाया है, जैसे क्रेडिट नोट के बाद, उसे लौटाएँ या अगले बिल के लिए रखें।",
  invoiceId: {
    label: "इनवॉइस",
    description: "चुकाया हुआ इनवॉइस जिस पर ग्राहक की रकम बची है",
  },
  use: {
    label: "इस पैसे का क्या करना है?",
    description: "लौटाएँ या ग्राहक के अगले इनवॉइस के लिए रखें",
  },
  enums: { use: { payBack: "पैसे लौटाएँ", nextInvoice: "अगले इनवॉइस के लिए रखें" } },
  amount: { label: "रकम", description: "पूरी रकम के लिए खाली छोड़ें" },
  date: { label: "लौटाने की तारीख", description: "जिस दिन पैसे आपके खाते से जाते हैं" },
  accountNodeId: {
    label: "किस खाते से",
    description: "खाली छोड़ें तो आपका मुख्य बैंक खाता इस्तेमाल होगा",
  },
  response: {
    settledAmount: "निपटाई गई रकम",
    remainingCredit: "बची हुई रकम",
    currency: "मुद्रा",
  },
  success: {
    title: "रकम निपट गई",
    description: "ग्राहक की रकम खातों में निपट गई है।",
  },
  widget: {
    owed: "ग्राहक ने {{amount}} ज़्यादा चुकाए हैं।",
    back: "इनवॉइस पर वापस जाएँ",
    payBack: "वापसी दर्ज करें",
    keep: "रकम रखें",
    paidBack:
      "{{amount}} की वापसी दर्ज हो गई। अगर पैसे अभी नहीं भेजे हैं, तो अपने बैंक से भेज दें।",
    kept: "{{amount}} रखे गए। इन्हें ग्राहक के अगले खुले इनवॉइस में घटा सकते हैं।",
  },
  problems: {
    amount: "एक सेंट से लेकर ग्राहक की बची रकम तक कोई रकम डालें।",
    date: "लौटाने की तारीख भविष्य की नहीं हो सकती।",
    bankAccount: "इस कंपनी का कोई चालू बैंक या नकद खाता चुनें।",
    advanceAccount:
      "इस कंपनी में मिले एडवांस का खाता नहीं है। खातों की सूची में बनाएँ या पैसे लौटा दें।",
    noCustomer:
      "इस इनवॉइस पर ग्राहक नहीं है, इसलिए रकम अगले इनवॉइस का इंतज़ार नहीं कर सकती। इसे लौटा दें।",
    missingRate: "इस दिन की विनिमय दर नहीं है। इसे विनिमय दरों में जोड़ें।",
    posting: "तारीख, खुली लेखा अवधि और इनवॉइस के खाते जाँचें।",
  },
  errors: {
    validation: { title: "अपनी जानकारी जाँचें", description: "कुछ फ़ील्ड सही नहीं हैं" },
    network: { title: "नेटवर्क की गड़बड़ी", description: "अपना कनेक्शन जाँचें" },
    unauthorized: {
      title: "साइन इन नहीं है",
      description: "इनवॉइस संभालने के लिए साइन इन करें",
    },
    forbidden: {
      title: "अनुमति नहीं है",
      description: "इस इनवॉइस को संभालने की अनुमति चाहिए",
    },
    notFound: { title: "इनवॉइस नहीं मिला", description: "यह इनवॉइस मौजूद नहीं है" },
    server: { title: "सर्वर की गड़बड़ी", description: "रकम निपटाई नहीं जा सकी" },
    unknown: { title: "अनजान गड़बड़ी", description: "कुछ अनचाहा हो गया" },
    unsavedChanges: {
      title: "बदलाव सेव नहीं हुए",
      description: "आपके बदलाव अभी सेव नहीं हुए हैं",
    },
    conflict: {
      title: "इस इनवॉइस पर ग्राहक की कोई रकम नहीं बची",
      description: "सिर्फ़ इनवॉइस से ज़्यादा चुकाई रकम निपटाई जा सकती है",
    },
  },
};
