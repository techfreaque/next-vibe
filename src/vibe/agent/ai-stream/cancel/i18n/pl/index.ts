import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  category: "AI",
  tags: {
    streaming: "Streaming",
  },
  post: {
    title: "Anuluj strumień AI",
    titleShort: "Anuluj strumień",
    description: "Anuluj aktywną odpowiedź strumieniową AI",
    container: {
      title: "Anuluj strumień",
      description: "Zatrzymaj aktywny strumień AI dla wątku",
    },
    form: {
      title: "Anuluj strumień",
      description: "Podaj ID wątku, aby anulować jego aktywny strumień",
    },
    threadId: {
      label: "ID wątku",
      description: "ID wątku, którego strumień ma zostać anulowany",
    },
    messageId: {
      label: "ID wiadomości",
      description:
        "Wiadomość, na którą odpowiedź ma zostać zatrzymana, także gdy jeszcze się nie zaczęła",
    },
    runId: {
      label: "ID odpowiedzi",
      description:
        "Zatrzymaj tylko tę odpowiedź. Nowsza odpowiedź w tym samym czacie działa dalej",
    },
    pageLeft: {
      label: "Strona opuszczona",
      description:
        "Strona czatu incognito się zamyka: zatrzymaj odpowiedź, jeśli za chwilę żadna strona nie pokaże tego czatu",
    },
    withdraw: {
      label: "Wycofaj",
      description:
        "Wycofuje wiadomość: jeśli dotrze później, nie zostanie zapisana ani nie dostanie odpowiedzi. Trwające odpowiedzi lecą dalej",
    },
    response: {
      title: "Wynik anulowania",
      description: "Wynik operacji anulowania",
      cancelled: "Czy znaleziono i anulowano aktywny strumień",
    },
    errors: {
      validation: {
        title: "Błąd walidacji",
        description: "Nieprawidłowe dane żądania anulowania",
      },
      network: {
        title: "Błąd sieci",
        description: "Nie można połączyć się z serwerem",
      },
      unauthorized: {
        title: "Nieautoryzowany",
        description: "Wymagana autentykacja do anulowania strumieni",
      },
      forbidden: {
        title: "Zabroniony",
        description: "Możesz anulować tylko własne strumienie",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Nie znaleziono wątku",
      },
      server: {
        title: "Błąd serwera",
        description: "Nie udało się anulować strumienia",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieoczekiwany błąd",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Masz niezapisane zmiany",
      },
      conflict: {
        title: "Konflikt",
        description: "Wystąpił konflikt anulowania",
      },
    },
    success: {
      title: "Strumień anulowany",
      description: "Strumień AI został pomyślnie anulowany",
    },
  },
};
