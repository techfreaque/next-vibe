import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Zamknij okres",
    titleShort: "Zamknij okres",
    description:
      "Zamyka okres rozliczeniowy po zaksięgowaniu lub usunięciu wszystkich szkiców zapisów.",
    periodId: {
      label: "Okres rozliczeniowy",
      description: "Wybierz otwarty okres do zamknięcia",
      placeholder: "Wybierz okres",
    },
    errors: {
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Wymagane logowanie",
      },
      validation: {
        title: "Błąd walidacji",
        description: "Wybierz poprawny okres rozliczeniowy",
      },
      forbidden: {
        title: "Brak uprawnień",
        description: "Zamknięcie okresu wymaga roli księgowego",
      },
      server: {
        title: "Błąd serwera",
        description: "Nie udało się zamknąć okresu",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieoczekiwany błąd",
      },
      conflict: {
        title: "Istnieją szkice zapisów",
        description:
          "Wszystkie zapisy w dzienniku muszą zostać zaksięgowane przed zamknięciem",
      },
      network: {
        title: "Błąd sieci",
        description: "Nie udało się połączyć z serwerem",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Nie znaleziono okresu rozliczeniowego",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Masz niezapisane zmiany",
      },
    },
    success: {
      title: "Okres zamknięty",
      description: "Okres rozliczeniowy został zamknięty",
    },
    widget: {
      closeNamed: "Zamknij {{name}}",
      draftCount: "Szkice w dzienniku",
      reviewDrafts: "Sprawdź szkice",
      checkingPeriod: "Sprawdzanie danych okresu…",
      checkingDrafts: "Sprawdzanie szkiców w dzienniku…",
      previewFailed: "Nie udało się wczytać danych okresu",
      draftCheckFailed: "Nie udało się zweryfikować szkiców w dzienniku",
      alreadyClosedTitle: "Okres jest już zamknięty",
      alreadyClosedMessage:
        "Ten okres rozliczeniowy został już zamknięty. Nie wymaga dalszych działań.",
      notOpenTitle: "Nie można zamknąć okresu",
      notOpenMessage:
        "Zamknąć można tylko otwarty okres rozliczeniowy. Zablokowanego okresu nie można zamknąć ponownie.",
      draftsBlocking:
        "W tym okresie pozostaje {{count}} szkiców w dzienniku. Zaksięguj je lub usuń przed zamknięciem.",
      unbalancedWarning:
        "Zaksięgowane obroty Winien i Ma w tym okresie nie bilansują się. Sprawdź zestawienie obrotów i sald oraz przegląd księgowań przed zamknięciem.",
      closedLabel: "Zamknięty",
      failedLabel: "Niepowodzenie",
      confirmTitle: "Zamknąć okres rozliczeniowy?",
      confirmDescription:
        "Po zamknięciu nie można księgować nowych zapisów do czasu ponownego otwarcia okresu przez uprawnionego administratora.",
      confirmButton: "Tak, zamknij okres",
      cancelButton: "Anuluj",
    },
  },
  title: "Zamknij okres",
  description: "Zamknij okres rozliczeniowy",
  category: "Plan kont",
  tag: "Okres",
};
