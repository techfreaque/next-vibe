import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    dashboard: "डैशबोर्ड",
  },
  view: {
    period: "अवधि",
    periodOwn: "डिफ़ॉल्ट अवधियाँ",
    periods: {
      today: "आज",
      "this-month": "यह महीना",
      "last-month": "पिछला महीना",
      "this-quarter": "यह तिमाही",
      "this-year": "यह साल",
      "last-year": "पिछला साल",
      "last-30-days": "पिछले 30 दिन",
      "last-12-months": "पिछले 12 महीने",
    },
    readAt: "अपडेट: {{time}}",
    empty: "अभी यहाँ कुछ नहीं है",
    failed: "ये आँकड़े लोड नहीं हो सके।",
    target: "{{target}} में से",
    size: "शुरुआत",
    states: {
      ok: "ठीक है",
      warning: "इसे देखें",
      critical: "अभी कदम उठाएँ",
      unknown: "अज्ञात",
    },
    noBlocks: "यह डैशबोर्ड खाली है",
    noBlocksHint: "वे आँकड़े जोड़ें जिन्हें आप रोज़ देखना चाहते हैं।",
  },
  edit: {
    start: "बदलें",
    done: "हो गया",
    add: "ब्लॉक जोड़ें",
    addTitle: "आप कौन सा आँकड़ा देखना चाहते हैं?",
    search: "आँकड़े खोजें",
    noFigures: "आपकी खोज से कोई आँकड़ा मेल नहीं खाता।",
    undo: "वापस लें",
    reset: "रीसेट करें",
    resetHint: "आपके बदलावों से पहले वाले रूप पर लौटें",
    resetCompany: "पूरी कंपनी के लिए मानक लेआउट",
    share: "पूरी कंपनी के लिए लागू करें",
    shared: "अब पूरी कंपनी को यही रूप दिखता है।",
    companyLayout: "आप अपनी कंपनी का रूप देख रहे हैं।",
    defaultLayout: "आप मानक रूप देख रहे हैं।",
    ownLayout: "आप अपना खुद का रूप देख रहे हैं।",
    drag: "हटाने के लिए खींचें",
    earlier: "{{name}} को आगे ले जाएँ",
    later: "{{name}} को पीछे ले जाएँ",
    remove: "{{name}} हटाएँ",
    settings: "{{name}} की सेटिंग",
    display: "ऐसे दिखाएँ",
    width: "चौड़ाई",
    heading: "शीर्षक",
    period: "अवधि",
    dashboardPeriod: "डैशबोर्ड की अवधि",
    topRows: "पंक्तियाँ",
    allRows: "सभी पंक्तियाँ",
    limit: "मुझे बताएँ जब मान हो",
    noLimit: "कभी नहीं",
    above: "इससे ऊपर",
    below: "इससे नीचे",
    limitValue: "सीमा",
    smooth: "गणना",
    smoothNone: "जैसा है वैसा",
    indicators: {
      average: "पिछले 3 का औसत",
      sum: "पिछले 3 का योग",
      trend: "पिछले 3 का रुझान",
    },
    widths: {
      "3": "एक चौथाई",
      "4": "एक तिहाई",
      "6": "आधा",
      "8": "दो तिहाई",
      "12": "पूरी चौड़ाई",
    },
    displays: {
      tile: "संख्या",
      progress: "प्रगति पट्टी",
      alert: "सूचना",
      bar: "बार",
      line: "रेखा",
      area: "क्षेत्र",
      stacked: "जुड़े हुए बार",
      ranking: "रैंकिंग",
      share: "हिस्सेदारी",
      funnel: "फ़नल",
      heatmap: "हीट मैप",
      list: "सूची",
      table: "तालिका",
    },
  },
  save: {
    title: "डैशबोर्ड का रूप सहेजें",
    titleShort: "रूप सहेजें",
    description:
      "चुनें कि डैशबोर्ड कौन से आँकड़े, किस क्रम और आकार में दिखाए। अपने लिए या पूरी कंपनी के लिए।",
    fields: {
      dashboard: {
        label: "डैशबोर्ड",
        description: "डैशबोर्ड के टूल का नाम, जैसे sales-dashboard.",
      },
      companyId: {
        label: "कंपनी",
        description: "वह कंपनी जिसका यह रूप है।",
      },
      forCompany: {
        label: "पूरी कंपनी के लिए",
        description: "जिनका अपना रूप नहीं है, वे यही देखते हैं।",
      },
      blocks: {
        label: "ब्लॉक",
        description:
          "क्रम से ब्लॉक: स्रोत, दिखाने का तरीका और चौड़ाई। पिछले रूप पर लौटने के लिए खाली छोड़ें।",
      },
      origin: {
        label: "इस्तेमाल में रूप",
      },
    },
    errors: {
      validation: {
        title: "यह ब्लॉक ठीक नहीं बैठता",
        description:
          "ब्लॉक ऐसे आँकड़े का नाम लेता है जो यहाँ नहीं है, या ऐसे तरीके का जो उसके लिए ठीक नहीं।",
      },
      unauthorized: {
        title: "पहले साइन इन करें",
        description: "अपना डैशबोर्ड बदलने के लिए साइन इन करें।",
      },
      forbidden: {
        title: "केवल कंपनी एडमिन के लिए",
        description: "सबके लिए रूप केवल कंपनी का मालिक या एडमिन बदल सकता है।",
      },
      notFound: {
        title: "डैशबोर्ड नहीं मिला",
        description: "इस नाम का कोई डैशबोर्ड नहीं है जिसे आप बदल सकें।",
      },
      conflict: {
        title: "रूप बदल गया",
        description: "इस बीच रूप बदल गया। पेज फिर से लोड करें।",
      },
      network: {
        title: "कनेक्शन नहीं है",
        description: "अपना इंटरनेट कनेक्शन जाँचें और फिर कोशिश करें।",
      },
      server: {
        title: "रूप सहेजा नहीं गया",
        description: "सर्वर आपका रूप सहेज नहीं सका। फिर कोशिश करें।",
      },
      unknown: {
        title: "कुछ गलत हो गया",
        description: "आपका रूप सहेजा नहीं गया। फिर कोशिश करें।",
      },
      unsavedChanges: {
        title: "बिना सहेजे बदलाव",
        description: "पहले अपने बदलाव सहेजें या छोड़ दें।",
      },
    },
    success: {
      title: "रूप सहेजा गया",
      description: "डैशबोर्ड आपके ब्लॉक दिखाता है।",
    },
  },
};
