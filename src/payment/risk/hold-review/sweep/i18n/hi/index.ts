import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  mail: {
    amountState: "कार्ड पर {{amount}} की आरक्षित रकम: {{state}}।",
    state: "कार्ड पर आरक्षित रकम: {{state}}।",
    failed: "फ़ैसले की पुष्टि नहीं हो सकी",
    age: "आरक्षण की अवधि",
    risk: "जोखिम स्कोर",
    account: "खाता",
    plan: "प्लान",
    why: "वजह",
    needs: "आपकी कार्रवाई चाहिए",
    review: "पेमेंट जोखिम देखें और पता करें कि Whop ने रकम काटी है या अब भी रोक रखी है।",
    done: "और कुछ करने की ज़रूरत नहीं",
    voidNext: "आरक्षण रद्द हुआ। कार्ड से रकम नहीं कटी।",
    handled: "आरक्षण पर कार्रवाई हो चुकी है।",
  },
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
