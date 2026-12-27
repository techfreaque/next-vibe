import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Whop पर रोके गए भुगतान",
  description: "रोके गए कार्ड भुगतान ढूँढें और उन्हें वसूलें या रद्द करें।",
  dryRun: "केवल पूर्वावलोकन",
  submit: "रोके गए भुगतान जाँचें",
  matched: "लंबित भुगतान",
  handled: "भेजे गए निर्णय",
  overdue: "समय सीमा पार कर चुके भुगतान",
  overdueAlert:
    "Whop पर एक कार्ड भुगतान की मंज़ूरी {{minutes}} मिनट से ज़्यादा समय से लंबित है।",
  error: "Whop पर रोके गए भुगतानों की जाँच नहीं हो सकी।",
};
