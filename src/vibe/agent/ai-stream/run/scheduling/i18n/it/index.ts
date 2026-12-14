import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Agente in background",
  description:
    "Scegli la conversazione principale, programma un prompt ricorrente o accoda un’attività registrata.",
  setup: "Configurazione",
  setupDescription: "Nel campo action indica main, schedule o job.",
  threadId: "ID conversazione",
  scheduleId: "ID pianificazione",
  executionId: "ID esecuzione",
  failure: "Configurazione non riuscita",
  failureDescription:
    "Controlla i parametri e l’accesso alla conversazione selezionata.",
  saved: "Salvato",
  savedDescription:
    "Le impostazioni dell’agente in background sono state salvate.",
};
