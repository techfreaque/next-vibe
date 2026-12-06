import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Otwórz ponownie okres",
  titleShort: "Otwórz ponownie okres",
  description:
    "Zdejmij blokadę roboczą z okresu, aby znów księgować. Najpierw sprawdź status zamknięcia roku obrotowego.",
  tag: "Okres księgowy",
  periodId: {
    label: "Okres księgowy",
    description: "Wybierz zamknięty okres księgowy.",
    placeholder: "Wybierz okres",
  },
  closedAt: "Czas założenia blokady",
  reason: {
    label: "Powód ponownego otwarcia",
    description: "Zapisz, dlaczego okres ma zostać ponownie otwarty.",
  },
  confirm: {
    label:
      "Sprawdziłem, że blokada jest robocza, a we wszystkich objętych nią latach obrotowych nadal można wprowadzać zmiany.",
    description:
      "Przed potwierdzeniem sprawdź dokumenty zatwierdzenia i złożenia sprawozdań.",
  },
  success: {
    title: "Okres ponownie otwarty",
    description: "Możesz znów księgować. Powód zapisaliśmy w historii okresu.",
  },
  widget: {
    back: "Wstecz",
    loading: "Sprawdzamy okres…",
  },
  history: {
    title: "Ostatnie ponowne otwarcia",
    event: "{{reopenedAt}} UTC · Użytkownik {{actor}}",
  },
  errors: {
    unauthorized: {
      title: "Wymagane logowanie",
      description: "Zaloguj się, aby otworzyć okres ponownie.",
    },
    validation: {
      title: "Brak potwierdzenia",
      description: "Podaj powód i potwierdź, że okres można otworzyć ponownie.",
    },
    forbidden: {
      title: "Brak dostępu",
      description:
        "Okres może ponownie otworzyć administrator lub właściciel firmy.",
    },
    server: {
      title: "Nie udało się otworzyć okresu",
      description: "Spróbuj ponownie albo skontaktuj się z pomocą techniczną.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description: "Ponów próbę otwarcia okresu.",
    },
    conflict: {
      title: "Nie można ponownie otworzyć okresu",
      description:
        "Blokada się zmieniła, zapisano zamknięcie roku lub nie można potwierdzić blokady roboczej. Odśwież okres.",
    },
    network: {
      title: "Utracono połączenie",
      description: "Sprawdź połączenie i spróbuj ponownie.",
    },
    notFound: {
      title: "Okres niedostępny",
      description: "Nie udało się wczytać okresu księgowego.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Powód nie został jeszcze zapisany.",
    },
  },
};
