import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "न्यूज़लेटर",
  tags: {
    newsletter: "न्यूज़लेटर",
  },
  token: {
    label: "कन्फ़र्मेशन कोड",
    description: "आपके वेलकम ईमेल के लिंक वाला कोड",
    placeholder: "ईमेल से कोड पेस्ट करें",
  },
  response: {
    alreadyConfirmed: "लिंक पहले ही इस्तेमाल हो चुका है",
    creditBonus: "न्यूज़लेटर बोनस की स्थिति",
    balance: "उपलब्ध क्रेडिट बैलेंस",
    confirmed: "कन्फ़र्म हुआ",
    email: "ईमेल",
    bonusCredits: "हर महीने के बोनस क्रेडिट",
  },
  post: {
    title: "न्यूज़लेटर ईमेल कन्फ़र्म करें",
    titleShort: "ईमेल कन्फ़र्म करें",
    description: "न्यूज़लेटर की सदस्यता पूरी करने के लिए अपने ईमेल पते की पुष्टि करें।",
    errors: {
      validation: {
        title: "गलत कोड",
        description: "कन्फ़र्मेशन कोड नहीं है या गलत फ़ॉर्मेट में है",
      },
      notFound: {
        title: "लिंक एक्सपायर या गलत है",
        description:
          "यह कन्फ़र्मेशन लिंक सही नहीं है। नया लिंक पाने के लिए फिर से सब्सक्राइब करें।",
      },
      unauthorized: {
        title: "अनुमति नहीं",
        description: "लॉग इन ज़रूरी है",
      },
      forbidden: {
        title: "मना है",
        description: "एक्सेस की अनुमति नहीं है",
      },
      internal: {
        title: "कन्फ़र्म नहीं हो पाया",
        description: "हमारी तरफ़ कुछ गड़बड़ हुई। लिंक फिर से खोलें।",
      },
    },
    success: {
      title: "ईमेल कन्फ़र्म हो गया",
      description: "न्यूज़लेटर की सदस्यता की पुष्टि हो गई है",
    },
  },
  widget: {
    bonusActive:
      "आपकी मासिक सीमा में न्यूज़लेटर के {{bonusCredits}} बोनस क्रेडिट शामिल हैं।",
    bonusUnavailable: "इस महीने आपके खाते में न्यूज़लेटर बोनस नहीं जुड़ सकता।",
    bonusGuest:
      "न्यूज़लेटर बोनस पात्र खातों को मिलता है। अपने क्रेडिट देखने के लिए इसी ईमेल पते से लॉग इन करें।",
    bonusOtherAccount: "न्यूज़लेटर बोनस की जानकारी इस सदस्यता से जुड़े खाते में मिलेगी।",
    bonusCheckBalance: "बोनस जुड़ा है या नहीं, यह जानने के लिए अपने क्रेडिट देखें।",
    availableBalance: "उपलब्ध बैलेंस: {{balance}} क्रेडिट।",
    heroTitle: "न्यूज़लेटर की सदस्यता की पुष्टि करें",
    heroDescription: "न्यूज़लेटर की सदस्यता पूरी करने के लिए अपने ईमेल पते की पुष्टि करें।",
    confirmButton: "मेरा ईमेल कन्फ़र्म करें",
    confirming: "कन्फ़र्म हो रहा है...",
    confirmedTitle: "न्यूज़लेटर की सदस्यता की पुष्टि हो गई है",
    confirmedDescription: "इस लिंक से न्यूज़लेटर की सदस्यता की पुष्टि पहले ही हो चुकी है।",
    startChatting: "चैट शुरू करें",
  },
};
