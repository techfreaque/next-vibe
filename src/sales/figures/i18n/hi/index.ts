import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    commissionWarnings: "कमीशन: क्या जाँचना है",
    commission: "कमाया गया कमीशन",
  },
  tags: {
    sales: "बिक्री",
  },
  get: {
    title: "बिक्री के आँकड़े",
    titleShort: "आँकड़े",
    description: "खुले कोटेशन, ऑर्डर, बिक्री और लंबित दस्तावेज़, डैशबोर्ड के लिए आँकड़ों में।",
    fields: {
      companyId: {
        label: "कंपनी",
        description: "वह कंपनी जिसकी बिक्री आप देखना चाहते हैं।",
      },
      range: "अवधि",
      figures: "केवल ये आँकड़े",
    },
    figures: {
      commissionAttribution: "कमीशन के पीछे की बिक्री",
      commissionSummary: "मुद्रा के हिसाब से कमीशन",
      productProfit: {
        label: "खरीद खर्च के बाद बची रकम",
        unknown: "अभी किसी उत्पाद की तुलना नहीं हो सकती। नीचे बाकी खरीद कीमतें भरें।",
        description:
          "हर मुद्रा में देखें कि खरीद खर्च के बाद सबसे ज़्यादा रकम किससे बची। पहले दर्ज खर्च इस्तेमाल होते हैं। जहाँ खर्च दर्ज नहीं हैं, वहाँ प्रति इकाई खरीद कीमत से अनुमान लगता है। जिनका हिसाब नहीं बन सका, वे नीचे हैं। किराया और वेतन नहीं घटाए गए हैं।",
        sales: "कर से पहले की बिक्री",
        cost: "दर्ज खरीद खर्च",
        missing: "खरीद कीमत दर्ज नहीं है",
        amount: "बची रकम",
        basis: "हिसाब का आधार",
        estimated: "अनुमानित",
        recorded: "दर्ज खर्च",
        foreignCurrency: "दूसरी मुद्रा में बिक्री",
        addPrice: "खरीद कीमत भरें",
        editPrice: "खरीद कीमत बदलें",
      },
      productRevenue: {
        label: "कर से पहले और क्रेडिट घटाने के बाद बिक्री से मिली रकम",
        description:
          "चुनी हुई अवधि में दर्ज चालान और काउंटर बिक्री से क्रेडिट और रिफ़ंड घटाकर उत्पादों को मुद्रा के अनुसार क्रम देता है। लागत शामिल नहीं है। बिना उत्पाद वाले क्रेडिट अलग दिखते हैं।",
        product: "उत्पाद",
        rank: "स्थान",
        unallocated: "बिना उत्पाद वाले क्रेडिट",
      },
      openQuotes: {
        label: "खुले कोटेशन",
      },
      quotedAmount: {
        label: "कोटेशन में, अभी ऑर्डर नहीं",
      },
      ordersToShip: {
        label: "भेजने बाकी",
      },
      ordersToInvoice: {
        label: "इनवॉइस के लिए बाकी बिक्री ऑर्डर",
      },
      confirmedOrders: {
        label: "पक्के बिक्री ऑर्डर",
      },
      soldAmount: {
        label: "बिकी हुई राशि",
      },
      salesByMonth: {
        label: "महीने के हिसाब से बिक्री",
      },
      requestList: {
        label: "ग्राहकों के अनुरोध",
      },
      draftOrderList: {
        label: "ड्राफ़्ट बिक्री ऑर्डर",
      },
      orderToInvoiceList: {
        label: "किन बिक्री ऑर्डर का इनवॉइस बनाना है",
      },
      latestDocuments: {
        label: "नए ऑर्डर और कोटेशन",
      },
      commission: {
        label: "कमीशन",
        description: "इस अवधि में विक्रेताओं की कमाई",
      },
      commissionByPerson: {
        label: "हर विक्रेता का कमीशन",
        description: "इस अवधि में हर व्यक्ति की बिक्री और कमीशन",
      },
    },
    columns: {
      salesperson: "विक्रेता",
      number: "नंबर",
      kind: "प्रकार",
      customer: "ग्राहक",
      date: "तारीख",
      total: "कुल",
      sales: "बिक्री",
      request: "अनुरोध",
      stage: "चरण",
      status: "स्थिति",
      value: "मूल्य",
    },
    kinds: {
      quote: "कोटेशन",
      order: "ऑर्डर",
    },
    links: {
      quotes: "सभी कोटेशन",
      orders: "सभी ऑर्डर",
      sales: "सारी बिक्री",
      requests: "सभी अनुरोध",
    },
    errors: {
      validation: {
        title: "जानकारी जांचें",
        description: "कंपनी ID सही नहीं है।",
      },
      unauthorized: {
        title: "पहले साइन इन करें",
        description: "अपनी बिक्री देखने के लिए साइन इन करें।",
      },
      forbidden: {
        title: "इस कंपनी तक पहुंच नहीं",
        description: "आप इस कंपनी के सदस्य नहीं हैं।",
      },
      conflict: {
        title: "डेटा बदल गया",
        description: "लोड होते समय कुछ बदल गया। सारांश फिर से लोड करें।",
      },
      server: {
        title: "बिक्री लोड नहीं हो सकी",
        description: "सर्वर सारांश लोड नहीं कर सका। फिर से कोशिश करें।",
      },
      unknown: {
        title: "कुछ गड़बड़ हो गई",
        description: "सारांश लोड नहीं हो सका। फिर से कोशिश करें।",
      },
      network: {
        title: "इंटरनेट कनेक्शन नहीं",
        description: "अपना इंटरनेट कनेक्शन जांचें और फिर से कोशिश करें।",
      },
      notFound: {
        title: "कंपनी नहीं मिली",
        description: "यह कंपनी मौजूद नहीं है या हटा दी गई है।",
      },
      unsavedChanges: {
        title: "बदलाव सेव नहीं हुए",
        description: "पहले अपने बदलाव सेव करें या हटा दें।",
      },
    },
    success: {
      title: "बिक्री सारांश लोड हो गया",
      description: "आपके मौजूदा कोटेशन और ऑर्डर।",
    },
  },
};
