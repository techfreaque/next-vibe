import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  displayValue: "{{label}} · {{value}}",
  title: "परिनियोजन की स्थिति",
  description:
    "सक्रिय संशोधन, लंबित कमिट, परिनियोजन की प्रगति और बुनियादी ब्राउज़र परीक्षणों के सहेजे गए परिणाम दिखाता है।",
  error: "परिनियोजन की स्थिति पढ़ी नहीं जा सकी।",
  head: "स्थानीय HEAD",
  nodes: "प्रोडक्शन नोड",
  activity: "स्थानीय परिनियोजन गतिविधि",
  smoke: "बुनियादी ब्राउज़र परीक्षणों के सहेजे गए परिणाम",
  s1: "S1",
  s2: "S2",
  combined: "दोनों नोड",
  unavailable: "उपलब्ध नहीं",
  pending: "लंबित कमिट",
  target: "लक्षित संशोधन",
  checked: "जाँच का समय",
  passed: "सफल",
  failed: "असफल",
  gate: "परिनियोजन से पहले की जाँच जारी है",
  testsRunning: "GitHub टेस्ट का इंतज़ार है",
  testRun: "GitHub टेस्ट रन",
  push: "इमेज बनाने या भेजने की प्रक्रिया जारी है",
  running: "परिनियोजन जारी है",
  idle: "इस होस्ट पर कोई परिनियोजन प्रक्रिया नहीं मिली",
  smokeRunning: "बुनियादी ब्राउज़र परीक्षण जारी हैं",
};
