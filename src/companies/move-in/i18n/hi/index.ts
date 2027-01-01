import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "शिफ़्ट करें: अपना डेटा लाएँ",
  titleShort: "शिफ़्ट",
  description:
    "lexoffice, sevdesk या Excel सूची से ग्राहक, सप्लायर और उत्पाद लाएँ। सेव होने से पहले आप हर पंक्ति देखते हैं।",
  company: "कंपनी",
  kind: "फ़ाइल में क्या है?",
  file: "फ़ाइल चुनें",
  fileHint: "CSV या Excel, 2 MB तक। पहली पंक्ति में कॉलम के नाम हों।",
  check: "फ़ाइल जाँचें",
  apply: "अभी सेव करें",
  saved: "{{count}} सेव हुए",
  found: "सेव के लिए तैयार पंक्तियाँ: {{count}}",
  summary: "पहले से मौजूद: {{exists}}. गलती वाली: {{errors}}.",
  ignored: "नहीं लिया गया: {{columns}}",
  history: "पिछले आयात",
  historyDescription: "हर आयात और उसे वापस लेने का तरीका।",
  noHistory: "अभी कुछ आयात नहीं हुआ।",
  undo: "वापस लें",
  undoDescription:
    "इस आयात से बनी चीज़ें हटाता है। जो किसी दस्तावेज़ में लगी हैं, वे आर्काइव होती हैं।",
  undone: "वापस लिया गया",
  undoResult: "हटाए: {{removed}}. उपयोग में होने से आर्काइव: {{kept}}.",
  removed: "हटाए गए",
  kept: "आर्काइव",
  kinds: {
    customers: "ग्राहक",
    suppliers: "सप्लायर",
    products: "उत्पाद",
  },
  statuses: {
    ready: "तैयार",
    created: "सेव",
    exists: "पहले से है",
    error: "गलती",
  },
  rows: {
    noName: "इस पंक्ति में नाम नहीं है।",
    country: 'अज्ञात देश "{{value}}"। कोड लिखें, जैसे DE।',
    price: '"{{value}}" कोई कीमत नहीं है।',
    taxRate: '"{{value}}" कोई कर दर नहीं है।',
    tooLong: "नाम 255 अक्षरों से लंबा है।",
  },
  errors: {
    file: "यह फ़ाइल पढ़ी नहीं जा सकती। 2 MB तक की CSV या Excel फ़ाइल चुनें, पहली पंक्ति में कॉलम नाम हों, जैसे Firma या Name।",
    rows: "फ़ाइल में 1 से {{max}} पंक्तियाँ होनी चाहिए।",
    forbidden: "आप इस कंपनी के लिए आयात नहीं कर सकते।",
    notFound: "यह आयात अब नहीं है।",
    conflict: "यह आयात पहले ही वापस लिया जा चुका है।",
    server: "आयात विफल रहा। और कुछ सेव नहीं हुआ।",
  },
};
