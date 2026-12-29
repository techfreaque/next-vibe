import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Księgowość",
  },
  get: {
    title: "Liczby z księgowości",
    titleShort: "Liczby",
    description:
      "Stan kasy i banku, zysk i stan ksiąg jako liczby do pulpitów.",
    fields: {
      companyId: {
        label: "Firma",
        description: "Firma, dla której ładowany jest przegląd",
      },
      range: "Okres",
      figures: "Tylko te liczby",
    },
    figures: {
      cashBalance: {
        label: "Kasa i rachunki bankowe",
        description: "Zaksięgowany stan wszystkich kas i rachunków na dziś",
        lastPosted: "Ostatni zaksięgowany zapis kasowy/bankowy: {{timestamp}}",
      },
      profit: {
        label: "Zysk",
        description: "Przychody minus koszty z zaksięgowanych zapisów, do dziś",
      },
      income: {
        label: "Przychody",
        description: "Zaksięgowane przychody do dziś",
      },
      costs: {
        label: "Koszty",
        description: "Zaksięgowane koszty do dziś",
      },
      resultByMonth: {
        label: "Przychody i koszty według miesięcy",
        description: "Zaksięgowane przychody, koszty i zysk w każdym miesiącu",
      },
      books: {
        label: "Stan ksiąg",
        description:
          "Otwarty dziś okres i zapisy, które czekają na zaksięgowanie",
        currentPeriod: "Bieżący okres",
        noPeriod: "Brak otwartego okresu",
        noPeriodHint: "Otwórz okres księgowy przed księgowaniem zapisów.",
        reviewPeriods: "Sprawdź i zamknij",
        drafts: "Szkice zapisów",
      },
    },
    errors: {
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Wymagane logowanie",
      },
      validation: {
        title: "Błąd walidacji",
        description: "Sprawdź dane wejściowe",
      },
      forbidden: {
        title: "Odmowa dostępu",
        description: "Brak dostępu do tej firmy",
      },
      server: {
        title: "Błąd serwera",
        description: "Nie można załadować przeglądu",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieoczekiwany błąd",
      },
      conflict: {
        title: "Konflikt",
        description: "Konflikt danych",
      },
      network: {
        title: "Błąd sieci",
        description: "Nie można połączyć się z serwerem",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Firma nie istnieje",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Masz niezapisane zmiany",
      },
    },
    success: {
      title: "Sukces",
      description: "Dane pulpitu załadowane",
    },
  },
};
