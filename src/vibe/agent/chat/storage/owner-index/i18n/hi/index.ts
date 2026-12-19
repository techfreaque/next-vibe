import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "रखरखाव",
  },
  post: {
    title: "फ़ाइल मालिक इंडेक्स भरें",
    titleShort: "मालिक इंडेक्स",
    description:
      "सभी सेव की गई फ़ाइलें जाँचता है और लिखता है कि हर फ़ाइल किस अकाउंट या गेस्ट की है। इससे अकाउंट डिलीट होने पर उसकी फ़ाइलें पूरा स्टोरेज जाँचे बिना मिल जाती हैं। ड्राई रन सिर्फ़ बिना रिकॉर्ड वाली फ़ाइलें गिनता है।",
    container: {
      title: "फ़ाइल मालिक इंडेक्स",
      description: "छूटे हुए मालिक रिकॉर्ड गिनें या लिखें",
    },
    fields: {
      dryRun: {
        label: "ड्राई रन",
        description: "बिना मालिक रिकॉर्ड वाली फ़ाइलें गिनें, कुछ न लिखें",
      },
    },
    response: {
      namespacesScanned: "जाँचे गए फ़ोल्डर",
      filesScanned: "जाँची गई फ़ाइलें",
      ownedFiles: "मालिक वाली फ़ाइलें",
      missingRows: "छूटे हुए रिकॉर्ड",
      rowsWritten: "लिखे गए रिकॉर्ड",
      scanComplete: "जाँच पूरी",
      executionTimeMs: "चलने का समय (ms)",
    },
    success: {
      title: "इंडेक्स भर गया",
      description: "मालिक इंडेक्स की जाँच पूरी हुई",
    },
  },
  errors: {
    failed: "मालिक इंडेक्स भरना विफल: {{error}}",
    server: {
      title: "इंडेक्स त्रुटि",
      description: "मालिक इंडेक्स नहीं भरा जा सका",
    },
  },
};
