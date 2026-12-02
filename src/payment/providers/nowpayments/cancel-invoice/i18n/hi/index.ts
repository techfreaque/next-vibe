import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "क्रिप्टो चालान रद्द करें",
  action: "चालान रद्द करें",
  description:
    "ऐप में चालान की मियाद खत्म हो जाएगी। मूल लिंक से NOWPayments अब भी रकम पा सकता है। बाद में भुगतान आए, तो रकम वापस करने की संभावना की जाँच करनी होगी।",
  transactionId: "लेनदेन आईडी",
  userId: "खाते की आईडी",
  success: "ऐप में चालान रद्द हो गया",
  error: "चालान रद्द नहीं हो सका",
  unavailable:
    "सिर्फ़ वे लंबित NOWPayments चालान रद्द हो सकते हैं जिनका भुगतान अभी बाकी है।",
  adminRequired: "यह चालान सिर्फ़ एडमिन रद्द कर सकता है।",
  retry: "कुछ देर में फिर कोशिश करें।",
  refundReview:
    "देर से क्रिप्टो भुगतान मिला। रकम वापस करने के लिए NOWPayments से जाँच करें।",
};
