import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "रखरखाव",
  },
  post: {
    title: "स्टोरेज सफ़ाई",
    titleShort: "स्टोरेज सफ़ाई",
    description:
      "हटाए गए खातों और समय-सीमा पार कर चुके मेहमान विज़िटरों की सहेजी फ़ाइलें मिटाता है। सफ़ाई कतार को निपटाता है, कतार खाली हो तो कुछ नहीं करता।",
    container: {
      title: "स्टोरेज सफ़ाई",
      description: "सफ़ाई कतार देखें या चलाएँ",
    },
    fields: {
      auditOwnerIndex: {
        label: "स्वामी सूचकांक की जाँच करें",
        description:
          "स्टोरेज में उन फ़ाइलों को खोजें जिन्हें स्वामी सूचकांक ने कतार में लगी मिटाने की कार्रवाइयों में छोड़ दिया",
      },
      dryRun: {
        label: "ड्राई रन",
        description: "मिलती फ़ाइलें गिनें, मिटाएँ नहीं",
      },
    },
    response: {
      pendingJobs: "लंबित काम",
      completedJobs: "पूरे हुए काम",
      namespacesScanned: "जाँचे गए नेमस्पेस",
      filesMatched: "मिलती फ़ाइलें",
      bytesMatched: "मिलते बाइट",
      filesDeleted: "मिटाई गई फ़ाइलें",
      bytesDeleted: "मिटाए गए बाइट",
      failed: "विफल",
      scanComplete: "स्कैन पूरा",
      executionTimeMs: "चलने का समय (ms)",
    },
    success: {
      title: "सफ़ाई पूरी",
      description: "स्टोरेज सफ़ाई पूरी हुई",
    },
  },
  errors: {
    failed: "स्टोरेज सफ़ाई विफल: {{error}}",
    server: {
      title: "सफ़ाई त्रुटि",
      description: "स्टोरेज सफ़ाई विफल",
    },
  },
  task: {
    auditName: "फ़ाइलें मिटाने की जाँच",
    auditDescription:
      "जाँचें कि कतार में लगी मिटाने की कार्रवाइयों से स्वामी सूचकांक ने कोई फ़ाइल छोड़ी है या नहीं",
    name: "स्टोरेज सफ़ाई",
    description:
      "हटाए गए खातों और समय-सीमा पार मेहमानों की सहेजी फ़ाइलें हर 15 मिनट में मिटाता है",
  },
};
