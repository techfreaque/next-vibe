import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  steerUnknown:
    "हो सकता है कि संदेश स्थानीय एजेंट तक पहुँच गया हो। दोबारा भेजने से पहले चैट देखें।",
  steerUnavailable:
    "स्थानीय एजेंट अभी यह संदेश नहीं ले सकता। जवाब पूरा होने तक इंतज़ार करें।",
  steerConflict: "यह आईडी पहले से किसी दूसरे संदेश की है।",
  cancelUnknown:
    "हो सकता है कि रुकने का अनुरोध स्थानीय एजेंट तक पहुँच गया हो। फिर से कोशिश करने से पहले चैट देखें।",
  cancelUnavailable: "जवाब रोकने के लिए स्थानीय एजेंट से संपर्क नहीं हो सका।",
  lost: "स्थानीय एजेंट से कनेक्शन टूट गया। अब तक लिखा गया जवाब सहेज लिया गया है।",
};
