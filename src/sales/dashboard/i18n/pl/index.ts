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
    response: {
      selectedCompanyId: "Firma",
      canWrite: "Może tworzyć oferty i zamówienia",
      openQuoteCount: "Otwarte oferty",
      toDeliverCount: "Do wysłania",
      toInvoiceCount: "Do zafakturowania",
      confirmedThisMonthCount: "Zamówienia w tym miesiącu",
      moneyByCurrency: "Kwoty według waluty",
      salesByMonth: "Sprzedaż w miesiącach tego roku",
      recent: "Najnowsze zamówienia i oferty",
    },
    widget: {
      workQueue: "Zadania sprzedaży",
      invoiceWork: "Zamówienia do zafakturowania: {{count}}",
      invoiceWorkHelp: "Sprawdź zamówienie i wystaw fakturę.",
      reviewOrders: "Sprawdź zamówienia",
      invoices: "Faktury",
      requests: "Zapytania",
      drafts: "Szkice zamówień",
      openRequest: "Otwórz zapytanie",
      allRequests: "Wszystkie zapytania",
      reviewOrder: "Sprawdź zamówienie",
      loading: "Wczytuję sprzedaż...",
      noCompany:
        "Nie należysz jeszcze do żadnej firmy. Załóż własną albo poproś o zaproszenie.",
      kpiOpenQuotes: "Otwarte oferty",
      kpiToDeliver: "Do wysłania",
      kpiToInvoice: "Do zafakturowania",
      kpiConfirmedThisMonth: "Zamówienia w tym miesiącu",
      openQuotesValue: "W ofertach, jeszcze bez zamówienia",
      salesThisMonth: "Sprzedaż w tym miesiącu",
      recent: "Najnowsze zamówienia i oferty",
      noRecent: "Nie masz jeszcze ofert ani zamówień. Zacznij od oferty.",
      colNumber: "Numer",
      colKind: "Rodzaj",
      colCustomer: "Klient",
      colDate: "Data",
      colTotal: "Razem",
      kindQuote: "Oferta",
      kindOrder: "Zamówienie",
      newQuote: "Nowa oferta",
      newOrder: "Nowe zamówienie",
      allOrders: "Wszystkie zamówienia",
      allQuotes: "Wszystkie oferty",
      salesByMonth: "Sprzedaż według miesięcy (ten rok)",
      noSalesThisYear: "W tym roku nie ma jeszcze sprzedaży.",
      colMonth: "Miesiąc",
      colSales: "Sprzedaże",
      allSales: "Cała sprzedaż",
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
