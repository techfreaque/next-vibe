// oxlint-disable boilerplate/i18n-pattern -- replaces texts of other scopes, is none itself
import type { OwnScopeTexts } from "next-vibe/core/site/site-texts";

import type { SharedScopes } from "../../scopes";

const email = {
  label: "ईमेल पता",
  missing: "कृपया अपना ईमेल पता लिखें।",
  invalid: "कृपया सही ईमेल पता लिखें।",
};
const passwordMissing = "कृपया अपना पासवर्ड लिखें।";
const checkInput = "कृपया अपनी जानकारी जाँचकर दोबारा कोशिश करें।";
const unsaved = "आपके बदलाव सेव नहीं हुए हैं।";

export const translations = {
  env: {
    appDescription:
      "कारोबार और सरकारी दफ़्तरों के लिए AI प्लेटफ़ॉर्म। अपने शब्दों में अपने औज़ार बनाइए, हमारे सर्वर पर या अपने।",
    group: { name: "Vibewerk" },
  },
  "messenger/providers/email/smtp-client": {
    components: {
      email: {
        tagline: "बताइए क्या चाहिए। AI औज़ार बना देता है।",
        footer: {
          feedbackBody:
            "कोई गड़बड़ी मिली, कोई सुविधा कम लगी या कोई सुझाव है? हमें लिखिए।",
        },
      },
    },
  },
  "vibe/agent/chat/threads/[threadId]/messages": {
    widget: {
      steps: {
        usedTools_one: "सॉफ़्टवेयर में देख लिया",
        usedTools_other: "सॉफ़्टवेयर में देख लिया",
        usedToolsIn_one: "सॉफ़्टवेयर में देख लिया",
        usedToolsIn_other: "सॉफ़्टवेयर में देख लिया",
      },
    },
  },
  "vibe/unified-ui/hooks": {
    widgets: { toolCall: { status: { complete: "हो गया" } } },
  },
  "messenger/greeting": {
    hey: "नमस्ते,",
    heyNamed: "नमस्ते {{fullName}},",
    hi: "नमस्ते,",
    hiNamed: "नमस्ते {{fullName}},",
    hello: "नमस्ते,",
    helloNamed: "नमस्ते {{fullName}},",
  },
  "user/public/login": {
    title: "साइन इन करें",
    description:
      "आपके खाते में दिखता है कि आपका सिस्टम कहाँ तक पहुँचा है, और आपके बिल भी वहीं हैं।",
    actions: { submit: "साइन इन करें", submitting: "साइन इन हो रहा है…" },
    fields: {
      email: {
        label: email.label,
        description: "वही पता जिससे आपने खाता बनाया था।",
        validation: { required: email.missing, invalid: email.invalid },
      },
      password: {
        label: "पासवर्ड",
        description: "जो पासवर्ड आपने खाता बनाते समय चुना था।",
        validation: { required: passwordMissing },
      },
      rememberMe: { label: "मुझे साइन इन रहने दें" },
    },
    footer: { createAccount: "अभी खाता नहीं है? बनाइए" },
    twoFactorStep: {
      helper: "अपने ऑथेंटिकेटर ऐप का 6 अंकों वाला कोड डालें।",
      recoveryHelper: "अपना कोई रिकवरी कोड डालें। हर कोड एक ही बार चलता है।",
    },
    errors: {
      pendingEmail: "साइन इन से पहले कृपया अपना ईमेल पता पक्का करें।",
      validation: { description: checkInput },
      unsaved: { description: unsaved },
    },
    success: {
      description: "आप साइन इन हो गए हैं।",
      message: "आप साइन इन हो गए हैं।",
    },
  },
  "user/public/signup": {
    form: {
      title: "खाता बनाएँ",
      description: "आपके ऑर्डर, बिल और सिस्टम के लिए एक ही खाता।",
    },
    fields: {
      privateName: {
        label: "आपका नाम",
        description: "हम आपको इसी नाम से पुकारेंगे।",
        placeholder: "नाम और उपनाम",
        validation: {
          required: "कृपया अपना नाम लिखें।",
          maxLength: "कृपया ज़्यादा से ज़्यादा 100 अक्षर लिखें।",
        },
      },
      email: {
        label: email.label,
        description:
          "इसी से आप साइन इन करते हैं। पक्का करने के लिए हम आपको कोड भेजते हैं।",
        placeholder: "name@example.com",
        validation: { required: email.missing, invalid: email.invalid },
      },
      password: {
        description: "कम से कम 8 अक्षर, बड़े और छोटे अक्षर और एक अंक के साथ।",
        placeholder: "पासवर्ड चुनें",
        validation: { required: passwordMissing },
      },
      confirmPassword: { validation: { required: "कृपया पासवर्ड दोबारा लिखें।" } },
      acceptTerms: {
        descriptionPrefix: "कृपया पढ़ें:",
        validation: {
          required:
            "कृपया सेवा की शर्तें स्वीकार करें और पुष्टि करें कि आपकी उम्र कम से कम 13 साल है।",
        },
      },
    },
    confirmation: {
      title: "कृपया अपना इनबॉक्स देखें",
      description: "हमारे ईमेल में दिए कोड या लिंक से खाता पूरा कीजिए।",
      invalid: "कोड या लिंक ग़लत है या उसकी मियाद निकल गई है। कृपया नया कोड माँगें।",
      expired: "इस पंजीकरण की मियाद निकल गई है। नया कोड पाने के लिए दोबारा शुरू करें।",
      microsoftDelay:
        "इस समय Outlook और Hotmail हमारे ईमेल देर से पहुँचा रहे हैं। कृपया जंक फ़ोल्डर देखें या कोई दूसरा पता लिखें। नया कोड आने पर पुराना बेकार हो जाता है।",
    },
    reminder: {
      subject: "{{appName}} के लिए अपना ईमेल पता पक्का करें",
      hint: "आपने {{appName}} पर खाता बनाना शुरू किया था। बस आपके ईमेल पते की पुष्टि बाकी है। उसके बाद आप ऑर्डर दे सकते हैं और देख सकते हैं कि आपका सिस्टम कहाँ तक पहुँचा है।",
      button: "ईमेल पता पक्का करें",
    },
    errors: {
      validation: { description: checkInput },
      unsaved: { description: unsaved },
    },
  },
  "user/public/verify-email": {
    creditsPrompt: {
      description: "हमारे ईमेल का लिंक खोलें। तब तक आप अपना खाता चलाते रह सकते हैं।",
    },
    email: {
      body: "कृपया यह पता पक्का करें। आपके बिल और आपके सिस्टम की ख़बरें हम यहीं भेजते हैं।",
      reminder: {
        body: "कृपया नीचे के लिंक से अपने {{appName}} खाते का पता पक्का करें।",
      },
    },
  },
  "vibe/ui/locale-picker": {
    description: "अपनी भाषा चुनिए, और टैक्स व बिल के लिए अपना देश।",
    regionHint: "वही दिखता है जो आपके देश पर लागू है।",
    noResults: "कोई देश नहीं मिला। कृपया दूसरा नाम लिखकर देखें।",
  },
  "products/catalog/[productId]/update": {
    patch: {
      productDescription: { placeholder: "ग्राहक को क्या पता होना चाहिए" },
    },
  },
} satisfies OwnScopeTexts<SharedScopes>;
