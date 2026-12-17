import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "संचालन की स्थिति",
  description: "खुले प्रोजेक्ट कार्य, कोडिंग एजेंट, कोटा और अनसुलझे लॉग एक साथ देखें।",
  read: "स्थिति देखें",
  instance: "प्रोडक्शन इंस्टेंस",
  instanceDescription:
    "कॉन्फ़िगर किया गया प्रोडक्शन इंस्टेंस इस्तेमाल करने के लिए खाली छोड़ें।",
  refresh: "कोटा अपडेट करें",
  refreshDescription: "कैश में पुराने आँकड़े होने पर नए आँकड़े मँगाएँ।",
  snapshot: "स्थिति",
  tasks: "खुले प्रोजेक्ट कार्य",
  agents: "कोडिंग एजेंट और हाल के नतीजे",
  quota: "सदस्यता का कोटा",
  errors: "अनसुलझे लॉग",
  errorDescription:
    "लॉग की सामग्री लोड किए बिना अनसुलझी त्रुटियों और चेतावनियों के समूह गिनें।",
  open: "खुले समूह",
  recent: "पिछले घंटे में दर्ज",
  unavailable: "उपलब्ध नहीं",
  local: "स्थानीय",
  shown: "{{total}} में से {{shown}} दिखाए गए",
  recommendation: "सुझाया गया स्रोत",
  error: "संचालन का डेटा नहीं पढ़ा जा सका।",
  deploy: "लाइव रिविज़न",
  head: "स्थानीय HEAD",
  deployed: "चल रहा रिविज़न",
  commitsAhead: "डिप्लॉय के बाद के कमिट",
  stale: "पुराना माप",
  started: "शुरू हुआ",
  readOnlyQuery: "केवल पढ़ने की क्वेरी",
  quotaAge: "{{hours}} घंटे पहले का माप",
};
