import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  lineShape: {
    positionNumber: "Pozycja",
    positionNumberHelp: "Numer pozycji, na przykład 01.020.",
    section: "Dział",
    sectionHelp: "Dział, pod którym stoi pozycja.",
    unit: "Jednostka",
    unitHelp:
      "Jednostka ilości jako kod UN/ECE: H87 sztuka, HUR godzina, DAY dzień, MTR metr, MTK metr kwadratowy, MTQ metr sześcienny, KGM kg, TNE tona, LTR litr, KMT km, SET komplet, LS ryczałt, C62 jednostka.",
  },
  category: "Rozliczenia",
  tags: {
    payment: "płatność",
    invoice: "faktura",
    lines: "pozycje",
  },
  post: {
    title: "Dodaj pozycję faktury",
    titleShort: "Dodaj linię",
    description: "Dodaj pozycję do faktury w trybie szkicu",
    form: {
      title: "Pozycja faktury",
      description: "Określ pozycję do rozliczenia",
    },
    response: {
      success: "Pozycja dodana",
      message: "Komunikat statusu",
      line: {
        currency: "Waluta",
        title: "Szczegóły pozycji",
        subtitle: "Utworzona pozycja faktury",
        id: "ID pozycji",
        invoiceId: "ID faktury",
        lineDescription: "Opis",
        productId: "ID produktu",
        quantity: "Ilość",
        unitPrice: "Cena jednostkowa",
        taxRate: "Stawka podatku",
        taxAmount: "Kwota podatku",
        lineTotal: "Suma pozycji",
        sortOrder: "Kolejność sortowania",
        createdAt: "Utworzono dnia",
        updatedAt: "Zaktualizowano dnia",
      },
    },
    errors: {
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Wymagana autoryzacja",
      },
      validation: {
        title: "Błąd walidacji",
        description: "Nieprawidłowe parametry pozycji",
      },
      server: {
        title: "Błąd serwera",
        description: "Wystąpił wewnętrzny błąd serwera",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieznany błąd",
      },
      network: {
        title: "Błąd sieci",
        description: "Wystąpił błąd sieci",
      },
      forbidden: {
        title: "Zabronione",
        description: "Dostęp zabroniony",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Faktura nie istnieje",
      },
      conflict: {
        title: "Konflikt",
        description: "Faktura nie jest w trybie szkicu",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Są niezapisane zmiany",
      },
    },
    success: {
      title: "Sukces",
      description: "Pozycja dodana do faktury",
    },
  },
  invoiceId: {
    label: "ID faktury",
    description: "Faktura szkic, do której dodajesz pozycję",
    placeholder: "Wprowadź ID faktury",
  },
  description: {
    label: "Opis",
    description: "Co reprezentuje ta pozycja",
    placeholder: "np. Tworzenie stron – 10 godzin",
  },
  productId: {
    label: "ID produktu",
    description: "Opcjonalne powiązanie z produktem",
    placeholder: "Wprowadź ID produktu",
  },
  quantity: {
    label: "Ilość",
    description: "Liczba jednostek",
    placeholder: "1",
  },
  unitPrice: {
    label: "Cena jednostkowa",
    description:
      "Cena netto za jednostkę. Po wyborze produktu zostaw puste, a cena przyjdzie z cennika klienta.",
    placeholder: "0,00",
  },
  taxRate: {
    label: "Stawka podatku",
    description: "Stawka podatku jako ułamek dziesiętny (np. 0,23 dla 23%)",
    placeholder: "0,00",
  },
  revenueAccountId: {
    label: "Konto przychodów",
    description:
      "Księguje kwotę netto tej pozycji na to konto. Puste pole oznacza domyślne konto przychodów firmy.",
    placeholder: "Domyślne konto przychodów",
  },
  dimensionId: {
    label: "MPK / projekt",
    description:
      "Miejsce powstawania kosztów, projekt lub dział, do którego ta pozycja trafi w rachunku wyników według wymiarów.",
    placeholder: "Bez przypisania",
  },
  widget: {
    accounting: "Dekretacja",
    accountingHint:
      "Opcjonalnie. Wypełnij tylko, gdy pozycja ma trafić na inne konto albo należy do MPK lub projektu.",
    searchProduct: "Szukaj w katalogu produktów",
    searchPlaceholder: "Nazwa lub SKU…",
    searchButton: "Szukaj",
    clearProduct: "Wyczyść",
    noProductResults: "Brak wyników. Wprowadź dane poniżej.",
    orManual: "Lub wpisz ręcznie",
    multiplier: "×",
    taxLabel: "podatek",
    manualTaxRate: "Inna stawka",
    linePreview: "Suma pozycji",
    lineAdded: "Pozycja dodana",
    addAnotherLine: "Dodaj kolejną pozycję",
    viewInvoice: "Wyświetl fakturę",
    submit: "Dodaj pozycję",
  },
};
