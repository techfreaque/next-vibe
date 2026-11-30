import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "रखरखाव",
  },
  post: {
    title: "निष्क्रिय लीड सफ़ाई",
    titleShort: "लीड सफ़ाई",
    description:
      "जो विज़िटर 12 महीने से निष्क्रिय हैं और जिनका कभी खाता नहीं बना, उनका डेटा (IP, यूज़र एजेंट, डिवाइस) और सेशन हटाता है। न्यूज़लेटर सब्सक्राइबर, पेड क्रेडिट, CRM संपर्क और प्रकाशित सामग्री हमेशा रखी जाती है।",
    container: {
      title: "निष्क्रिय लीड सफ़ाई",
      description: "तय सफ़ाई का पूर्वावलोकन",
    },
    fields: {
      batchSize: {
        label: "अधिकतम हटाव",
        description: "एक रन में हटने वाली लीड की ऊपरी सीमा। बाकी अगले रन में।",
      },
      dryRun: {
        label: "ड्राई रन",
        description: "योग्य लीड गिनें, कुछ भी न हटाएँ",
      },
    },
    response: {
      cutoff: "कटऑफ़",
      leadsScanned: "जाँची गई लीड",
      eligibleLeads: "हटाने योग्य लीड",
      leadsDeleted: "हटाई गई लीड",
      sessionsDeleted: "हटाए गए सेशन",
      relatedRowsDeleted: "हटाई गई संबंधित पंक्तियाँ",
      skippedAccountLinked: "रखी गई: खाते से जुड़ी",
      skippedNotGuest: "रखी गई: सामान्य विज़िटर रिकॉर्ड नहीं",
      skippedNewsletter: "रखी गई: न्यूज़लेटर सब्सक्राइबर",
      skippedPaidCredits: "रखी गई: पेड क्रेडिट",
      skippedCrm: "रखी गई: CRM संपर्क",
      skippedPublished: "रखी गई: प्रकाशित सामग्री",
      skippedRecentActivity: "रखी गई: पिछले 12 महीनों में सक्रिय",
      skippedComponentTooLarge: "रखी गई: लीड समूह बहुत बड़ा",
      skippedChanged: "रखी गई: रन के दौरान बदली",
      deferred: "अगले रन के लिए टाली गई",
      failed: "विफल",
      scanComplete: "जाँच पूरी",
      executionTimeMs: "रन समय (ms)",
    },
    success: {
      title: "सफ़ाई पूरी",
      description: "लीड जाँच पूरी हुई",
    },
  },
  errors: {
    scheduledOnly: "केवल प्रोडक्शन का तय क्रॉन जॉब ही लीड हटा सकता है।",
    failed: "लीड सफ़ाई विफल: {{error}}",
    server: {
      title: "सफ़ाई त्रुटि",
      description: "लीड सफ़ाई विफल",
    },
  },
  task: {
    name: "निष्क्रिय लीड सफ़ाई",
    description: "12 महीने से निष्क्रिय और बिना खाते वाले विज़िटर डेटा को रोज़ हटाना",
  },
};
