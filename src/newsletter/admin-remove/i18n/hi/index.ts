import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "न्यूज़लेटर की सदस्यता हटाएँ",
  description: "पता सूची से हटाएँ और कोई सूचना न भेजें।",
  failed: "सदस्यता हटाई नहीं जा सकी।",
  missing: "सदस्यता नहीं मिली।",
  complete: "सदस्यता हटाने की जाँच पूरी हुई।",
  email: "सब्सक्राइबर का ईमेल",
  emailRequired: "सब्सक्राइबर का ईमेल पता डालें।",
  subscriptionId: "सदस्यता आईडी",
  dryRun: "पूर्वावलोकन",
  dryRunHelp: "सदस्यता बदले बिना देखें कि उसे हटाया जा सकता है या नहीं।",
  wouldRemove: "सदस्यता हटाई जाएगी",
  removed: "सदस्यता हटाई गई",
  widget: {
    check: "सदस्यता जाँचें",
    checking: "सदस्यता की जाँच हो रही है…",
    confirm: "सदस्यता रद्द करें",
    cancel: "वापस जाएँ",
    eligible: "इस पते की सदस्यता रद्द की जा सकती है",
    alreadyRemoved: "इस पते की सदस्यता पहले ही रद्द हो चुकी है",
    confirmAddress: "क्या {{email}} की सदस्यता बिना सूचना भेजे रद्द करें?",
    verifyAgain: "सदस्यता रद्द करने से पहले यह पता दोबारा जाँचें।",
  },
};
