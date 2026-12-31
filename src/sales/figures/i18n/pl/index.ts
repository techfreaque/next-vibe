import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    commissionWarnings: "Prowizja: co sprawdzić",
    commission: "Zarobiona prowizja",
  },
  tags: {
    sales: "sprzedaż",
  },
  get: {
    title: "Dane sprzedaży",
    titleShort: "Dane",
    description:
      "Otwarte oferty, zamówienia, sprzedaż i dokumenty do załatwienia jako liczby do pulpitów.",
    fields: {
      companyId: {
        label: "Firma",
        description: "Firma, której sprzedaż chcesz zobaczyć.",
      },
      range: "Okres",
      figures: "Tylko te liczby",
    },
    figures: {
      commissionAttribution: "Sprzedaż, z której wynika prowizja",
      commissionSummary: "Prowizja według walut",
      productProfit: {
        label: "Ile zostaje po zakupie",
        unknown:
          "Nie da się jeszcze porównać produktów. Wpisz poniżej brakujące ceny zakupu.",
        description:
          "Zobacz, na czym najwięcej zarabiasz po odjęciu kosztów zakupu. Każda waluta ma własny ranking. Najpierw uwzględniamy zapisane koszty, a brakujące szacujemy z ceny zakupu za jednostkę. Produkty bez wyniku są na końcu. Nie odejmujemy czynszu ani wynagrodzeń.",
        sales: "Sprzedaż bez podatku",
        cost: "Zapisane koszty zakupu",
        missing: "Brak ceny zakupu",
        amount: "Pozostała kwota",
        basis: "Podstawa obliczeń",
        estimated: "Szacunek",
        recorded: "Zapisane koszty",
        foreignCurrency: "Sprzedaż w innej walucie",
        addPrice: "Wpisz cenę zakupu",
        editPrice: "Zmień cenę zakupu",
      },
      productRevenue: {
        label: "Przychód ze sprzedaży przed podatkiem, po korektach",
        description:
          "Ranking produktów w każdej walucie według zaksięgowanych faktur i sprzedaży kasowej w wybranym okresie, po odjęciu korekt i zwrotów. Koszty są pomijane. Korekty bez produktu są osobno.",
        product: "Produkt",
        rank: "Miejsce",
        unallocated: "Korekty bez produktu",
      },
      openQuotes: {
        label: "Otwarte oferty",
      },
      quotedAmount: {
        label: "W ofertach, jeszcze bez zamówienia",
      },
      ordersToShip: {
        label: "Do wysłania",
      },
      ordersToInvoice: {
        label: "Zamówienia sprzedaży do zafakturowania",
      },
      confirmedOrders: {
        label: "Potwierdzone zamówienia sprzedaży",
      },
      soldAmount: {
        label: "Wartość sprzedaży",
      },
      salesByMonth: {
        label: "Sprzedaż według miesięcy",
      },
      requestList: {
        label: "Zapytania klientów",
      },
      draftOrderList: {
        label: "Szkice zamówień sprzedaży",
      },
      orderToInvoiceList: {
        label: "Które zamówienia zafakturować",
      },
      latestDocuments: {
        label: "Najnowsze zamówienia i oferty",
      },
      commission: {
        label: "Prowizja",
        description: "Zarobek handlowców w okresie",
      },
      commissionByPerson: {
        label: "Prowizja według handlowców",
        description: "Sprzedaż i prowizja każdej osoby w okresie",
      },
    },
    columns: {
      salesperson: "Handlowiec",
      number: "Numer",
      kind: "Rodzaj",
      customer: "Klient",
      date: "Data",
      total: "Razem",
      sales: "Sprzedaże",
      request: "Zapytanie",
      stage: "Etap",
      status: "Status",
      value: "Wartość",
    },
    kinds: {
      quote: "Oferta",
      order: "Zamówienie",
    },
    links: {
      quotes: "Wszystkie oferty",
      orders: "Wszystkie zamówienia",
      sales: "Cała sprzedaż",
      requests: "Wszystkie zapytania",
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
