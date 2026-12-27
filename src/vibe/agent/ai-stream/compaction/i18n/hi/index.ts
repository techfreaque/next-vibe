import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "चैट छोटी करें",
  description: "पुराने संदेशों का सारांश बनने से पहले चुनें कि क्या करना है।",
  fields: {
    threadId: "चैट आईडी",
    id: "सूचना आईडी",
    save: "चैट छोटी करने से पहले काम की स्थिति सहेजें",
    sent: "चुनाव भेज दिया गया",
  },
  notice: {
    title: "यह चैट अब छोटी होने वाली है",
    body: "पुराने संदेशों की जगह उनका सारांश दिखेगा। आप चाहें तो पहले काम की स्थिति Cortex में सहेज सकते हैं।",
    threshold: "चैट छोटी करने की सीमा: {{tokens}} टोकन",
    change: "सीमा बदलें",
    save: "पहले काम की स्थिति सहेजें",
    shorten: "अभी छोटी करें",
    saveFailed: "काम की स्थिति Cortex में सहेजी नहीं जा सकी। चैट पूरी तरह सुरक्षित है।",
    chooseFailed: "आपका चुनाव भेजा नहीं जा सका। फिर से कोशिश करें।",
  },
  tags: {
    chat: "चैट",
  },
};
