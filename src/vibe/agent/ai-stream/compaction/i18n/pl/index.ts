import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Skróć czat",
  description: "Zdecyduj, co zrobić przed podsumowaniem starszych wiadomości.",
  fields: {
    threadId: "Identyfikator czatu",
    id: "Identyfikator powiadomienia",
    save: "Zapisz stan pracy przed skróceniem",
    sent: "Wysłano wybór",
  },
  notice: {
    title: "Czat zostanie za chwilę skrócony",
    body: "Starsze wiadomości zostaną zastąpione podsumowaniem. Możesz najpierw zapisać stan pracy w Cortex.",
    threshold: "Próg skracania: {{tokens}} tokenów",
    change: "Zmień próg",
    save: "Najpierw zapisz stan pracy",
    shorten: "Skróć teraz",
    saveFailed:
      "Nie udało się zapisać stanu pracy w Cortex. Czat pozostaje bez zmian.",
    chooseFailed: "Nie udało się wysłać wyboru. Spróbuj ponownie.",
  },
  tags: {
    chat: "Czat",
  },
};
