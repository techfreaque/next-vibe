import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Aktywne reguły",
    titleShort: "Aktywne reguły",
    description:
      "Które przypięte pliki rozmowa naprawdę wczytała, według zapisu jej ostatniej wiadomości. Bez rozmowy: co wczyta następna wiadomość.",
    tags: { cortex: "Cortex" },
    status: { loading: "Sprawdzanie reguł...", done: "Reguły sprawdzone" },
    fields: {
      threadId: {
        label: "Rozmowa",
        description:
          "ID rozmowy. Zostaw puste, aby zobaczyć, co wczyta nowa rozmowa.",
      },
    },
    state: {
      sent: "Te reguły zostały uwzględnione w zapytaniu.",
      next: "Dla tej rozmowy nic jeszcze nie zapisano. To wczyta następna wiadomość.",
      upcoming: "To wczyta następna wiadomość.",
      changed:
        "Od tego czasu przypięte pliki się zmieniły. Następna wiadomość użyje nowego stanu.",
      none: "Brak reguł. Przypnij plik w Cortex, aby był wczytywany w każdej rozmowie.",
      ruleChanged: "Zmienione później",
    },
    response: {
      recordedAt: { content: "Zapisano" },
      fromRecord: { text: "Z zapisu" },
      changed: { text: "Zmienione później" },
      note: { content: "Uwaga" },
      path: { content: "Plik" },
      fits: { text: "Wczytany w całości" },
      chars: { content: "Znaki" },
    },
    submitButton: { label: "Pokaż", loadingText: "Sprawdzanie reguł..." },
    errors: {
      validation: {
        title: "Nieprawidłowa rozmowa",
        description: "To nie jest ID rozmowy",
      },
      network: {
        title: "Brak połączenia",
        description: "Sprawdź połączenie i spróbuj ponownie",
      },
      unauthorized: {
        title: "Najpierw się zaloguj",
        description: "Zaloguj się, aby zobaczyć swoje reguły",
      },
      forbidden: {
        title: "Brak uprawnień",
        description: "Nie możesz zobaczyć tych reguł",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Ta rozmowa nie istnieje",
      },
      server: {
        title: "Nie wczytano",
        description: "Serwer nie mógł wczytać reguł",
      },
      unknown: {
        title: "Nie wczytano",
        description: "Wystąpił nieoczekiwany błąd",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Najpierw zapisz lub odrzuć zmiany",
      },
      conflict: {
        title: "Konflikt",
        description: "Spróbuj ponownie",
      },
    },
    success: {
      title: "Reguły wczytane",
      description: "To są reguły tej rozmowy",
    },
  },
};
