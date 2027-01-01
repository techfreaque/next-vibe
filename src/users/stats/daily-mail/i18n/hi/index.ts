import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "साइन-अप का रोज़ का मेल",
  titleShort: "साइन-अप मेल",
  description:
    "एक दिन के नए खाते स्रोत और देश के हिसाब से दिखाता है और टीम को मेल कर सकता है। हर रात अपने आप चलता है।",
  day: {
    label: "दिन (UTC)",
    description: "खाली छोड़ने पर कल का दिन।",
  },
  send: {
    label: "मेल भेजें",
    description: "इसके बिना सिर्फ़ आँकड़े दिखेंगे।",
  },
  submit: "दिन दिखाएँ",
  sent: "मेल भेजा गया",
  notSent: "कोई मेल नहीं भेजा गया",
  subject: "{{day}}: {{accounts}}, एक दिन पहले {{before}}",
  subjectAutomated:
    "{{day}}: {{accounts}}, इनमें {{automated}} प्रोग्राम से बने, एक दिन पहले {{before}}",
  accounts: {
    one: "{{count}} नया खाता",
    many: "{{count}} नए खाते",
  },
  compare: "एक दिन पहले {{before}}, पिछले हफ़्ते औसतन हर दिन {{average}}",
  figures: {
    accounts: "नए खाते",
    automated: "प्रोग्राम से बने",
    verified: "ईमेल की पुष्टि हुई",
  },
  sources: "स्रोत के हिसाब से, प्रोग्राम छोड़कर",
  countries: "देश के हिसाब से, प्रोग्राम छोड़कर",
  columns: {
    name: "नाम",
    before: "एक दिन पहले",
    average: "पिछले हफ़्ते हर दिन",
  },
  others: "{{count}} और",
  open: "साइन-अप रिपोर्ट खोलें",
  success: {
    title: "दिन लोड हुआ",
    description: "इस दिन के आँकड़े तैयार हैं।",
  },
  errors: {
    failed: {
      title: "यह नहीं हो पाया",
      description: "वजह सर्वर लॉग में देखें।",
    },
  },
};
