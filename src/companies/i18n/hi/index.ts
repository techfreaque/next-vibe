import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "कंपनियाँ",
  tags: {
    companies: "कंपनियाँ",
    create: "बनाएँ",
    list: "सूची",
    get: "पाएँ",
    update: "अपडेट",
    members: "सदस्य",
    invite: "आमंत्रित करें",
    management: "प्रबंधन",
  },
  endpointCategories: {
    companies: "कंपनियाँ",
    companyManagement: "कंपनी प्रबंधन",
    companyMembers: "कंपनी सदस्य",
  },
  roleHelp: {
    compare: "सभी रोल की तुलना करें",
    owner: "सब कुछ कर सकता है, रोल बदल सकता है और नए मालिक बना सकता है।",
    admin:
      "आपके साथ कंपनी चलाता है: सेटिंग्स, टीम का एक्सेस और मंज़ूरी, साथ में नीचे के सभी रोल के काम।",
    accountant:
      "हिसाब-किताब रखता है: इनवॉइस, बिल, बैंक और अकाउंटिंग, साथ में सदस्य का रोज़ का काम।",
    member:
      "रोज़ का काम करता है: संपर्क, बिक्री, खरीद, स्टॉक और कैश काउंटर। हिसाब-किताब भी देख सकता है।",
    viewer:
      "हिसाब-किताब, खरीद, स्टॉक और बिक्री के अवसर देख सकता है और कंपनी प्रोफ़ाइल खोल सकता है। कुछ बदल नहीं सकता।",
    booksViewer:
      "अकाउंटिंग और लाभ-हानि या बैलेंस शीट जैसी रिपोर्ट देख सकता है। कंपनी प्रोफ़ाइल नहीं खोल सकता और कुछ बदल नहीं सकता।",
  },
  enums: {
    companyType: {
      b2b: "व्यवसायों को बिक्री",
      b2c: "उपभोक्ताओं को बिक्री",
      individual: "व्यक्तिगत",
    },
    companyMemberRole: {
      booksViewer: "केवल खाते देखें",
      owner: "मालिक",
      admin: "एडमिन",
      member: "सदस्य",
      accountant: "अकाउंटेंट",
      viewer: "बहीखाते और कारोबारी कामकाज देखें",
    },
  },
  auth: {
    errors: {
      noAccess: {
        title:
          "इस कंपनी तक आपकी पहुँच नहीं है, या इसमें आपकी भूमिका यह करने नहीं देती। कंपनी सूची से अपनी कोई कंपनी चुनें।",
      },
      forbidden: {
        title: "एक्सेस नहीं मिला",
        description: "आपके पास यह कार्रवाई करने की अनुमति नहीं है",
      },
      notFound: {
        title: "कंपनी नहीं मिली",
        description: "यह कंपनी मौजूद नहीं है",
      },
      server: {
        title: "सर्वर एरर",
        description: "कुछ गड़बड़ हुई। फिर कोशिश करें।",
      },
      patchNotFound: {
        title: "कंपनी नहीं मिली",
        description: "अपडेट करने के लिए कंपनी नहीं मिली",
      },
      patchServer: {
        title: "सर्वर एरर",
        description: "कंपनी अपडेट नहीं हो सकी",
      },
    },
  },
  updateRole: {
    patch: {
      title: "सदस्य का रोल बदलें",
      titleShort: "पहुँच बदलें",
      description: "किसी सदस्य का रोल बदलें। सिर्फ़ मालिक।",
      companyId: {
        label: "कंपनी ID",
        description: "कंपनी",
      },
      memberId: {
        label: "सदस्य ID",
        description: "जिस सदस्य को अपडेट करना है",
      },
      role: {
        label: "नया रोल",
        description: "इस सदस्य को दिया जाने वाला रोल",
        placeholder: "रोल चुनें",
      },
      errors: {
        unauthorized: {
          title: "साइन इन नहीं है",
          description: "सदस्य के रोल अपडेट करने के लिए साइन इन करें",
        },
        validation: {
          title: "वैलिडेशन एरर",
          description: "इनपुट गलत है",
        },
        forbidden: {
          title: "सिर्फ़ मालिक",
          description: "सदस्य के रोल सिर्फ़ कंपनी का मालिक बदल सकता है",
        },
        server: {
          title: "सर्वर एरर",
          description: "कुछ गड़बड़ हुई। फिर कोशिश करें।",
        },
        unknown: {
          title: "अज्ञात एरर",
          description: "कुछ अनपेक्षित हुआ",
        },
        conflict: {
          title: "टकराव",
          description: "डेटा टकराव",
        },
        network: {
          title: "नेटवर्क एरर",
          description: "कनेक्शन जाँचें और फिर कोशिश करें",
        },
        notFound: {
          title: "सदस्य नहीं मिला",
          description: "यह सदस्य कंपनी में मौजूद नहीं है",
        },
        unsavedChanges: {
          title: "बिना सेव बदलाव",
          description: "आपके बदलाव सेव नहीं हुए हैं",
        },
      },
      success: {
        title: "रोल अपडेट हुआ",
        description: "सदस्य का रोल सफलतापूर्वक बदल गया",
      },
      response: {
        memberId: "सदस्य ID",
        role: "नया रोल",
      },
      widget: {
        back: "सदस्यों पर वापस",
        successLabel: "रोल अपडेट हुआ",
        title: "सदस्य का रोल बदलें",
      },
    },
  },
  removeMember: {
    post: {
      title: "पहुँच हटाएँ",
      titleShort: "पहुँच हटाएँ",
      description: "कंपनी से सदस्य हटाएँ। आख़िरी मालिक को नहीं हटा सकते।",
      companyId: {
        label: "कंपनी ID",
        description: "कंपनी",
      },
      memberId: {
        label: "सदस्य ID",
        description: "जिस सदस्य को हटाना है",
      },
      errors: {
        unauthorized: {
          title: "साइन इन नहीं है",
          description: "सदस्य हटाने के लिए साइन इन करें",
        },
        validation: {
          title: "वैलिडेशन एरर",
          description: "इनपुट गलत है",
        },
        forbidden: {
          title: "एक्सेस नहीं मिला",
          description:
            "मालिक या एडमिन रोल ज़रूरी है। आख़िरी मालिक को नहीं हटाया जा सकता।",
        },
        server: {
          title: "सर्वर एरर",
          description: "कुछ गड़बड़ हुई। फिर कोशिश करें।",
        },
        unknown: {
          title: "अज्ञात एरर",
          description: "कुछ अनपेक्षित हुआ",
        },
        conflict: {
          title: "आख़िरी मालिक",
          description: "कंपनी के आख़िरी मालिक को नहीं हटाया जा सकता",
        },
        network: {
          title: "नेटवर्क एरर",
          description: "कनेक्शन जाँचें और फिर कोशिश करें",
        },
        notFound: {
          title: "सदस्य नहीं मिला",
          description: "यह सदस्य कंपनी में मौजूद नहीं है",
        },
        unsavedChanges: {
          title: "बिना सेव बदलाव",
          description: "आपके बदलाव सेव नहीं हुए हैं",
        },
      },
      success: {
        title: "सदस्य हटा दिया गया",
        description:
          "अब इस व्यक्ति को कंपनी की पहुँच नहीं है। टीम की सूची में बाकी पहुँच देख सकते हैं।",
      },
      response: {
        removedMemberId: "हटाए गए सदस्य की ID",
      },
      widget: {
        currentAccess: "मौजूदा पहुँच",
        revokedHint:
          "{{person}} के पास अब इस कंपनी में “{{role}}” की पहुँच नहीं है। टीम की सूची में देखें कि किसके पास अब भी पहुँच है।",
        back: "सदस्यों पर वापस",
        successLabel: "पहुँच हटा दी गई",
        confirmTitle: "पहुँच हटाएँ?",
        confirmDescription:
          "पुष्टि करते ही कंपनी की पहुँच हट जाएगी। बाद में आप फिर से पहुँच दे सकते हैं।",
        confirmButton: "पहुँच हटाएँ",
        cancelButton: "रद्द करें",
      },
    },
  },
};
