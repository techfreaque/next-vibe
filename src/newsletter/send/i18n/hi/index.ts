import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "मंज़ूर किए गए न्यूज़लेटर भेजें",
  description:
    "आपके मंज़ूर किए न्यूज़लेटर बराबर रफ़्तार से, हर पाठक के दिन के समय में भेजता है। यह काम हर मिनट चलता है।",
  dryRun: "सिर्फ़ योजना दिखाएँ",
  dryRunHint: "दिखाता है कि किस घंटे में कितने ईमेल जाएँगे। कुछ नहीं भेजता।",
  maxPerHour: "हर घंटे ज़्यादा से ज़्यादा ईमेल",
  firstHour: "पहले घंटे के ईमेल",
  checkAfter: "इतने ईमेल के बाद बाउंस और शिकायतें जाँचें",
  maxBouncePercent: "इससे ज़्यादा बाउंस पर रोकें (%)",
  maxComplaintPercent: "इससे ज़्यादा शिकायतों पर रोकें (%)",
  sent: "अभी भेजे गए",
  waiting: "बाकी",
  paused: "रोके गए",
  plan: "योजना",
  hour: "घंटा (UTC)",
  active: "प्लान चालू है",
  churned: "पहले प्लान था",
  never: "कभी प्लान नहीं था",
  total: "कुल",
  done: "हो गया।",
  failed: "न्यूज़लेटर नहीं भेजा जा सका। फिर कोशिश करें।",
  pausedTitle: "न्यूज़लेटर रोका गया",
  pausedMail:
    "“{{subject}}” {{sent}} ईमेल के बाद रुका: {{bounced}} बाउंस, {{complained}} शिकायतें। बाकी ईमेल रुके हैं। जारी रखने के लिए “newsletter-send” काम में सीमा बढ़ाएँ।",
};
