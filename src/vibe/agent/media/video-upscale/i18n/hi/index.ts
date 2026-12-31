import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "वीडियो का रिज़ॉल्यूशन बढ़ाएँ",
  description: "किसी मौजूदा क्लिप का रिज़ॉल्यूशन बढ़ाएँ। शुरू करने से पहले कीमत देखें।",
  source: "मूल वीडियो",
  sourceHelp: "सहेजी गई फ़ाइल का पाथ या वीडियो का सीधा HTTPS लिंक पेस्ट करें।",
  resolution: "नया रिज़ॉल्यूशन",
  credits: "क्रेडिट",
  maxCreditsHelp:
    "मुफ़्त अनुमान के लिए इसे खाली छोड़ें। रिज़ॉल्यूशन बढ़ाने के लिए अनुमान में दिखे क्रेडिट डालें।",
  result: "बेहतर रिज़ॉल्यूशन वाला वीडियो",
  failed: "वीडियो का रिज़ॉल्यूशन नहीं बढ़ सका।",
  unavailable: "इस इंस्टेंस पर वीडियो का रिज़ॉल्यूशन बढ़ाने की सुविधा उपलब्ध नहीं है।",
  sourceFailed:
    "ऐसा वीडियो खोलें जिसे देखने की अनुमति आपके पास हो और जिसका आकार {{limit}} MB तक हो।",
  sourceTooLarge:
    "वीडियो {{size}} MB का है। रिज़ॉल्यूशन बढ़ाने के लिए फ़ाइल {{limit}} MB तक की हो सकती है।",
  invalidClip: "{{seconds}} सेकंड तक का MP4, MOV या WebM वीडियो चुनें।",
  quoteChanged: "नया अनुमान {{credits}} क्रेडिट है। कीमत फिर से देखें।",
  preview: "कीमत देखें",
  confirm: "रिज़ॉल्यूशन बढ़ाएँ",
  running: "वीडियो तैयार हो रहा है…",
  quoted: "अनुमानित खर्च: {{credits}} क्रेडिट",
  charged: "कटे क्रेडिट: {{credits}}",
  download: "वीडियो डाउनलोड करें",
  higherResolution: "मूल वीडियो से ज़्यादा रिज़ॉल्यूशन चुनें।",
  dimensions: "वीडियो का आकार: {{width}} × {{height}}",
  resultUnavailable: "तैयार वीडियो का लिंक उपलब्ध नहीं है।",
};
