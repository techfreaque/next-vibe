import { translations as creditLiabilities } from "@/finance/credit-liabilities/i18n/hi";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    receivablesAgingTotal: "कुल बकाया राशि",
    cashDesks: "हर कैश काउंटर में नकद",
  },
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
      ratioHistory: {
        ratios: "समय के साथ वित्तीय अनुपात",
        amounts: "वित्तीय अनुपातों के पीछे की राशियाँ",
        periodKind: "किस आधार पर तुलना",
        periods: "अवधियाँ",
      },
      creditLiabilities: {
        label: creditLiabilities.title,
        description: creditLiabilities.description,
      },
      ledgerTrend: {
        currency: "मुद्रा",
        dimension: "कॉस्ट सेंटर या प्रोजेक्ट",
        revenue: "पिछले महीनों की आय",
        expenses: "पिछले महीनों का खर्च",
        result: "पिछले महीनों का मुनाफ़ा",
        summary: "आय, खर्च और मुनाफ़ा किस ओर जा रहे हैं",
        monthly: "महीने के हिसाब से आय, खर्च और मुनाफ़ा",
        movers: "सबसे बड़े बदलाव: पिछले 3 महीने बनाम उससे पहले के 3 महीने",
      },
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
      topCosts: {
        label: "पैसा कहाँ गया?",
        description: "महीने के सबसे बड़े खर्च, सबसे महंगा पहले",
        name: "खर्च का प्रकार",
      },
      resultByMonth: {
        label: "हर महीने की आय और खर्च",
        description: "हर महीने की पोस्ट की गई आय, खर्च और मुनाफ़ा",
      },
      receivablesByAge: {
        customer: "ग्राहक के हिसाब से बकाया राशि",
        label: "देरी के अनुसार बकाया इनवॉइस",
        description: "ग्राहकों पर कितना बकाया है, देरी के दिनों के अनुसार",
        age: "देरी",
        amount: "रकम",
      },
      payablesByAge: {
        approved: "मंज़ूर पर अवैतनिक बिल",
        received: "मंज़ूरी के इंतज़ार में बिल",
        disputed: "विवादित बिल",
        label: "देरी के अनुसार बकाया बिल",
        description: "सप्लायर के मंज़ूर बिल, देरी के दिनों के अनुसार",
      },
      cashIn30Days: {
        label: "30 दिन बाद नकद",
        description: "आज का कैश और बैंक, साथ में आने और जाने वाली रकम",
      },
      forecastDetails: {
        startingCash: "शुरुआती नकद शेष",
        horizons: "अवधि के अनुसार नकदी का अनुमान",
        buckets: "अवधि के अनुसार नकदी प्रवाह",
        warnings: "नकदी के अनुमान की चेतावनियाँ",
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
      },
      budgetVariance: {
        budget: "बजट",
        accounts: "खाते के हिसाब से योजना और वास्तविक",
        months: "महीने के हिसाब से योजना और वास्तविक",
        alerts: "योजना से हटे हुए खाते",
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
      financialAnalysis: {
        ebitda: "EBITDA",
        cashConversionCycle: "नकद रूपांतरण चक्र (CCC)",
        financialLiquidity: "तरलता और कार्यशील पूंजी",
        financialProfitability: "लाभप्रदता और मार्जिन",
        financialDebt: "ऋण और कवरेज",
        financialEfficiency: "दक्षता और नकद रूपांतरण चक्र",
        financialDupont: "ड्यूपॉन्ट 3-कारक ROE विश्लेषण",
        financialVerticalPnl: "ऊर्ध्वाधर विश्लेषण — लाभ-हानि (राजस्व का %)",
        financialVerticalBalance: "ऊर्ध्वाधर विश्लेषण — बैलेंस शीट (कुल संपत्ति का %)",
        financialRisk: "ड्राफ्ट वित्तीय स्वास्थ्य और जोखिम स्कोर",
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
      openBankLines: {
        label: "खुली बैंक लाइनें",
        description: "बैंक लेनदेन जो अभी किसी एंट्री से नहीं जुड़े",
      },
      cashDesks: {
        label: "कैश काउंटर में नकद",
        description: "कैश बुक के अनुसार अभी हर गल्ले में कितना है",
        desk: "गल्ला",
      },
      ledgerForecast: {
        historyMonths: "हिस्ट्री के महीने",
        horizonMonths: "आगे के महीने",
        currency: "मुद्रा",
        dimension: "कॉस्ट सेंटर या प्रोजेक्ट",
        revenue: "अनुमानित आय",
        expenses: "अनुमानित खर्च",
        result: "अनुमानित मुनाफ़ा",
        months: "महीने के हिसाब से अनुमान",
        history: "जिन महीनों पर मुनाफ़े का अनुमान टिका है",
        notes: "मुनाफ़े के अनुमान पर टिप्पणियाँ",
      },
      resultForecast: {
        label: "हर महीने का अनुमानित लाभ",
        description: "अगले छह महीनों की आय, खर्च और लाभ, दर्ज महीनों के आधार पर",
      },
      breakEven: {
        status: "ब्रेक-ईवन की स्थिति",
        summary: "ब्रेक-ईवन और योगदान मार्जिन",
        accounts: "खाते के हिसाब से स्थिर और परिवर्ती लागत",
        unitsSold: "बेची गई इकाइयां",
        label: "लागत निकालने लायक बिक्री",
        description: "लाभ शुरू होने से पहले इस अवधि में कितना बेचना है",
      },
      safetyMargin: {
        label: "सुरक्षा मार्जिन",
        description: "घाटा होने से पहले बिक्री कितनी गिर सकती है",
      },
      resultByDimension: {
        label: "लागत केंद्र के अनुसार लाभ",
        description: "हर लागत केंद्र, विभाग या प्रोजेक्ट की आय और खर्च",
        name: "लागत केंद्र",
      },
      openingCash: { label: "प्रारंभिक नकदी और समकक्ष" },
      closingCash: { label: "अंतिम नकदी और समकक्ष" },
      equityIncome: { label: "चालू अवधि का लाभ / (हानि)" },
      capitalMovements: { label: "पूंजी गतिविधियां (शुद्ध)" },
      dividends: { label: "लाभांश एवं वितरण" },
      equity: {
        label: "इक्विटी",
        description: "अवधि के अंत में मालिकों का हिस्सा, शुरुआत की तुलना में",
      },
      currentRatio: {
        label: "चालू अनुपात",
        description: "स्टॉक सहित चालू संपत्ति, जल्द चुकाने वाली देनदारी के मुकाबले",
      },
      debtToEquity: {
        label: "ऋण और इक्विटी",
        description: "अपनी हर एक इकाई पूँजी पर कंपनी का कितना कर्ज़ है",
      },
      daysToCollect: {
        label: "ग्राहकों के भुगतान में दिन",
        description: "बिल से पैसे आने तक का औसत समय",
      },
      returnOnEquity: {
        label: "इक्विटी पर रिटर्न",
        description: "मालिकों की पूँजी के अनुपात में लाभ",
      },
      marginsByMonth: {
        label: "हर महीने का मार्जिन",
        description:
          "पिछले बारह महीनों का सकल मार्जिन, शुद्ध मार्जिन और इक्विटी अनुपात",
        month: "महीना",
      },
      postingProblems: {
        label: "एंट्री की गड़बड़ियाँ",
        description: "बिना एंट्री वाले दस्तावेज़ और दस्तावेज़ से मेल न खाती एंट्री",
        missingLines: "गायब जर्नल लाइन",
        invalidLegs: "गलत जर्नल लाइन",
        invoiceLink: "इनवॉइस पोस्टिंग लिंक",
        billLink: "बिल पोस्टिंग लिंक",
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
