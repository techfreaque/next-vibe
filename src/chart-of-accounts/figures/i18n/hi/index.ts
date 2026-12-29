import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "अकाउंटिंग",
  },
  get: {
    title: "अकाउंटिंग के आँकड़े",
    titleShort: "आँकड़े",
    description:
      "कैश और बैंक का बैलेंस, मुनाफ़ा और बही-खातों की स्थिति, डैशबोर्ड के लिए आँकड़ों में।",
    fields: {
      companyId: {
        label: "कंपनी",
        description: "जिस कंपनी का डैशबोर्ड लोड करना है",
      },
      range: "अवधि",
      figures: "केवल ये आँकड़े",
    },
    figures: {
      cashBalance: {
        label: "कैश और बैंक",
        description: "आज सभी कैश और बैंक खातों का पोस्ट किया गया बैलेंस",
        lastPosted: "आखिरी पोस्ट की गई कैश/बैंक प्रविष्टि {{timestamp}}",
      },
      profit: {
        label: "मुनाफ़ा",
        description: "आज तक पोस्ट की गई प्रविष्टियों से आय घटा खर्च",
      },
      income: {
        label: "आय",
        description: "आज तक पोस्ट की गई आय",
      },
      costs: {
        label: "खर्च",
        description: "आज तक पोस्ट किया गया खर्च",
      },
      resultByMonth: {
        label: "हर महीने की आय और खर्च",
        description: "हर महीने की पोस्ट की गई आय, खर्च और मुनाफ़ा",
      },
      receivablesByAge: {
        label: "देरी के अनुसार बकाया इनवॉइस",
        description: "ग्राहकों पर कितना बकाया है, देरी के दिनों के अनुसार",
        age: "देरी",
        amount: "रकम",
      },
      payablesByAge: {
        label: "देरी के अनुसार बकाया बिल",
        description: "सप्लायर के मंज़ूर बिल, देरी के दिनों के अनुसार",
      },
      cashIn30Days: {
        label: "30 दिन बाद नकद",
        description: "आज का कैश और बैंक, साथ में आने और जाने वाली रकम",
      },
      cashForecast: {
        label: "अनुमानित नकद",
        description: "आज और 30, 60, 90 दिन बाद कैश और बैंक",
        date: "तारीख",
        cash: "नकद",
      },
      planAndActual: {
        label: "योजना और असल",
        description: "चालू बजट की आय, लागत और मुनाफ़ा",
        plan: "योजना",
        actual: "असल",
        difference: "अंतर",
      },
      cashFlow: {
        label: "कैश फ़्लो",
        description: "कारोबार, निवेश और फ़ाइनेंसिंग से आया और गया पैसा",
        operating: "रोज़ का कारोबार",
        investing: "निवेश",
        financing: "फ़ाइनेंसिंग",
        other: "किसी में नहीं जुड़ा",
        change: "कैश में बदलाव",
      },
      auditFindings: {
        label: "जाँच में मिली बातें",
        description: "चिह्नित एंट्री और भुगतान जिन्हें अभी किसी ने नहीं देखा",
      },
      expensesToApprove: {
        label: "मंज़ूरी के लिए खर्च",
        description: "खर्च रिपोर्ट जो आपके फ़ैसले का इंतज़ार कर रही हैं",
        link: "खर्च रिपोर्ट",
      },
      expensesToReimburse: {
        label: "लौटाने बाकी खर्च",
        description: "दर्ज हो चुकी रिपोर्ट जिनका पैसा कर्मचारी को अभी नहीं मिला",
      },
      debtLeft: {
        label: "बाकी कर्ज़",
        description: "लोन और लीज़ पर ब्याज के बिना कितना चुकाना बाकी है",
      },
      nextInstalments: {
        label: "अगली किस्तें",
        description: "हर लोन और लीज़ की अगली किस्त",
        loan: "लोन",
        due: "देय तारीख",
      },
      quickRatio: {
        label: "क्विक रेशियो",
        description:
          "जल्द चुकाने वाली रकम के मुकाबले नकद और बकाया वसूली। 1 से कम पर तंगी है",
      },
      grossMargin: {
        label: "ग्रॉस मार्जिन",
        description: "माल की लागत के बाद बची बिक्री का हिस्सा",
      },
      netMargin: {
        label: "नेट मार्जिन",
        description: "मुनाफ़े के रूप में बची बिक्री का हिस्सा",
      },
      equityRatio: {
        label: "इक्विटी रेशियो",
        description: "संपत्ति का वह हिस्सा जो कंपनी का अपना है",
      },
      books: {
        label: "बही-खातों की स्थिति",
        description: "आज खुली अवधि और वे प्रविष्टियाँ जो अभी पोस्ट नहीं हुईं",
        currentPeriod: "मौजूदा अवधि",
        noPeriod: "कोई खुली अवधि नहीं",
        noPeriodHint: "जर्नल एंट्री पोस्ट करने से पहले अकाउंटिंग अवधि खोलें।",
        reviewPeriods: "समीक्षा और क्लोज़",
        drafts: "ड्राफ़्ट प्रविष्टियाँ",
      },
    },
    errors: {
      unauthorized: {
        title: "अनधिकृत",
        description: "लॉगिन ज़रूरी है",
      },
      validation: {
        title: "वैलिडेशन एरर",
        description: "अपने इनपुट जाँचें",
      },
      forbidden: {
        title: "मना है",
        description: "इस कंपनी का एक्सेस नहीं",
      },
      server: {
        title: "सर्वर एरर",
        description: "डैशबोर्ड लोड नहीं हो सका",
      },
      unknown: {
        title: "अनजान एरर",
        description: "अप्रत्याशित एरर आई",
      },
      conflict: {
        title: "टकराव",
        description: "डेटा टकराव",
      },
      network: {
        title: "नेटवर्क एरर",
        description: "सर्वर तक नहीं पहुँच सके",
      },
      notFound: {
        title: "नहीं मिला",
        description: "कंपनी नहीं मिली",
      },
      unsavedChanges: {
        title: "बिना सेव किए बदलाव",
        description: "आपके बदलाव सेव नहीं हुए हैं",
      },
    },
    success: {
      title: "सफल",
      description: "डैशबोर्ड डेटा लोड हुआ",
    },
  },
};
