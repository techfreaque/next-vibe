import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  eyebrow: "डाउनलोड",
  title: "किसी भी दूसरे ऐप की तरह इंस्टॉल करें।",
  intro:
    "एक डाउनलोड। बाकी काम एक विंडो आपको स्टेप बाय स्टेप करवाती है। न Docker, न कॉन्फ़िग फ़ाइलें, न सिस्टम पासवर्ड।",
  detected: "आपका सिस्टम",
  os: {
    windows: { name: "Windows", meta: "Windows 10 और 11, 64-bit" },
    macos: { name: "macOS", meta: "Apple silicon" },
    linux: { name: "Linux", meta: "AppImage, x86-64" },
  },
  download: "{{os}} के लिए डाउनलोड करें",
  downloadButton: "डाउनलोड करें",
  altBuild: "{{arch}} वर्शन",
  arch: { x64: "Intel", arm64: "ARM" },
  size: "{{size}} MB",
  comingSoon: "जल्द आ रहा है",
  linuxHint: "Linux: इसे प्रोग्राम की तरह चलाने की अनुमति दें, फिर डबल-क्लिक करें।",
  steps: {
    open: {
      title: "इंस्टॉलर खोलें",
      body: "वह फ़ोल्डर चुनें जहाँ आप {{appName}} इंस्टॉल करना चाहते हैं।",
    },
    install: {
      title: "सब कुछ खुद डाउनलोड करता है",
      body: "git, Bun और {{appName}}। आपके यूज़र फ़ोल्डर में, स्क्रीन पर लाइव प्रोग्रेस के साथ।",
    },
    start: {
      title: "साइन इन करें और शुरू",
      body: "यह आपके ब्राउज़र में खुल जाता है। एडमिन लॉगिन बनाइए, अपना AI जोड़िए, बस।",
    },
  },
  footnote: "लगभग 5 GB डिस्क स्पेस, 5 से 15 मिनट।",
  pending:
    "पहले इंस्टॉलर बिल्ड जल्द आ रहे हैं। तब तक नीचे दिया डेवलपर सेटअप तीन कमांड में सब चालू कर देता है।",
  version: "वर्शन {{version}}",
  allReleases: "सभी रिलीज़",
  developers: "डेवलपर सेटअप",
};
