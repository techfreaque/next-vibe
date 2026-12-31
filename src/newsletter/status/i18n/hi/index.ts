import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "न्यूज़लेटर स्टेटस",
  titleShort: "न्यूज़लेटर स्टेटस",
  description:
    "दिखाता है कि आपको न्यूज़लेटर मिलता है या नहीं और आपका पता कन्फ़र्म है या नहीं",
  category: "न्यूज़लेटर",
  tags: {
    status: "स्टेटस",
  },
  response: {
    subscribed: "सब्सक्रिप्शन स्टेटस",
    status: "मौजूदा स्टेटस",
    confirmed: "कन्फ़र्म हुआ",
    confirmsAtOnce: "ईमेल लिंक के बिना कन्फ़र्म",
    email: "ईमेल पता",
  },
  errors: {
    validation: {
      title: "गलत ईमेल",
      description: "सही ईमेल पता डालें",
    },
    internal: {
      title: "अंदरूनी एरर",
      description: "सब्सक्रिप्शन स्टेटस जाँचते समय एरर आया",
      detail: "सब्सक्रिप्शन स्टेटस नहीं जाँचा जा सका: {{error}}",
    },
    unauthorized: {
      title: "अनुमति नहीं",
      description: "आपको यह सब्सक्रिप्शन स्टेटस देखने की अनुमति नहीं है",
    },
    notFound: {
      title: "नहीं मिला",
      description: "इस ईमेल पते के लिए कोई सब्सक्रिप्शन जानकारी नहीं मिली",
    },
  },
  success: {
    title: "स्टेटस मिल गया",
    description: "न्यूज़लेटर सब्सक्रिप्शन स्टेटस मिल गया",
  },
};
