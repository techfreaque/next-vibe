import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    productType: {
      service: "Usługa",
      physical: "Towar",
      digital: "Cyfrowy",
    },
  },
  variants: {
    title: "Rozmiary i ceny",
    add: "Dodaj rozmiary",
    name: "Rozmiar",
    price: "Cena za sztukę",
    addMore: "Dodaj kolejny rozmiar",
    remove: "Usuń rozmiar",
    single: "Ustaw jedną cenę",
    nameError: "Nadaj każdemu rozmiarowi inną nazwę.",
    priceError: "Wpisz cenę nie mniejszą niż 0.",
    saved:
      "Zapisano {{count}} rozmiarów z osobnymi cenami. Możesz teraz uzupełnić stan każdego rozmiaru.",
  },
  tags: {
    products: "Produkty",
    catalog: "Katalog",
    create: "Utwórz",
  },
  opening: {
    piece: "szt.",
    quantity: "Stan początkowy",
    warehouse: "Magazyn dla stanu początkowego",
    more: "Więcej danych",
    saved: "W magazynie: {{quantity}}. Produkt został zapisany.",
    viewStock: "Sprawdź stan",
    warehouseError:
      "Wybierz aktywny magazyn swojej firmy dla stanu początkowego.",
    quantityError:
      "Wpisz ilość od 0 z maksymalnie czterema miejscami po przecinku.",
    priceHint: "Za sztukę, bez podatku",
    nameExample: "np. Kubek ceramiczny",
  },
  post: {
    title: "Nowy produkt",
    titleShort: "Nowy produkt",
    description: "Dodaj produkt lub usługę do swojego katalogu.",
    name: {
      label: "Nazwa produktu",
      description: "Nazwa produktu lub usługi",
      placeholder: "Pakiet projektowania stron",
    },
    productDescription: {
      label: "Opis",
      description: "Krótki opis zakresu produktu lub usługi",
      placeholder: "Pełny projekt strony internetowej do 5 podstron",
    },
    sku: {
      label: "Numer artykułu",
      description: "Własny numer tego produktu",
      placeholder: "WD-001",
    },
    ean: {
      label: "EAN",
      description: "Numer kodu kreskowego na artykule (EAN/GTIN)",
      placeholder: "4012345678901",
    },
    type: {
      label: "Typ produktu",
      description: "Usługa, towar fizyczny lub produkt cyfrowy",
      placeholder: "Wybierz typ",
    },
    unit: {
      label: "Jednostka",
      description: "Czego dotyczy cena: godzina, sztuka, licencja",
      placeholder: "godzina",
    },
    basePrice: {
      label: "Cena netto",
      description: "Bez VAT, za jednostkę",
      placeholder: "150,00",
    },
    currency: {
      label: "Waluta",
      description: "3-literowy kod waluty ISO",
      placeholder: "EUR",
    },
    defaultTaxRate: {
      label: "VAT",
      description: "Trafia na nowe oferty i faktury. Jako ułamek: 0,19 dla 19%",
      placeholder: "0,23",
    },
    companyId: {
      label: "Firma",
      description: "Przypisz produkt do firmy",
    },
    categoryId: {
      label: "Kategoria",
      description: "Grupuje produkty na listach",
    },
    imageUrl: {
      label: "URL obrazu",
      description: "Adres URL do zdjęcia produktu",
      placeholder: "https://example.com/produkt.jpg",
    },
    isSubscription: {
      label: "Produkt subskrypcyjny",
      description: "Klienci są rozliczani cyklicznie",
    },
    billingInterval: {
      label: "Okres rozliczeniowy",
      description: "Jak często klienci są obciążani",
      placeholder: "Wybierz okres",
      monthly: "Miesięcznie",
      yearly: "Rocznie",
    },
    errors: {
      validation: {
        title: "Błąd walidacji",
        description: "Sprawdź pola formularza i spróbuj ponownie",
      },
      unauthorized: {
        title: "Nie zalogowano",
        description: "Zaloguj się, aby utworzyć produkt",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Nie masz uprawnień do tworzenia tego produktu",
      },
      conflict: {
        title: "Już istnieje",
        description: "Produkt z tym SKU już istnieje",
      },
      server: {
        title: "Błąd serwera",
        description: "Coś poszło nie tak. Spróbuj ponownie.",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieoczekiwany błąd",
      },
      network: {
        title: "Błąd sieci",
        description: "Sprawdź połączenie i spróbuj ponownie",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Zasób nie został znaleziony",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Masz niezapisane zmiany",
      },
    },
    success: {
      title: "Produkt utworzony",
      description: "Twój produkt jest teraz w katalogu.",
    },
    response: {
      id: "ID produktu",
      name: "Nazwa produktu",
    },
    widget: {
      save: "Zapisz produkt",
      otherRate: "Inna stawka",
      viewProduct: "Zobacz produkt",
      backToList: "Powrót do produktów",
      back: "Wróć",
    },
  },
};
