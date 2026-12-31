import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    registerTotals: "Sprzedaż według walut",
  },
  category: "Sprzedaż",
  tags: {
    sales: "sprzedaż",
    register: "rejestr sprzedaży",
  },
  enums: {
    channel: {
      website: "Strona",
      pos: "Kasa w sklepie",
      invoice: "Faktura",
    },
    kind: {
      sale: "Sprzedaż",
      refund: "Zwrot",
    },
  },
  list: {
    title: "Cała sprzedaż",
    titleShort: "Cała sprzedaż",
    description:
      "Każda sprzedaż i każdy zwrot na jednej liście: płatności przez stronę, faktury i kasa w sklepie, z datą wpływu pieniędzy.",
    fields: {
      companyId: {
        label: "Firma",
        description: "Firma, której sprzedaż chcesz zobaczyć.",
      },
      search: {
        label: "Szukaj",
        description: "Numer lub nazwa klienta.",
        placeholder: "Numer lub klient",
      },
      channel: {
        label: "Kanał",
        description: "Gdzie doszło do sprzedaży.",
        placeholder: "Wszystkie kanały",
      },
      kind: {
        label: "Rodzaj",
        description: "Sprzedaż lub zwroty.",
        placeholder: "Sprzedaż i zwroty",
      },
      from: { label: "Od", description: "Pierwszy dzień (data faktury)." },
      to: { label: "Do", description: "Ostatni dzień (data faktury)." },
      page: { label: "Strona", description: "Numer strony." },
      pageSize: { label: "Na stronę", description: "Wierszy na stronę." },
    },
    response: {
      total: "Liczba sprzedaży",
      currentPage: "Strona",
      pageSizeApplied: "Na stronę",
      pageCount: "Strony",
      selectedCompanyId: "Firma",
      sales: "Sprzedaż",
      id: "ID",
      source: "Dokument",
      day: "Data",
      number: "Numer",
      customerName: "Klient",
      channel: "Kanał",
      provider: "Operator płatności",
      kind: "Rodzaj",
      currency: "Waluta",
      amount: "Kwota",
      pageTotals: "Sumy na tej stronie",
      totals: "Sumy według walut",
    },
    widget: {
      loading: "Wczytywanie sprzedaży...",
      empty: "Brak sprzedaży w tym okresie.",
      emptyHint:
        "Płatności przez stronę, faktury i sprzedaż w sklepie pojawiają się tu w dniu zapłaty.",
      noMatch: "Żadna sprzedaż nie pasuje do filtrów.",
      count: "{{shown}} z {{total}} sprzedaży",
      previous: "Wstecz",
      next: "Dalej",
      pageOf: "Strona {{page}} z {{pages}}",
      noCustomer: "Bez klienta",
      presetThisYear: "Ten rok",
      presetRefunds: "Zwroty",
      presetWebsite: "Strona",
      all: "Wszystko",
    },
    errors: {
      validation: {
        title: "Sprawdź dane",
        description: "Wartość filtra jest nieprawidłowa.",
      },
      unauthorized: {
        title: "Najpierw się zaloguj",
        description: "Zaloguj się, aby zobaczyć sprzedaż.",
      },
      forbidden: {
        title: "Brak dostępu do tej firmy",
        description: "Nie należysz do tej firmy.",
      },
      conflict: {
        title: "Dane się zmieniły",
        description: "Coś zmieniło się podczas wczytywania. Odśwież listę.",
      },
      server: {
        title: "Nie udało się wczytać sprzedaży",
        description: "Serwer nie wczytał sprzedaży. Spróbuj ponownie.",
      },
      unknown: {
        title: "Coś poszło nie tak",
        description: "Nie udało się wczytać sprzedaży. Spróbuj ponownie.",
      },
      network: {
        title: "Brak połączenia",
        description: "Sprawdź połączenie z internetem i spróbuj ponownie.",
      },
      notFound: {
        title: "Nie znaleziono firmy",
        description: "Ta firma nie istnieje lub została usunięta.",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Najpierw zapisz lub odrzuć zmiany.",
      },
    },
    success: {
      title: "Sprzedaż wczytana",
      description: "Cała sprzedaż i zwroty z okresu.",
    },
  },
};
