import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    pos: "POS",
  },
  get: {
    title: "Liczby z kas",
    titleShort: "Liczby",
    description: "Sprzedaż, zwroty i otwarte kasy jako liczby do pulpitów.",
    fields: {
      companyId: {
        label: "Firma",
        description: "Firma do wyświetlenia danych pulpitu",
      },
      range: "Okres",
      figures: "Tylko te liczby",
    },
    figures: {
      grossSales: {
        label: "Sprzedaż w kasie przed zwrotami",
      },
      netSales: {
        label: "Sprzedaż w kasie po zwrotach",
        description:
          "Zakończona sprzedaż pomniejszona o zwroty z tego samego okresu",
      },
      refunds: {
        label: "Zwroty w kasie",
      },
      openTills: {
        label: "Otwarte kasy",
      },
      tills: {
        label: "Kasy",
      },
    },
    sales: {
      one: "1 sprzedaż",
      many: "Sprzedaże: {{count}}",
    },
    refunds: {
      one: "1 zwrot",
      many: "Zwroty: {{count}}",
    },
    tillsActive: "Aktywne: {{active}} z {{total}}",
    columns: {
      till: "Kasa",
      location: "Lokalizacja",
      currency: "Waluta",
      expectedCash: "Tyle gotówki powinno być w kasie",
      status: "Status",
    },
    states: {
      selling: "Sprzedaje",
      ready: "Gotowa",
      inactive: "Nieaktywna",
    },
    actions: {
      openRegister: "Rozpocznij sprzedaż",
      reviewShift: "Sprawdź gotówkę",
      closeTill: "Policz gotówkę",
      openTill: "Otwórz kasę",
    },
    links: {
      sales: "Sprzedaż i paragony",
      tills: "Zarządzaj kasami",
    },
    errors: {
      validation: {
        title: "Błąd walidacji",
        description: "Nieprawidłowe parametry żądania",
      },
      network: {
        title: "Błąd sieci",
        description: "Błąd połączenia sieciowego",
      },
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Wymagana autoryzacja",
      },
      forbidden: {
        title: "Zabronione",
        description: "Musisz być członkiem tej firmy",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Firma nie została znaleziona",
      },
      server: {
        title: "Błąd serwera",
        description: "Wystąpił błąd wewnętrzny serwera",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieoczekiwany błąd",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Są niezapisane zmiany",
      },
      conflict: {
        title: "Konflikt",
        description: "Wystąpił konflikt",
      },
    },
    success: {
      title: "Sukces",
      description: "Dane pulpitu załadowane",
    },
  },
};
