import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    purchasing: "Zakupy",
  },
  get: {
    title: "Liczby zakupów",
    titleShort: "Liczby",
    description:
      "Płatności dla dostawców, otwarte zamówienia i dostawy jako liczby do pulpitów.",
    fields: {
      companyId: {
        label: "Firma",
        description: "Firma do wyświetlenia danych pulpitu",
      },
      range: "Okres",
      figures: "Tylko te liczby",
    },
    figures: {
      paidToSuppliers: {
        label: "Zapłacono dostawcom",
        description: "Płatności bankowe przypisane do dostawcy",
      },
      paymentsWithoutBill: {
        label: "Płatności bez faktury",
        description:
          "Płatności bankowe dla dostawców, do których brakuje faktury",
      },
      topSuppliers: {
        label: "Najwięksi dostawcy",
      },
      draftOrders: {
        label: "Szkice zamówień zakupu",
      },
      confirmedOrders: {
        label: "Potwierdzone zamówienia zakupu",
      },
      ordersToReceive: {
        label: "Czekają na dostawę",
        description:
          "Wysłane lub potwierdzone zamówienia, których towar nie dotarł w całości",
      },
      lateDeliveries: {
        label: "Opóźnione dostawy od dostawców",
      },
      activeSuppliers: {
        label: "Aktywni dostawcy",
      },
      openOrderValue: {
        label: "Towar w drodze, z podatkiem",
        description:
          "To, co ma jeszcze dotrzeć z wysłanych i potwierdzonych zamówień",
      },
      upcomingDeliveries: {
        label: "Najbliższe dostawy",
      },
      supplierPerformanceRanking: "Ranking dostawców",
      supplierPerformanceByMonth: "Ocena dostawców według miesięcy",
      supplierReliability: {
        label: "Rzetelność dostawców",
        description:
          "Dostawy na czas i w komplecie z ostatnich 12 miesięcy, najsłabsi najpierw",
      },
    },
    payments: {
      one: "1 płatność",
      many: "Płatności: {{count}}",
    },
    dueSoon: {
      one: "1 z terminem w ciągu 7 dni",
      many: "{{count}} z terminem w ciągu 7 dni",
    },
    columns: {
      supplier: "Dostawca",
      bills: "Faktury",
      withoutBill: "Bez faktury",
      paid: "Zapłacono",
      billed: "Zafakturowano",
      order: "Zamówienie",
      expected: "Oczekiwana",
      total: "Towar w drodze, z podatkiem",
    },
    late: "Po terminie",
    links: {
      orders: "Wszystkie zamówienia",
      suppliers: "Dostawcy",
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
