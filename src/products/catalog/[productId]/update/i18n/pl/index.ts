import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    productType: {
      service: "Usługa",
      physical: "Towar",
      digital: "Cyfrowy",
    },
  },
  tags: {
    products: "Produkty",
    catalog: "Katalog",
    update: "Aktualizuj",
  },
  patch: {
    title: "Edytuj produkt",
    titleShort: "Edytuj produkt",
    description: "Zaktualizuj pola istniejącego produktu w katalogu.",
    purchasePrice: {
      title: "Cena zakupu",
      label: "Cena zakupu za jednostkę",
      description:
        "Podaj cenę za jednostkę bez podatku. Posłuży do oszacowania brakujących kosztów w rankingu.",
      invalid: "Podaj poprawną cenę zakupu, równą co najmniej zero.",
      currencyChanged:
        "Waluta produktu się zmieniła. Otwórz ponownie zestawienie i wpisz cenę jeszcze raz.",
      save: "Zapisz cenę zakupu",
      saved: "Cena zakupu zapisana",
      next: "Sprawdź nowe wyniki. Uzupełnij ceny zakupu pozostałych produktów, jeśli ich nadal brakuje.",
      back: "Zobacz ranking",
    },
    productId: {
      label: "ID produktu",
      description: "ID produktu do zaktualizowania",
    },
    name: {
      label: "Nazwa produktu",
      description: "Nowa nazwa produktu",
      placeholder: "Pakiet projektowania stron",
    },
    productDescription: {
      label: "Opis",
      description: "Zaktualizowany opis produktu",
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
      description: "Zaktualizowany typ produktu",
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
      description: "Zaktualizowany 3-literowy kod waluty ISO",
      placeholder: "EUR",
    },
    defaultTaxRate: {
      label: "VAT",
      description: "Trafia na nowe oferty i faktury. Jako ułamek: 0,19 dla 19%",
      placeholder: "0,23",
    },
    categoryId: {
      label: "Kategoria",
      description: "Grupuje produkty na listach",
    },
    imageUrl: {
      label: "URL obrazu",
      description: "Zaktualizowany adres URL zdjęcia produktu",
      placeholder: "https://example.com/produkt.jpg",
    },
    isActive: {
      label: "Aktywny",
      description: "Czy produkt jest dostępny w katalogu",
    },
    errors: {
      validation: {
        title: "Błąd walidacji",
        description: "Sprawdź pola i spróbuj ponownie",
      },
      unauthorized: {
        title: "Nie zalogowano",
        description: "Zaloguj się, aby zaktualizować produkt",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Nie masz uprawnień do aktualizacji tego produktu",
      },
      conflict: {
        title: "Konflikt",
        description: "Wystąpił konflikt",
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
        description: "Produkt nie został znaleziony",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Masz niezapisane zmiany",
      },
    },
    success: {
      title: "Produkt zaktualizowany",
      description: "Szczegóły produktu zostały zapisane.",
    },
    response: {
      id: "ID produktu",
      name: "Nazwa produktu",
    },
    widget: {
      save: "Zapisz zmiany",
      catalogCompany: "Firma przypisana do katalogu",
      billingCadence: "Cykl rozliczeniowy",
      oneTime: "Zakup jednorazowy",
      personalCatalog: "Katalog osobisty",
      companyUnavailable: "Nazwa firmy niedostępna",
      couldNotLoad: "Nie udało się wczytać produktu.",
      retry: "Spróbuj ponownie",
      backToList: "Powrót do produktów",
      back: "Wróć",
    },
  },
};
