import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "रिफंड को सुरक्षा रिफंड के रूप में चिह्नित करें",
  description:
    "भुगतान प्रदाता के डैशबोर्ड से किए गए रिफंड धोखाधड़ी से बचाव के रूप में गिने जाते हैं, ग्राहक रिफंड के रूप में नहीं।",
  payments: "भुगतान ID",
  reason: "आंतरिक कारण",
  save: "सुरक्षा रिफंड चिह्नित करें",
  saved: "रिफंड सुरक्षा रिफंड के रूप में चिह्नित हो गए।",
  marked: "नए चिह्नित",
  alreadyMarked: "पहले से चिह्नित",
  errors: {
    forbidden: "एडमिन एक्सेस ज़रूरी है।",
    missing: "इन भुगतानों के लिए कोई पूरा हुआ रिफंड नहीं मिला।",
    validation: "स्पेस या कॉमा से अलग किए 1 से 50 भुगतान ID और एक कारण दर्ज करें।",
    failed: "रिफंड चिह्नित नहीं हो सके।",
  },
};
