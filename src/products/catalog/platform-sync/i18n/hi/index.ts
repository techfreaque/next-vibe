import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "प्रोडक्ट",
  tags: {
    products: "प्रोडक्ट",
    admin: "एडमिन",
  },
  post: {
    title: "प्लान और पैक कैटलॉग में लाएँ",
    titleShort: "प्लान कैटलॉग सिंक",
    description:
      "प्राइसिंग कॉन्फ़िग का हर प्लान और क्रेडिट पैक प्रोडक्ट कैटलॉग में लिखता है, हर करेंसी की अपनी कीमत के साथ। बंद हो चुके आइटम बंद कर दिए जाते हैं। रोज़ चलता है।",
    response: {
      companies: "कंपनियाँ",
      created: "नए प्रोडक्ट",
      updated: "अपडेट हुए प्रोडक्ट",
      prices: "लिखी गई कीमतें",
      deactivated: "बंद किए गए",
    },
    widget: {
      hint: "रोज़ अपने आप चलता है। हाथ से चलाना सुरक्षित है: पंक्तियाँ SKU से मिलाई जाती हैं, कभी दोहराई नहीं जातीं।",
      submit: "अभी सिंक करें",
      summary:
        "{{companies}} कंपनियाँ, {{created}} नए, {{updated}} अपडेट, {{prices}} कीमतें, {{deactivated}} बंद",
    },
  },
  catalog: {
    monthly: "{{name}} (मासिक)",
    yearly: "{{name}} (वार्षिक)",
    oneTime: "{{name}}",
    descMonthly: "हर महीने {{credits}} क्रेडिट, मासिक बिलिंग।",
    descYearly: "हर महीने {{credits}} क्रेडिट, साल में एक बार बिलिंग।",
    descOneTime: "{{credits}} क्रेडिट, सब्सक्राइबर के लिए एक बार का टॉप-अप।",
  },
  task: {
    description: "प्रोडक्ट कैटलॉग को प्लान और पैक की कीमतों के बराबर रखता है",
  },
  errors: {
    validation: {
      title: "गलत इनपुट",
      description: "रिक्वेस्ट जाँचें",
    },
    unauthorized: {
      title: "साइन इन नहीं",
      description: "एडमिन के रूप में साइन इन करें",
    },
    forbidden: {
      title: "सिर्फ़ एडमिन",
      description: "सिर्फ़ एडमिन प्लान कैटलॉग सिंक कर सकते हैं",
    },
    notFound: {
      title: "नहीं मिला",
      description: "रिकॉर्ड नहीं मिला",
    },
    conflict: {
      title: "टकराव",
      description: "डेटा बदल गया, फिर से चलाएँ",
    },
    server: {
      title: "सर्वर एरर",
      description: "प्लान कैटलॉग सिंक नहीं हो पाया",
    },
    network: {
      title: "नेटवर्क एरर",
      description: "रिक्वेस्ट सर्वर तक नहीं पहुँची",
    },
    unknown: {
      title: "अनजान एरर",
      description: "कुछ अनपेक्षित गड़बड़ हुई",
    },
    unsavedChanges: {
      title: "बिना सेव बदलाव",
      description: "पहले सेव करें या बदलाव हटाएँ",
    },
  },
  success: {
    title: "सिंक हो गया",
    description: "प्लान कैटलॉग अप टू डेट है",
  },
};
