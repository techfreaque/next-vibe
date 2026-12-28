import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    assets: "स्थायी परिसंपत्तियाँ",
    lifecycle: "जीवनचक्र बहीखाता",
  },
  eventType: {
    ACQUISITION_POST: "खरीदा",
    TECHNICAL_IMPROVEMENT: "सुधारा या बढ़ाया",
    DISPOSAL_SALE: "बेचा",
    DISPOSAL_SCRAP: "स्क्रैप किया या खो गया",
    LOW_VALUE_EXPENSE: "कम मूल्य वाली संपत्ति का सीधा खर्च",
  },
  lineSide: {
    DEBIT: "डेबिट",
    CREDIT: "क्रेडिट",
  },
  lineRole: {
    ASSET: "स्थायी परिसंपत्ति खाता",
    CLEARING: "अधिग्रहण / समाशोधन खाता",
    ACCUMULATED_DEPRECIATION: "संचित मूल्यह्रास",
    RECEIVABLE_OR_CLEARING: "प्राप्य / समाशोधन",
    DISPOSAL_GAIN: "निपटान पर लाभ",
    DISPOSAL_LOSS: "निपटान पर हानि",
  },
  fields: {
    companyId: "कंपनी",
    assetId: "स्थायी परिसंपत्ति",
    eventType: "क्या हुआ",
    eventDate: "तारीख",
    currency: "मुद्रा",
    amountCents: "सकल राशि (सेंट्स)",
    accumulatedDepreciationCents: "संचित मूल्यह्रास (सेंट्स)",
    proceedsCents: "बिक्री आय (सेंट्स)",
    netBookValueCents: "शुद्ध पुस्तक मूल्य",
    gainOrLossCents: "लाभ / हानि",
    assetAccountId: "संपत्ति खाता",
    clearingAccountId: "भुगतान किस खाते से",
    accumulatedDepAccountId: "पिछले मूल्यह्रास का खाता",
    receivableOrClearingAccountId: "पैसा किस खाते में आया",
    disposalGainAccountId: "लाभ का खाता",
    disposalLossAccountId: "हानि का खाता",
    notes: "टिप्पणियाँ",
    idempotencyKey: "आइडेंपोटेंसी कुंजी",
    journalEntry: "जर्नल प्रविष्टि",
    total: "कुल घटनाएँ",
    events: "जीवनचक्र घटनाएँ",
    idempotentReplay: "आइडेंपोटेंट पुनरावृत्ति",
    purchasePrice: "खरीद मूल्य, कर के बिना",
    improvementCost: "सुधार की लागत, कर के बिना",
    originalPrice: "मूल खरीद मूल्य",
    writtenOff: "अब तक का मूल्यह्रास",
    salePrice: "बिक्री मूल्य, कर के बिना",
  },
  placeholders: {
    notes: "वैकल्पिक संदर्भ, चालान या निपटान टिप्पणी",
    idempotencyKey: "अद्वितीय कुंजी (उदा. asset-acq-2026-001)",
    selectAccount: "खाता चुनें",
    selectAsset: "स्थायी परिसंपत्ति चुनें",
  },
  list: {
    title: "परिसंपत्ति जीवनचक्र जीएल प्रविष्टियाँ",
    titleShort: "जीवनचक्र जीएल",
    description:
      "लिंक की गई सामान्य बही जर्नल प्रविष्टियों के साथ अधिग्रहण, तकनीकी सुधार और निपटान की समीक्षा करें।",
    success: "जीवनचक्र घटनाएँ लोड हुईं",
    back: "वापस",
    postAction: "घटना पोस्ट करें",
    taxPlanAction: "कर मूल्यह्रास अनुसूची",
    allEvents: "सभी घटना प्रकार",
    emptyTitle: "अभी कोई जीवनचक्र प्रविष्टि नहीं",
    emptyDescription:
      "संतुलित जीएल प्रविष्टियाँ बनाने के लिए अधिग्रहण, सुधार, बिक्री या स्क्रैप पोस्ट करें।",
    metrics: {
      totalEvents: "पोस्ट की गई घटनाएँ",
      capitalizedTotal: "पूंजीकृत वृद्धि",
      disposalNetGainLoss: "शुद्ध निपटान लाभ / हानि",
    },
    columns: {
      eventDate: "तिथि",
      asset: "परिसंपत्ति",
      eventType: "घटना",
      amount: "सकल राशि",
      nbv: "शुद्ध मूल्य",
      gainLoss: "लाभ / हानि",
      journalEntry: "जर्नल प्रविष्टि",
    },
  },
  post: {
    noAccounts:
      "लेखा प्रविष्टि के लिए कोई खाता उपलब्ध नहीं है। खाता सूची में एक सक्रिय खाता जोड़ें।",
    title: "संपत्ति की खरीद, बिक्री या निपटान दर्ज करें",
    titleShort: "संपत्ति दर्ज करें",
    description:
      "स्थायी संपत्ति की खरीद, सुधार, बिक्री या स्क्रैप को आपके बहीखाते में दर्ज करता है।",
    success: "दर्ज हो गया",
    submitAction: "दर्ज करें",
    viewListAction: "संपत्ति की सभी प्रविष्टियाँ",
    previewTitle: "यह दर्ज होगा",
    receiptTitle: "दर्ज हो गया",
    replayNotice:
      "यह पहले से दर्ज था। आप पहली प्रविष्टि देख रहे हैं; कुछ भी दो बार दर्ज नहीं हुआ।",
    totalDebit: "कुल डेबिट",
    totalCredit: "कुल क्रेडिट",
    columns: {
      role: "भूमिका",
      account: "खाता",
      side: "पक्ष",
      amount: "राशि",
    },
  },
  errors: {
    validation: {
      title: "अमान्य इनपुट",
      description: "कृपया चयनित खातों, राशियों और विवरणों की जाँच करें।",
    },
    unauthorized: {
      title: "साइन इन आवश्यक",
      description: "परिसंपत्ति जीवनचक्र प्रविष्टियों के लिए साइन इन करें।",
    },
    forbidden: {
      title: "पहुँच अस्वीकृत",
      description: "परिसंपत्ति जीवनचक्र जर्नल पोस्ट करने के लिए अकाउंटेंट भूमिका आवश्यक है।",
    },
    notFound: {
      title: "परिसंपत्ति नहीं मिली",
      description: "चयनित स्थायी परिसंपत्ति इस कंपनी में नहीं मिली।",
    },
    conflict: {
      title: "अवधि बंद या अनुपलब्ध",
      description:
        "घटना तिथि बंद वित्तीय वर्ष में है या कोई खुली लेखा अवधि उपलब्ध नहीं है।",
    },
    server: {
      title: "पोस्टिंग विफल",
      description: "सामान्य बही प्रविष्टि पोस्ट करने में असमर्थ।",
    },
    network: {
      title: "नेटवर्क त्रुटि",
      description: "सर्वर से संपर्क नहीं हो सका। पुनः प्रयास करें।",
    },
    unknown: {
      title: "अप्रत्याशित त्रुटि",
      description: "घटना संसाधित करते समय एक अप्रत्याशित त्रुटि हुई।",
    },
    unsavedChanges: {
      title: "असहेजे गए परिवर्तन",
      description: "आपके पास असहेजे गए प्रविष्टि विवरण हैं।",
    },
    accountsInvalid:
      "सभी चयनित खाते इस कंपनी के सक्रिय और पोस्ट करने योग्य खाते होने चाहिए।",
    invalidAmount: "0 से बड़ी राशि दर्ज करें।",
    invalidAccumulatedDep: "संचित मूल्यह्रास 0 और सकल लागत के बीच होना चाहिए।",
    invalidProceeds: "बिक्री आय 0 या धनात्मक होनी चाहिए।",
    missingClearingAccount:
      "इस घटना प्रकार के लिए अधिग्रहण या समाशोधन खाता आवश्यक है।",
    missingAccumulatedDepAccount: "निपटान के लिए संचित मूल्यह्रास खाता आवश्यक है।",
    missingReceivableAccount:
      "बिक्री निपटान के लिए प्राप्य या समाशोधन खाता आवश्यक है।",
    missingDisposalGainAccount: "बिक्री निपटान के लिए लाभ खाता आवश्यक है।",
    missingDisposalLossAccount: "निपटान के लिए हानि खाता आवश्यक है।",
    unbalancedLines: "गणना की गई जर्नल पंक्तियाँ संतुलित नहीं हैं।",
    lowValueExpensed:
      "यह संपत्ति कम मूल्य वाली मानकर सीधे खर्च में डाली गई है: इसका कोई बही मूल्य नहीं बचा।",
    periodClosed: "बंद वित्तीय वर्ष या बंद लेखा अवधि में पोस्ट नहीं किया जा सकता।",
    journalPostFailed: "सामान्य बही में संतुलित जर्नल प्रविष्टि सहेजने में विफल।",
  },
};
