import { translations as companyTranslations } from "@/companies/i18n/hi";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    companyType: companyTranslations.enums.companyType,
    companyMemberRole: companyTranslations.enums.companyMemberRole,
  },
  tags: {
    companies: "कंपनियाँ",
    members: "सदस्य",
    invite: "आमंत्रित करें",
  },
  post: {
    title: "पहुँच दें",
    titleShort: "पहुँच दें",
    description:
      "वही ईमेल डालें जिससे आपका सहकर्मी साइन इन करता है। अभी खाता नहीं है? फ़ॉर्म भेजने के बाद आपको साइन-अप लिंक मिलेगा, जिसे आप आगे दे सकते हैं। हम कोई ईमेल नहीं भेजते।",
    companyId: {
      label: "कंपनी ID",
      description: "जिस कंपनी में यूज़र को आमंत्रित करना है",
    },
    email: {
      required: "उस व्यक्ति का ईमेल पता दर्ज करें, जैसे name@example.com।",
      label: "यूज़र का ईमेल",
      description: "आमंत्रित किए जाने वाले रजिस्टर्ड यूज़र का ईमेल",
      placeholder: "colleague@company.com",
    },
    role: {
      label: "रोल",
      description: "नए सदस्य को दिया जाने वाला रोल",
      placeholder: "रोल चुनें",
    },
    errors: {
      validation: {
        title: "वैलिडेशन एरर",
        description: "ईमेल जाँचें और फिर कोशिश करें",
      },
      unauthorized: {
        title: "साइन इन नहीं है",
        description: "सदस्य आमंत्रित करने के लिए साइन इन करें",
      },
      forbidden: {
        title: "एक्सेस नहीं मिला",
        description: "सदस्य आमंत्रित करने के लिए एडमिन या मालिक का रोल चाहिए",
      },
      conflict: {
        title: "पहले से सदस्य",
        description: "इस पते को पहले से पहुँच है। उसे बदलने के लिए टीम की सूची में खोजें।",
      },
      server: {
        title: "सर्वर एरर",
        description: "कुछ गड़बड़ हुई। फिर कोशिश करें।",
      },
      unknown: {
        title: "अनजान एरर",
        description: "अप्रत्याशित एरर आई",
      },
      network: {
        title: "नेटवर्क एरर",
        description: "अपना कनेक्शन जाँचें और फिर कोशिश करें",
      },
      notFound: {
        title: "यूज़र नहीं मिला",
        description: "इस ईमेल का कोई रजिस्टर्ड यूज़र नहीं मिला",
      },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "आपके बदलाव सेव नहीं हुए हैं",
      },
    },
    success: {
      title: "आमंत्रण पूरा हुआ",
      description:
        "अगर इस ईमेल का अकाउंट है, तो वह व्यक्ति अब सदस्य है। अभी अकाउंट नहीं है? उनसे इसी ईमेल से साइन अप करने को कहें, फिर दोबारा आमंत्रित करें।",
    },
    response: {
      email: "ईमेल",
      role: "रोल",
    },
    widget: {
      notInTeam: "अभी कोई एक्सेस नहीं",
      notInTeamHint:
        "{{email}} अभी टीम में नहीं है। इस व्यक्ति को लिंक भेजें। इस पते से साइन-अप होने के बाद यहाँ फिर से एक्सेस दें।",
      copySignup: "साइन-अप लिंक कॉपी करें",
      signupCopied: "लिंक कॉपी हुआ",
      checkAccess: "पहुँच जाँचें",
      granted: "पहुँच दे दी गई",
      grantedHint: "{{person}} को अब {{role}} के तौर पर कंपनी की पहुँच है।",
      back: "सदस्यों पर वापस",
      invited: "आमंत्रण पूरा हुआ",
      invitedHint:
        "अगर {{email}} का अकाउंट है, तो वह व्यक्ति अब सदस्य है। अभी अकाउंट नहीं है? उनसे इसी ईमेल से साइन अप करने को कहें, फिर दोबारा आमंत्रित करें।",
    },
  },
};
