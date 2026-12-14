import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Agent na pozadí",
  description:
    "Vyber hlavné vlákno, naplánuj pravidelné zadanie alebo zaraď registrovanú úlohu do frontu.",
  setup: "Nastavenia",
  setupDescription: "Do poľa action zadaj main, schedule alebo job.",
  threadId: "ID vlákna",
  scheduleId: "ID plánu",
  executionId: "ID vykonania",
  failure: "Nastavenia sa nepodarilo uložiť",
  failureDescription: "Skontroluj nastavenia a prístup k vybranému vláknu.",
  saved: "Uložené",
  savedDescription: "Nastavenia agenta na pozadí sú uložené.",
};
