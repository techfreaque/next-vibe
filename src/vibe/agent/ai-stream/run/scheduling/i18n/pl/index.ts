import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Agent w tle",
  description:
    "Wybierz główny wątek, zaplanuj cykliczne polecenie albo dodaj zarejestrowane zadanie do kolejki.",
  setup: "Konfiguracja",
  setupDescription: "W polu action wpisz main, schedule lub job.",
  threadId: "Identyfikator wątku",
  scheduleId: "Identyfikator harmonogramu",
  executionId: "Identyfikator wykonania",
  failure: "Nie udało się zapisać ustawień",
  failureDescription: "Sprawdź konfigurację i dostęp do wybranego wątku.",
  saved: "Zapisano",
  savedDescription: "Ustawienia agenta w tle są już zapisane.",
};
