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
    list: "सूची",
  },
  record: {
    title: "टीम सदस्य",
    description: "इस सदस्य की भूमिका और पहुँच देखें।",
    notFound: "सदस्य नहीं मिला",
  },
  get: {
    search: "नाम या ईमेल पते का हिस्सा",
    title: "कंपनी की पहुँच",
    titleShort: "कंपनी की पहुँच",
    description: "इस कंपनी के सभी सदस्यों की सूची",
    companyId: {
      label: "कंपनी ID",
      description: "जिस कंपनी के सदस्य देखने हैं",
    },
    errors: {
      validation: {
        title: "वैलिडेशन एरर",
        description: "कंपनी ID गलत है",
      },
      unauthorized: {
        title: "साइन इन नहीं है",
        description: "कंपनी के सदस्य देखने के लिए साइन इन करें",
      },
      forbidden: {
        title: "एक्सेस अस्वीकृत",
        description: "आप इस कंपनी के सदस्य नहीं हैं",
      },
      conflict: {
        title: "टकराव",
        description: "डेटा में टकराव",
      },
      server: {
        title: "सर्वर एरर",
        description: "कुछ गड़बड़ हुई। दोबारा कोशिश करें।",
      },
      unknown: {
        title: "अज्ञात एरर",
        description: "कोई अनपेक्षित एरर हुई",
      },
      network: {
        title: "नेटवर्क एरर",
        description: "अपना कनेक्शन जाँचें और दोबारा कोशिश करें",
      },
      notFound: {
        title: "कंपनी नहीं मिली",
        description: "यह कंपनी मौजूद नहीं है",
      },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "आपके कुछ बदलाव सेव नहीं हुए हैं",
      },
    },
    success: {
      title: "सदस्य लोड हुए",
      description: "सदस्यों की सूची मिल गई",
    },
    response: {
      id: "सदस्य ID",
      userId: "यूज़र ID",
      email: "ईमेल",
      name: "नाम",
      role: "भूमिका",
      isActive: "सक्रिय",
      joinedAt: "जुड़े",
    },
    widget: {
      title: "कंपनी की पहुँच",
      invite: "पहुँच दें",
      updateRole: "पहुँच बदलें",
      remove: "पहुँच हटाएँ",
      active: "सक्रिय",
      inactive: "निष्क्रिय",
      empty: {
        title: "अभी कोई टीम सदस्य नहीं",
        hint: "इस कंपनी की अकाउंटिंग और संचालन में साथ काम करने के लिए सहकर्मियों को आमंत्रित करें।",
      },
    },
  },
  personAccess: {
    title: "अनुमतियाँ",
    books: "बहीखाता देखना",
    booksHint: "कंपनी की आय और खर्च का ब्योरा देख सकते हैं।",
    otherAreas: "कंपनी के अन्य विभाग",
    noAccess: "पहुँच नहीं है",
    grant: "पहुँच दें",
    revoke: "पहुँच हटाएँ",
    granted: "{{email}} अब बहीखाता देख सकते हैं।",
    revoked: "{{email}} अब बहीखाता नहीं देख सकते।",
    failed:
      "{{email}} के लिए बदलाव की पुष्टि नहीं हो सकी। पहुँच जाँचें और फिर से कोशिश करें।",
    check: "पहुँच जाँचें",
    team: "टीम की सूची देखें",
    more: "सभी अनुमतियाँ बदलें",
    loading: "पहुँच की जानकारी लोड हो रही है…",
    loadFailed: "पहुँच की जानकारी लोड नहीं हो सकी।",
    retry: "फिर कोशिश करें",
  },
};
