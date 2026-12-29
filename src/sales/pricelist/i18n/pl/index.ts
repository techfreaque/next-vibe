import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Sprzedaż",
  tags: {
    sales: "sprzedaż",
    pricelist: "cennik",
  },
  fields: {
    companyId: {
      label: "Firma",
      description: "Firma, do której należy ten cennik.",
      placeholder: "Wybierz firmę",
    },
    pricelistId: {
      label: "Cennik",
      description: "Cennik do otwarcia lub zmiany.",
    },
    itemId: {
      label: "Reguła cenowa",
      description: "Reguła cenowa do usunięcia.",
    },
    name: {
      label: "Nazwa",
      description: "Na przykład Hurt albo Klienci VIP.",
      placeholder: "Hurt",
    },
    currency: {
      label: "Waluta",
      description: "Działa tylko dla ofert, zamówień i faktur w tej walucie.",
      placeholder: "PLN",
    },
    isDefault: {
      label: "Domyślny dla firmy",
      description:
        "Obowiązuje klientów bez własnego cennika. Jeden domyślny cennik na walutę.",
    },
    productId: {
      label: "Produkt",
      description: "Zostaw puste, a reguła obejmie wszystkie produkty.",
      placeholder: "Wszystkie produkty",
    },
    minQuantity: {
      label: "Od ilości",
      description: "Reguła działa od tej ilości w pozycji.",
      placeholder: "1",
    },
    fixedPrice: {
      label: "Stała cena jednostkowa",
      description: "Cena netto za sztukę. Podaj ją albo rabat.",
      placeholder: "80,00",
    },
    discountPercent: {
      label: "Rabat od ceny katalogowej (%)",
      description: "Procent zniżki od ceny katalogowej produktu.",
      placeholder: "10",
    },
    validFrom: {
      label: "Ważna od",
      description:
        "Pierwszy dzień obowiązywania reguły. Bez daty działa od razu.",
      placeholder: "Wybierz datę",
    },
    validTo: {
      label: "Ważna do",
      description:
        "Ostatni dzień obowiązywania reguły. Bez daty działa bezterminowo.",
      placeholder: "Wybierz datę",
    },
    sortOrder: {
      label: "Kolejność",
      description:
        "Rozstrzyga między równorzędnymi regułami: niższa liczba wygrywa.",
      placeholder: "0",
    },
  },
  response: {
    id: "ID",
    name: "Nazwa",
    currency: "Waluta",
    isDefault: "Domyślny",
    isActive: "Aktywny",
    itemCount: "Reguły",
    canWrite: "Możesz edytować",
    items: "Reguły cenowe",
    product: "Produkt",
    allProducts: "Wszystkie produkty",
    minQuantity: "Od ilości",
    price: "Cena",
    validity: "Ważność",
    always: "Bezterminowo",
  },
  prices: {
    title: "Ile płaci klient",
    titleShort: "Sprawdź cenę",
    description:
      "Cena, którą dostaje pozycja oferty, zamówienia lub faktury, z cennikiem klienta i rabatami ilościowymi.",
    customer: "Klient",
    customerHint: "Puste = cena bez klienta.",
    items: "Produkty",
    itemsHint: "Produkt i ilość każdej pozycji.",
    quantity: "Ilość",
    none: "Brak ceny",
  },
  list: {
    title: "Cenniki",
    titleShort: "Cenniki",
    description:
      "Ceny dla klientów i ceny ilościowe. Nowe pozycje ofert, zamówień i faktur biorą cenę z cennika klienta.",
    success: {
      title: "Cenniki wczytane",
      description: "Oto cenniki firmy.",
    },
    widget: {
      add: "Nowy cennik",
      empty:
        "Nie masz jeszcze cenników. Pozycje biorą cenę katalogową produktu.",
      defaultBadge: "Domyślny",
    },
  },
  get: {
    title: "Cennik",
    titleShort: "Cennik",
    description: "Reguły cenowe jednego cennika.",
    success: {
      title: "Cennik wczytany",
      description: "Oto cennik i jego reguły.",
    },
    widget: {
      addItem: "Dodaj regułę cenową",
      edit: "Edytuj",
      archive: "Archiwizuj",
      remove: "Usuń",
      noItems: "Brak reguł cenowych.",
      discount: "{{percent}}% taniej niż cena katalogowa",
      fromTo: "od {{from}} do {{to}}",
      from: "od {{date}}",
      until: "do {{date}}",
      archived: "Zarchiwizowany",
    },
  },
  create: {
    title: "Nowy cennik",
    titleShort: "Nowy cennik",
    description: "Nadaj nazwę i wybierz walutę. Reguły cenowe dodasz potem.",
    success: {
      title: "Cennik utworzony",
      description: "Dodaj reguły cenowe, a potem przypisz cennik klientom.",
    },
    widget: {
      openPricelist: "Otwórz cennik",
    },
  },
  update: {
    title: "Edytuj cennik",
    titleShort: "Edytuj",
    description: "Zmień nazwę albo ustaw go jako domyślny dla firmy.",
    success: {
      title: "Cennik zapisany",
      description: "Nowe pozycje korzystają ze zmienionego cennika.",
    },
  },
  archive: {
    title: "Archiwizuj cennik",
    titleShort: "Archiwizuj",
    description: "Nowe pozycje przestaną korzystać z tego cennika.",
    success: {
      title: "Cennik zarchiwizowany",
      description:
        "Nowe pozycje biorą cenę katalogową albo domyślny cennik firmy.",
    },
    widget: {
      consequence:
        "Istniejące oferty, zamówienia i faktury zachowują swoje ceny. Klienci z tym cennikiem przechodzą na domyślny cennik firmy.",
    },
  },
  itemAdd: {
    title: "Dodaj regułę cenową",
    titleShort: "Dodaj regułę",
    description:
      "Stała cena albo rabat od ceny katalogowej, dla jednego produktu lub wszystkich.",
    success: {
      title: "Reguła cenowa dodana",
      description: "Od teraz obowiązuje w nowych pozycjach.",
    },
  },
  itemRemove: {
    title: "Usuń regułę cenową",
    titleShort: "Usuń regułę",
    description: "Usuwa tę regułę z cennika.",
    success: {
      title: "Reguła cenowa usunięta",
      description: "Istniejące dokumenty zachowują swoje ceny.",
    },
    widget: {
      consequence:
        "Istniejące oferty, zamówienia i faktury zachowują swoje ceny.",
    },
  },
  widget: {
    back: "Wstecz",
    cancel: "Anuluj",
    create: "Utwórz",
    save: "Zapisz",
  },
  errors: {
    noCompany: "Nie należysz jeszcze do żadnej firmy.",
    pricelistNotFound: "Ten cennik nie istnieje w tej firmie.",
    itemNotFound: "Ta reguła cenowa nie istnieje w tym cenniku.",
    priceOrDiscount: "Podaj stałą cenę albo rabat, nie oba naraz.",
    validity: "Data końcowa nie może być wcześniejsza niż początkowa.",
    productNotFound: "Ten produkt nie istnieje w tej firmie.",
    archived: "Zarchiwizowanych cenników nie można zmieniać.",
    invalidCurrency: "Ta waluta nie jest obsługiwana.",
    validation: {
      title: "Sprawdź dane",
      description: "Brakuje niektórych wartości albo wykraczają poza zakres.",
    },
    network: {
      title: "Błąd sieci",
      description: "Brak połączenia z serwerem. Spróbuj ponownie.",
    },
    unauthorized: {
      title: "Zaloguj się",
      description: "Zaloguj się, żeby zarządzać cennikami.",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Twoja rola w tej firmie nie pozwala zmieniać cenników.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Ten cennik nie istnieje w tej firmie.",
    },
    server: {
      title: "Błąd serwera",
      description: "Nie udało się przetworzyć cennika.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description: "Coś poszło nie tak. Spróbuj ponownie.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Najpierw zapisz albo odrzuć zmiany.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Ktoś w międzyczasie zmienił cennik. Odśwież i spróbuj jeszcze raz.",
    },
  },
};
