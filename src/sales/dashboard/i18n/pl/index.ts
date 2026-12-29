import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Sprzedaż",
  tags: {
    sales: "sprzedaż",
    dashboard: "pulpit",
  },
  get: {
    title: "Sprzedaż w skrócie",
    titleShort: "Przegląd",
    description:
      "Otwarte oferty, zamówienia do wysyłki i do zafakturowania oraz sprzedaż w tym miesiącu.",
    companyId: {
      label: "Firma",
      description: "Firma, której sprzedaż chcesz zobaczyć.",
    },
    period: "Okres",
    noCompany:
      "Nie należysz jeszcze do żadnej firmy. Załóż własną albo poproś o zaproszenie.",
    actions: {
      newQuote: "Nowa oferta",
      newOrder: "Nowe zamówienie",
    },
    links: {
      sales: "Cała sprzedaż",
      orders: "Wszystkie zamówienia",
      quotes: "Wszystkie oferty",
      invoices: "Faktury",
    },
    errors: {
      validation: {
        title: "Sprawdź dane",
        description: "Identyfikator firmy jest nieprawidłowy.",
      },
      unauthorized: {
        title: "Najpierw się zaloguj",
        description: "Zaloguj się, żeby zobaczyć swoją sprzedaż.",
      },
      forbidden: {
        title: "Brak dostępu do tej firmy",
        description: "Nie jesteś członkiem tej firmy.",
      },
      conflict: {
        title: "Dane się zmieniły",
        description:
          "Coś zmieniło się w trakcie wczytywania. Odśwież przegląd.",
      },
      server: {
        title: "Nie udało się wczytać sprzedaży",
        description: "Serwer nie wczytał przeglądu. Spróbuj ponownie.",
      },
      unknown: {
        title: "Coś poszło nie tak",
        description: "Nie udało się wczytać przeglądu. Spróbuj ponownie.",
      },
      network: {
        title: "Brak połączenia",
        description: "Sprawdź połączenie z internetem i spróbuj ponownie.",
      },
      notFound: {
        title: "Nie znaleziono firmy",
        description: "Ta firma nie istnieje albo została usunięta.",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Najpierw zapisz albo odrzuć zmiany.",
      },
    },
    success: {
      title: "Przegląd sprzedaży wczytany",
      description: "Twoje bieżące oferty i zamówienia.",
    },
  },
};
