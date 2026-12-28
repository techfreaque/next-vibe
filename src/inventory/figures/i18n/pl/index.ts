import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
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
        label: "Na stanie",
      },
      productsOutOfStock: {
        label: "Brak w magazynie",
      },
      productsLowOnStock: {
        label: "Niski stan",
      },
      transfersInTransit: {
        label: "Przesunięcia w drodze",
      },
      warehouses: {
        label: "Magazyny",
      },
      stockToWatch: {
        label: "Zapasy do uzupełnienia",
      },
    },
    columns: {
      product: "Produkt",
      warehouse: "Magazyn",
      available: "Dostępne",
    },
    unnamedProduct: "Produkt bez nazwy",
    actions: {
      newOrder: "Nowe zamówienie",
    },
    links: {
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
