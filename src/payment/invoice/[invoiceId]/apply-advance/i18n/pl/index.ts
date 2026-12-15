import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { payment: "płatność", invoice: "faktura" },
  invoiceId: {
    label: "Faktura",
    description: "Faktura do rozliczenia z zaliczki klienta",
  },
  amount: {
    label: "Kwota do rozliczenia",
    description:
      "Zostaw puste, aby rozliczyć tyle, ile pozwala faktura i zaliczka.",
    placeholder: "0,00",
  },
  appliedAt: { label: "Data", description: "Data księgowania rozliczenia" },
  response: {
    currency: "Waluta",
    openAmount: "Pozostało",
    availableAdvance: "Pozostała zaliczka klienta",
    hasCustomer: "Klient powiązany",
    appliedAmount: "Rozliczono",
  },
  get: {
    title: "Zaliczka klienta",
    titleShort: "Zaliczka",
    description:
      "Otwarta kwota tej faktury i zaliczka, która pozostała klientowi do rozliczenia.",
    success: {
      title: "Wczytano zaliczkę",
      description: "Wczytano zaliczkę klienta",
    },
  },
  post: {
    title: "Rozlicz zaliczkę klienta",
    titleShort: "Rozlicz zaliczkę",
    description:
      "Rozlicz fakturę pieniędzmi, które klient wpłacił z góry albo nadpłacił przy wcześniejszej fakturze.",
    success: {
      title: "Zaliczka rozliczona",
      description: "Faktura została rozliczona z zaliczki klienta",
    },
  },
  errors: {
    requestKeyConflict: "Ten klucz należy już do innego żądania.",
    validation: {
      title: "Sprawdź dane",
      description: "Niektóre pola są niepoprawne",
    },
    network: { title: "Błąd sieci", description: "Sprawdź połączenie" },
    unauthorized: {
      title: "Nie zalogowano",
      description: "Zaloguj się, aby zarządzać fakturami",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Potrzebujesz uprawnień do tej faktury",
    },
    notFound: {
      title: "Nie znaleziono faktury",
      description: "Ta faktura nie istnieje",
    },
    server: {
      title: "Błąd serwera",
      description: "Nie udało się rozliczyć zaliczki",
    },
    unknown: {
      title: "Nieznany błąd",
      description: "Wystąpił nieoczekiwany błąd",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Masz niezapisane zmiany",
    },
    conflict: {
      title: "Nie można rozliczyć faktury",
      description:
        "Zaliczkę rozliczysz tylko z otwartą fakturą, która ma kwotę do zapłaty",
    },
    amountPrecision:
      "Podaj dodatnią kwotę z najwyżej dwoma miejscami po przecinku.",
    ledgerRequired:
      "Zaliczki działają tylko dla faktur przypisanych do księgi firmy.",
    notOpen:
      "Zaliczkę rozliczysz tylko z otwartą fakturą, która ma kwotę do zapłaty.",
    noCustomer: "Faktura nie wskazuje klienta. Najpierw powiąż kontakt.",
    noAdvance: "Ten klient nie ma już zaliczki w tej walucie.",
    moreThanOpen: "Kwota przekracza otwartą kwotę faktury.",
    moreThanAdvance: "Kwota przekracza pozostałą zaliczkę klienta.",
    advanceAccount:
      "Ta firma nie ma aktywnego konta zaliczek otrzymanych. Dodaj konto typu Zaliczki otrzymane od odbiorców.",
    issuancePosting:
      "Faktura musi mieć zaksięgowaną należność, zanim rozliczysz zaliczkę.",
    posting: "Sprawdź datę, otwarty okres księgowy i konta.",
  },
  widget: {
    loading: "Wczytywanie faktury…",
    back: "Wstecz",
    details: "Rozlicz zaliczkę",
    submit: "Rozlicz zaliczkę",
    applied: "Rozliczono {{amount}}. Pozostaje {{open}}.",
    settled: "Faktura rozliczona z zaliczki.",
    open: "Do zapłaty: {{amount}}",
    available: "Pozostała zaliczka: {{amount}}",
    noAdvanceTitle: "Brak zaliczki do rozliczenia",
    noAdvanceMessage:
      "Gdy klient zapłaci więcej niż wynosi faktura, zapisz płatność z opcją pozostawienia nadpłaty jako zaliczki odbiorcy.",
    apply: "Rozlicz zaliczkę",
    viewInvoice: "Otwórz fakturę",
    retry: "Spróbuj ponownie",
  },
  enums: {
    invoiceStatus: {
      draft: "Szkic",
      open: "Otwarta",
      paid: "Opłacona",
      void: "Anulowana",
      uncollectible: "Nieściągalna",
    },
  },
  requestKey: {
    label: "Klucz żądania",
    description:
      "Ten sam klucz pozwala ponowić żądanie bez podwójnego księgowania. Do kolejnego użyj nowego klucza.",
  },
};
