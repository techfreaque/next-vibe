import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    purchasing: "खरीदारी",
  },
  get: {
    title: "खरीदारी के आँकड़े",
    titleShort: "आँकड़े",
    description:
      "सप्लायर को किए भुगतान, खुले परचेज़ ऑर्डर और डिलीवरी, डैशबोर्ड के लिए संख्याओं में।",
    fields: {
      companyId: {
        label: "कंपनी",
        description: "जिस कंपनी का डैशबोर्ड डेटा दिखाना है",
      },
      range: "अवधि",
      figures: "केवल ये आँकड़े",
    },
    figures: {
      paidToSuppliers: {
        label: "सप्लायर को भुगतान",
        description: "किसी सप्लायर से मिलाए गए बैंक भुगतान",
      },
      paymentsWithoutBill: {
        label: "बिना बिल के भुगतान",
        description: "सप्लायर को किए बैंक भुगतान जिनके साथ बिल नहीं है",
      },
      topSuppliers: {
        label: "सबसे बड़े सप्लायर",
      },
      draftOrders: {
        label: "ड्राफ़्ट ख़रीद ऑर्डर",
      },
      confirmedOrders: {
        label: "पक्के ख़रीद ऑर्डर",
      },
      ordersToReceive: {
        label: "डिलीवरी बाक़ी",
        description: "भेजे या कन्फ़र्म हुए ऑर्डर जिनका पूरा माल अभी नहीं आया",
      },
      lateDeliveries: {
        label: "सप्लायर की देर से आ रही डिलीवरी",
      },
      activeSuppliers: {
        label: "सक्रिय सप्लायर",
      },
      openOrderValue: {
        label: "आना बाकी, कर समेत",
        description: "भेजे और कन्फ़र्म हुए ऑर्डर में जो माल आना बाक़ी है",
      },
      upcomingDeliveries: {
        label: "आने वाली डिलीवरी",
      },
      supplierPerformanceRanking: "आपूर्तिकर्ताओं की रैंकिंग",
      supplierPerformanceByMonth: "महीने के हिसाब से सप्लायर प्रदर्शन",
      supplierReliability: {
        label: "सप्लायर कितने भरोसेमंद हैं",
        description: "पिछले 12 महीनों की समय पर और पूरी डिलीवरी, सबसे कमज़ोर पहले",
      },
    },
    payments: {
      one: "1 भुगतान",
      many: "{{count}} भुगतान",
    },
    dueSoon: {
      one: "1 अगले 7 दिनों में",
      many: "{{count}} अगले 7 दिनों में",
    },
    columns: {
      supplier: "सप्लायर",
      bills: "बिल",
      withoutBill: "बिना बिल",
      paid: "भुगतान",
      billed: "बिल की राशि",
      order: "ऑर्डर",
      expected: "अपेक्षित तारीख़",
      total: "आना बाकी, कर समेत",
    },
    late: "देर हो चुकी",
    links: {
      orders: "सभी परचेज़ ऑर्डर",
      suppliers: "सप्लायर",
    },
    errors: {
      validation: {
        title: "वैलिडेशन एरर",
        description: "रिक्वेस्ट पैरामीटर गलत हैं",
      },
      network: {
        title: "नेटवर्क एरर",
        description: "नेटवर्क कनेक्शन में एरर",
      },
      unauthorized: {
        title: "अनधिकृत",
        description: "ऑथेंटिकेशन ज़रूरी है",
      },
      forbidden: {
        title: "प्रतिबंधित",
        description: "इस कंपनी का सदस्य होना ज़रूरी है",
      },
      notFound: {
        title: "नहीं मिला",
        description: "कंपनी नहीं मिली",
      },
      server: {
        title: "सर्वर एरर",
        description: "आंतरिक सर्वर एरर हुआ",
      },
      unknown: {
        title: "अज्ञात एरर",
        description: "कोई अज्ञात एरर हुआ",
      },
      unsavedChanges: {
        title: "बिना सेव बदलाव",
        description: "कुछ बदलाव सेव नहीं हुए हैं",
      },
      conflict: {
        title: "टकराव",
        description: "टकराव हुआ",
      },
    },
    success: {
      title: "सफल",
      description: "डैशबोर्ड डेटा लोड हुआ",
    },
  },
};
