import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    forecastDays: "दिन-ब-दिन नकद",
    reserveStatus: "नकद रिज़र्व की स्थिति",
  },
  enums: {
    state: {
      ok: "रिज़र्व सुरक्षित है",
      tight: "आगे की अवधि में रिज़र्व टूटेगा",
      short: "आज रिज़र्व से कम",
    },
  },
  tags: {
    cash: "कैश",
    reserve: "कैश रिज़र्व",
  },
  reserve: {
    title: "न्यूनतम कैश रिज़र्व",
    titleShort: "कैश रिज़र्व",
    description:
      "बैंक में कितना पैसा हमेशा रहना चाहिए, और जो बिल आप चुकाने वाले हैं उनके बाद पर्याप्त बचता है या नहीं। आपके बैंक बैलेंस, औसत चालू खर्च और पेमेंट प्लान के आधार पर।",
    success: "कैश रिज़र्व की गणना हो गई",
    show: "गणना करें",
    editPolicy: "नीति बदलें",
    openPlan: "पेमेंट प्लान खोलें",
    ok: "{{date}} तक आप रिज़र्व को छुए बिना {{free}} खर्च कर सकते हैं।",
    tight:
      "{{date}} को बैलेंस रिज़र्व से नीचे चला जाएगा। सबसे निचला स्तर: {{lowest}}। पेमेंट प्लान में बिल आगे खिसकाएँ या रोकें।",
    short:
      "बैंक में {{cash}} है, रिज़र्व के लिए {{required}} चाहिए। बिल रोकें या पैसा जुटाएँ।",
    defaultPolicyTitle: "मानक नीति",
    defaultPolicy:
      "एक महीने का चालू खर्च, प्लान किए गए बिलों पर 10 % मार्जिन, ग्राहकों से मिलने वाली रकम नहीं गिनी जाती। नीति को अपने कारोबार के हिसाब से बदलें।",
    costBasis:
      "{{amount}} प्रति माह (पिछले {{months}} महीने), रिज़र्व {{reserveMonths}} महीने का",
    withBuffer: "{{amount}}, मार्जिन सहित {{buffered}}",
    counted: "{{amount}} बकाया, {{counted}} गिना गया",
    excluded:
      "{{currencies}} वाले बिल इस गणना में शामिल नहीं हैं। सिर्फ़ कंपनी की करेंसी गिनी जाती है।",
    belowReserve: "रिज़र्व से कम",
  },
  policy: {
    title: "कैश रिज़र्व नीति",
    titleShort: "नीति",
    description:
      "कंपनी सुरक्षा के लिए कितना कैश रखती है। न्यूनतम राशि और चालू खर्च के महीनों में से जो बड़ा हो, वही गिना जाता है।",
    success: "नीति सेव हो गई",
    submit: "नीति सेव करें",
    saved:
      "{{months}} महीने का चालू खर्च, कम से कम {{minimum}}, {{days}} दिन आगे तक।",
    reserveSection: "रिज़र्व",
    horizonSection: "आगे की अवधि",
  },
  fields: {
    companyId: "कंपनी",
    currency: "करेंसी",
    horizonEnd: "यहाँ तक देखें",
    policy: "नीति",
    state: "स्थिति",
    cash: "आज बैंक और कैश",
    cashAccounts: "बैंक और कैश खाते",
    monthlyCosts: "चालू खर्च",
    costMonths: "हर महीने का चालू खर्च",
    requiredReserve: "ज़रूरी रिज़र्व",
    plannedPayments: "प्लान किए गए बिल पेमेंट",
    plannedPaymentsBuffered: "मार्जिन सहित प्लान किए गए पेमेंट",
    heldBills: "रोके गए बिल (गिने नहीं गए)",
    receivablesDue: "देय ग्राहक इनवॉइस",
    receivablesCounted: "गिने गए ग्राहक पेमेंट",
    projectedCash: "अंत में कैश",
    lowestBalance: "सबसे कम बैलेंस",
    lowestDate: "सबसे कम इस दिन",
    headroom: "गुंजाइश",
    freeCash: "खर्च के लिए उपलब्ध",
    breachDate: "रिज़र्व से नीचे इस दिन",
    days: "दिन-ब-दिन",
    excludedCurrencies: "अन्य करेंसी",
    date: "तारीख",
    outflow: "बाहर",
    inflow: "अंदर",
    balance: "बैलेंस",
    account: "खाता",
    reserveMonths: "चालू खर्च के महीने",
    reserveMonthsHint:
      "बिना किसी आमदनी के कंपनी कितने महीने अपना चालू खर्च चला सकती है। आम तौर पर 1 से 3।",
    minimumAmount: "न्यूनतम राशि",
    minimumAmountHint: "चालू खर्च चाहे जितना हो, इससे नीचे कभी नहीं।",
    horizonDays: "आगे के दिन",
    horizonDaysHint: "पेमेंट प्लान और ग्राहक इनवॉइस कितने दिन आगे तक देखे जाते हैं।",
    outflowBufferPercent: "बिलों पर मार्जिन (%)",
    outflowBufferPercentHint:
      "उन खर्चों के लिए प्लान किए गए बिल पेमेंट पर अतिरिक्त राशि जिनका बिल अभी नहीं आया।",
    receivablesPercent: "गिने गए ग्राहक पेमेंट (%)",
    receivablesPercentHint:
      "देय ग्राहक इनवॉइस का कितना हिस्सा आप पक्का मानते हैं। 0 का मतलब कुछ नहीं।",
    averageMonths: "औसत के महीने",
    averageMonthsHint: "चालू खर्च का औसत निकालने के लिए पूरे महीने।",
  },
  errors: {
    validation: {
      title: "अपना इनपुट जाँचें",
      description: "कुछ फ़ील्ड खाली हैं या गलत हैं।",
    },
    network: {
      title: "नेटवर्क एरर",
      description: "सर्वर से संपर्क नहीं हो सका। फिर से कोशिश करें।",
    },
    unauthorized: {
      title: "साइन इन ज़रूरी है",
      description: "आगे बढ़ने के लिए साइन इन करें।",
    },
    forbidden: {
      title: "एक्सेस नहीं है",
      description:
        "नीति बदलने के लिए इस कंपनी में अकाउंटेंट, एडमिन या मालिक के अधिकार चाहिए।",
    },
    notFound: {
      title: "नहीं मिला",
      description: "यह कंपनी मौजूद नहीं है।",
    },
    server: {
      title: "कुछ गड़बड़ हो गई",
      description: "गणना नहीं हो पाई। फिर से कोशिश करें।",
    },
    unknown: {
      title: "अनपेक्षित एरर",
      description: "कुछ अनपेक्षित हुआ। फिर से कोशिश करें।",
    },
    unsavedChanges: {
      title: "बदलाव सेव नहीं हुए",
      description: "आपके कुछ बदलाव अभी सेव नहीं हुए हैं।",
    },
    conflict: {
      title: "अभी संभव नहीं",
      description: "डेटा बदल गया है। पेज रीलोड करें और फिर से कोशिश करें।",
    },
  },
};
