import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "समाचार पत्र लिखें",
  description: "अपने खाते के सत्यापित ईमेल पते पर एक परीक्षण भेजें।",
  subject: "विषय",
  body: "संदेश",
  subjectRequired: "विषय लिखें।",
  subjectTooLong: "विषय को 180 वर्णों तक छोटा करें।",
  bodyRequired: "अपना संदेश लिखें।",
  bodyTooLong: "संदेश को 20,000 वर्णों तक छोटा करें।",
  send: "खुद को परीक्षण भेजें",
  sending: "परीक्षण भेजा जा रहा है…",
  complete: "परीक्षण भेज दिया गया",
  capturedTitle: "परीक्षण इसी सर्वर पर सहेजा गया",
  captured:
    "{{email}} के लिए “{{subject}}” का परीक्षण इसी सर्वर पर सहेजा गया। कोई ईमेल बाहर नहीं गया।",
  sent: "“{{subject}}” का परीक्षण {{email}} पर भेज दिया गया।",
  next: "आपके ग्राहकों को कुछ नहीं भेजा गया। देखें कि समाचार पत्र किसे मिलेगा।",
  recipients: "प्राप्तकर्ता देखें",
  recipient: "प्राप्तकर्ता",
  capturedLabel: "इसी सर्वर पर सहेजा गया",
  failed: "परीक्षण नहीं भेजा जा सका। फिर से कोशिश करें।",
  missingAddress: "परीक्षण भेजने से पहले अपने खाते का ईमेल पता सत्यापित करें।",
  localOnly: "परीक्षण इसी परीक्षण परिवेश में रहेगा। कोई ईमेल बाहर नहीं जाएगा।",
  draftSaved: "मसौदा इस टैब में सहेजा गया।",
  testSubject: "परीक्षण: {{subject}}",
};
