import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { maintenance: "रखरखाव" },
  post: {
    title: "गेस्ट का काम उसके अकाउंट में डालें",
    titleShort: "गेस्ट का काम",
    description:
      "गेस्ट रहते बनाए गए Create के नतीजे, चैट और फ़ोल्डर उस अकाउंट में डालता है जो उसी विज़िटर ने बनाया था। दो अकाउंट वाले विज़िटर को नहीं छुआ जाता।",
    submit: "चलाएँ",
    dryRun: "सिर्फ़ जाँच",
    dryRunHint: "दिखाता है कि क्या जाएगा, बदलता कुछ नहीं",
    undoKeys: "ये एंट्री वापस करें",
    undoKeysHint:
      "पिछली बार मिली वापसी की कुंजियाँ। ये गेस्ट के पास लौट जाएँगी, बाकी कुछ नहीं बदलेगा।",
    found: "मिलीं",
    changed: "बदली गईं",
    accounts: "अकाउंट",
    rows: "एंट्री",
    nothing: "कुछ बाकी नहीं",
    nothingHint: "जिन गेस्ट एंट्री का मालिक साफ़ है, वे सब पहले से अकाउंट में हैं।",
    kindLabel: "प्रकार",
    kind: { studio: "Create का नतीजा", folder: "फ़ोल्डर", chat: "चैट" },
    undoKey: "वापसी की कुंजी",
    account: "अकाउंट",
    success: "काम पूरा हुआ",
    errors: {
      validation: {
        title: "वापसी की कुंजियाँ जाँचें",
        description: "कम से कम एक कुंजी सही नहीं है।",
      },
      access: { title: "अनुमति नहीं", description: "इसे सिर्फ़ एडमिन चला सकते हैं।" },
      server: {
        title: "काम पूरा नहीं हुआ",
        description: "कुछ नहीं बदला। वजह एरर लॉग में है।",
      },
      network: {
        title: "कनेक्शन नहीं है",
        description: "कनेक्शन जाँचें और फिर से चलाएँ।",
      },
      unsavedChanges: {
        title: "बदलाव सेव नहीं हुए",
        description: "आपकी जानकारी अभी भेजी नहीं गई है।",
      },
    },
  },
};
