import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  group: {
    title: "Zmień ceny w grupie",
    category: "Grupa produktów",
    percent: "Zmiana ceny",
    hint: "Wpisz 5, żeby podnieść ceny o 5%. Znak minus je obniży.",
    apply: "Zmień ceny sprzedaży",
    saved: "Zmieniono ceny {{count}} produktów o {{change}}.",
    view: "Zobacz produkty z tej grupy",
    categoryError: "Wybierz grupę, która zawiera produkty tej firmy.",
    percentError:
      "Wpisz wartość procentową większą niż −100 i nie większą niż 1000. Zero niczego nie zmieni.",
    scope:
      "Zmienisz ceny sprzedaży w grupie. Dotychczasowe dokumenty zachowają swoje ceny, a zasady cenników nadal obowiązują.",
    preview: "Sprawdź nowe ceny",
    before: "Obecna cena",
    after: "Nowa cena",
    example: "{{before}} → {{after}}",
  },
  tags: {
    products: "produkty",
  },
  enums: {
    productType: {
      service: "Usługa",
      physical: "Fizyczny",
      digital: "Cyfrowy",
    },
  },
  title: "Edytuj zaznaczone produkty",
  titleShort: "Edytuj produkty",
  description:
    "Ustaw jedno pole w wielu produktach naraz: typ, kategoria, aktywność, jednostka, waluta lub stawka podatku.",
  success: {
    title: "Produkty zaktualizowane",
    description: "Przy każdym zaznaczonym produkcie widać, czy się zmienił.",
  },
  fields: {
    ids: "Produkty",
    type: "Typ",
    categoryId: "Kategoria",
    isActive: "Aktywny",
    isActiveHint:
      "Nieaktywne produkty zostają na dawnych dokumentach, ale nie pojawiają się na nowych.",
    unit: "Jednostka",
    unitPlaceholder: "np. sztuka, godzina, kg",
    currency: "Waluta",
    defaultTaxRate: "Domyślna stawka podatku",
    defaultTaxRateHint: "Jako ułamek: 0,2 oznacza 20 %.",
  },
  response: {
    updated: "Zmienione",
    failed: "Bez zmian",
    results: "Wynik dla każdego produktu",
  },
  errors: {
    noChange: "Wybierz jedno pole do zmiany.",
    validation: {
      title: "Sprawdź wartość",
      description: "Brakuje wartości lub ma zły format.",
    },
    network: {
      title: "Brak połączenia",
      description: "Nie udało się połączyć z serwerem. Spróbuj ponownie.",
    },
    unauthorized: {
      title: "Najpierw się zaloguj",
      description: "Produkty należą do konta.",
    },
    forbidden: {
      title: "Brak uprawnień",
      description: "Zmiana produktów firmy wymaga uprawnień administratora.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Niektóre produkty nie istnieją.",
    },
    server: {
      title: "Błąd serwera",
      description: "Coś poszło nie tak po naszej stronie. Spróbuj ponownie.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description: "Spróbuj ponownie albo odśwież stronę.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Najpierw zapisz lub odrzuć zmiany.",
    },
    conflict: {
      title: "Konflikt",
      description: "Ktoś zmienił to wcześniej. Odśwież i spróbuj ponownie.",
    },
  },
};
