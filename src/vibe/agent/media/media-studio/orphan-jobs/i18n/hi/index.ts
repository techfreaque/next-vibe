import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "मेंटेनेंस",
  },
  post: {
    title: "Studio अनाथ जॉब क्लीनर",
    titleShort: "Studio अनाथ जॉब",
    description:
      'सर्वर प्रोसेस बंद होने के बाद "चल रहा है" पर अटके Studio वीडियो, गाने और साउंड को निपटाता है। पहले प्रोवाइडर से पूछता है: पूरा जॉब मुफ़्त में मिलता है, मरा हुआ जॉब फ़ेल माना जाता है। कभी चार्ज नहीं करता।',
    container: {
      title: "Studio अनाथ जॉब क्लीनर",
      description: "अटके Studio रन देखें या निपटाएँ",
    },
    fields: {
      thresholdMinutes: {
        label: "सीमा (मिनट)",
        description: "सिर्फ़ इससे पुरानी पंक्तियाँ; सबसे लंबी लाइव पोलिंग से कभी कम नहीं",
      },
      providerRunningCapMinutes: {
        label: "ऑडियो की जाँच की सीमा (मिनट)",
        description:
          "अगर प्रदाता संगीत या ध्वनि प्रभाव का काम जारी बताता है, तो इस समय सीमा तक उसकी स्थिति जाँचते रहें।",
      },
      batchSize: {
        label: "अधिकतम पंक्तियाँ",
        description: "एक रन में निपटाई जाने वाली पंक्तियों की ऊपरी सीमा",
      },
      dryRun: {
        label: "ड्राई रन",
        description: "सिर्फ़ अटकी पंक्तियाँ दिखाएँ, कुछ न बदलें",
      },
    },
    response: {
      candidates: "अटकी पंक्तियाँ मिलीं",
      recovered: "मुफ़्त में वापस लाई गईं",
      waiting: "प्रदाता की पुष्टि बाकी है",
      failed: "फ़ेल मार्क की गईं",
      generationIds: "जनरेशन ID",
      executionTimeMs: "रन समय (ms)",
    },
    success: {
      title: "स्वीप पूरा",
      description: "अटके Studio रन निपटाए गए",
    },
  },
  errors: {
    server: {
      title: "स्वीप एरर",
      description: "Studio अनाथ स्वीप फ़ेल हुआ",
    },
  },
  task: {
    name: "Studio अनाथ जॉब क्लीनर",
    description:
      "हर मिनट: बंद हुए प्रोसेस की चैट मीडिया पूरी करता है और अटके Studio रन निपटाता है",
  },
};
