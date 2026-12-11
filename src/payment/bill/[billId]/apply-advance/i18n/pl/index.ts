import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "płatność",
    bill: "faktura kosztowa",
  },
  billId: {
    label: "Faktura",
    description: "Faktura rozliczana z zaliczki u dostawcy",
  },
  amount: {
    label: "Kwota do rozliczenia",
    description:
      "Zostaw puste, by rozliczyć tyle, ile pozwalają faktura i zaliczka.",
    placeholder: "0,00",
  },
  appliedAt: {
    label: "Data",
    description: "Data księgowania rozliczenia",
  },
  response: {
    currency: "Waluta",
    openAmount: "Pozostało do zapłaty",
    availableAdvance: "Zaliczka u dostawcy",
    hasSupplier: "Dostawca przypisany",
    appliedAmount: "Rozliczono",
  },
  get: {
    title: "Zaliczka u dostawcy",
    titleShort: "Zaliczka",
    description:
      "Kwota otwarta tej faktury i zaliczka, którą dostawca wciąż ma od Ciebie.",
    success: {
      title: "Zaliczka wczytana",
      description: "Zaliczka u dostawcy wczytana",
    },
  },
  post: {
    title: "Rozlicz zaliczkę u dostawcy",
    titleShort: "Rozlicz zaliczkę",
    description:
      "Opłać tę fakturę z pieniędzy wpłaconych dostawcy z góry lub nadpłaconych przy wcześniejszej fakturze.",
    success: {
      title: "Zaliczka rozliczona",
      description: "Faktura została opłacona z zaliczki u dostawcy",
    },
  },
  errors: {
    requestKeyConflict: "Ten klucz należy już do innego żądania.",
    validation: {
      title: "Sprawdź dane",
      description: "Niektóre pola są nieprawidłowe",
    },
    network: {
      title: "Błąd sieci",
      description: "Sprawdź połączenie",
    },
    unauthorized: {
      title: "Nie zalogowano",
      description: "Zaloguj się, aby zarządzać fakturami",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Do rozliczania faktur potrzebujesz roli księgowego",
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
        "Zaliczkę można rozliczyć tylko z zatwierdzoną fakturą z kwotą otwartą",
    },
    amountPrecision:
      "Podaj kwotę dodatnią z najwyżej dwoma miejscami po przecinku.",
    notOpen:
      "Zaliczkę można rozliczyć tylko z zatwierdzoną fakturą z kwotą otwartą.",
    noSupplier: "Ta faktura nie wskazuje dostawcy. Najpierw go dodaj.",
    noAdvance: "Ten dostawca nie ma od Ciebie zaliczki w tej walucie.",
    moreThanOpen: "Kwota przekracza kwotę otwartą faktury.",
    moreThanAdvance: "Kwota przekracza zaliczkę, którą dostawca jeszcze ma.",
    advanceAccount:
      "Firma nie ma aktywnego konta zaliczek dla dostawców. Dodaj konto typu Zaliczki wpłacone dostawcom.",
    approvalPosting:
      "Faktura musi mieć zaksięgowane zobowiązanie, zanim rozliczysz zaliczkę.",
    posting: "Sprawdź datę, otwarty okres księgowy i konta księgowe.",
  },
  widget: {
    loading: "Wczytywanie faktury…",
    back: "Wstecz",
    details: "Rozlicz zaliczkę",
    submit: "Rozlicz zaliczkę",
    applied: "Rozliczono {{amount}}. Pozostało {{open}}.",
    settled: "Faktura opłacona z zaliczki.",
    open: "Otwarte: {{amount}}",
    available: "Pozostała zaliczka: {{amount}}",
    noAdvanceTitle: "Brak zaliczki do rozliczenia",
    noAdvanceMessage:
      "Gdy płacisz dostawcy więcej niż wynosi faktura, zapisz płatność z opcją zachowania nadwyżki jako zaliczki.",
    apply: "Rozlicz zaliczkę",
    viewBill: "Pokaż fakturę",
    retry: "Spróbuj ponownie",
  },
  enums: {
    billStatus: {
      DRAFT: "Szkic",
      RECEIVED: "Otrzymana",
      APPROVED: "Zatwierdzona",
      PAID: "Opłacona",
      DISPUTED: "Sporna",
      VOIDED: "Anulowana",
    },
  },
  requestKey: {
    label: "Klucz żądania",
    description:
      "Ten sam klucz pozwala ponowić żądanie bez podwójnego księgowania. Do kolejnego użyj nowego klucza.",
  },
};
