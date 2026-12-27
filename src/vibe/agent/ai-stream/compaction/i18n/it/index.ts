import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Abbrevia chat",
  description:
    "Scegli cosa fare prima che i messaggi precedenti vengano riassunti.",
  fields: {
    threadId: "ID della chat",
    id: "ID dell’avviso",
    save: "Salva lo stato prima di abbreviare",
    sent: "Scelta inviata",
  },
  notice: {
    title: "Questa chat sta per essere abbreviata",
    body: "I messaggi precedenti saranno sostituiti da un riepilogo. Puoi prima salvare lo stato del lavoro in Cortex.",
    threshold: "Soglia di abbreviazione: {{tokens}} token",
    change: "Cambia soglia",
    save: "Prima salva lo stato",
    shorten: "Abbrevia ora",
    saveFailed:
      "Impossibile salvare lo stato del lavoro in Cortex. La chat è rimasta intatta.",
    chooseFailed: "Non è stato possibile inviare la tua scelta. Riprova.",
  },
  tags: {
    chat: "Chat",
  },
};
