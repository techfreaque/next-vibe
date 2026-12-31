import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    prepaidMovements: "Ruchy przedpłat według miesięcy",
    prepaidDifference: "Przedpłaty: różnica względem księgi głównej",
    prepaidLedger: "Przedpłaty według księgi głównej",
    stockProductValues: "Wartość zapasów według produktów",
    stockCurrencyTotals: "Wartość zapasów według walut",
  },
  tags: {
    inventory: "Magazyn",
  },
  get: {
    title: "Liczby magazynu",
    titleShort: "Liczby",
    description:
      "Produkty na stanie, na wyczerpaniu i wyprzedane, przesunięcia i magazyny jako liczby do pulpitów.",
    fields: {
      companyId: {
        label: "Firma",
        description: "Firma do wyświetlenia danych pulpitu",
      },
      range: "Okres",
      figures: "Tylko te liczby",
    },
    figures: {
      productsInStock: {
        label: "Produkty na stanie",
      },
      productsOutOfStock: {
        label: "Produkty wyprzedane",
      },
      productsLowOnStock: {
        label: "Produkty na wyczerpaniu",
      },
      transfersInTransit: {
        label: "Przesunięcia w drodze",
      },
      warehouses: {
        label: "Magazyny",
      },
      stockToWatch: {
        label: "Mało lub brak na dziś",
      },
      stockValue: {
        label: "Wartość zapasów",
        description:
          "Koszt zakupu towaru w magazynie, najstarszy wydawany najpierw",
      },
      expiringValue: {
        label: "Wartość z bliskim terminem",
        description: "Koszt partii, które tracą ważność w ciągu 30 dni",
      },
      expiredValue: {
        label: "Wartość przeterminowana",
        description: "Koszt partii po terminie ważności",
      },
      stockByAge: {
        label: "Zapasy według wieku",
        description: "Jak długo towar leży w magazynie",
      },
      prepaidValue: {
        label: "Przedpłaty u dostawców",
        description: "Ile zostało na kontach opłacanych z góry",
      },
      prepaidLow: {
        label: "Salda do doładowania",
        description: "Konta przedpłacone, na których zostało mało lub nic",
      },
      prepaidBalances: {
        label: "Przedpłata według dostawcy",
        description: "Największe saldo na początku",
      },
    },
    columns: {
      reorder: "Ponowne zamówienie",
      supplier: "Dostawca",
      age: "Wiek",
      quantity: "Ilość",
      value: "Wartość",
      product: "Produkt",
      warehouse: "Magazyn",
      available: "Dostępne",
    },
    reorder: {
      noRule: "Brak ustalonego stanu minimalnego",
      covered: "Zapowiedziane dostawy pokryją minimum",
      needed: "Trzeba zamówić",
      inactive: "Produkt nieaktywny",
    },
    unnamedProduct: "Produkt bez nazwy",
    actions: {
      newOrder: "Utwórz zamówienie ręcznie",
    },
    links: {
      valuation: "Wycena zapasów",
      stock: "Stany magazynowe",
      transfers: "Przesunięcia",
      warehouses: "Magazyny",
      reorder: "Co zamówić",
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
