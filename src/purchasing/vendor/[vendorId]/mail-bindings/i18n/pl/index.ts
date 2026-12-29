import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    purchasing: "zakupy",
    mailBindings: "faktury z poczty",
  },
  list: {
    title: "Nadawcy faktur e-mail",
    titleShort: "Nadawcy poczty",
    description:
      "Którzy nadawcy przysyłają faktury tego dostawcy i na jakie konto są księgowane.",
    success: {
      title: "Nadawcy wczytani",
      description: "Lista jest aktualna.",
    },
  },
  add: {
    title: "Dodaj nadawcę",
    titleShort: "Nowy nadawca",
    description:
      "Wskaż, czyje faktury należą do tego dostawcy i gdzie je zaksięgować.",
    success: {
      title: "Nadawca zapisany",
      description:
        "Przy następnym sprawdzeniu skrzynki faktury od tego nadawcy zostaną odczytane.",
    },
  },
  edit: {
    title: "Edytuj nadawcę",
    titleShort: "Edytuj nadawcę",
    description: "Zmień nadawcę, konto księgowe albo sposób tworzenia szkiców.",
    success: {
      title: "Nadawca zaktualizowany",
      description: "Następne sprawdzenie skrzynki użyje nowych ustawień.",
    },
  },
  remove: {
    title: "Usuń nadawcę",
    titleShort: "Usuń",
    description: "Przestań czytać faktury od tego nadawcy dla tego dostawcy.",
    consequence:
      "Utworzone szkice faktur zostają. Nowe maile od tego nadawcy nie będą już czytane dla tego dostawcy.",
    success: {
      title: "Nadawca usunięty",
      description: "Nowe maile od tego nadawcy są pomijane dla tego dostawcy.",
    },
  },
  fields: {
    vendorId: {
      label: "Dostawca",
      description: "Dostawca, którego faktury przychodzą mailem.",
    },
    bindingId: {
      label: "Nadawca",
      description: "Nadawca, którego zmieniasz.",
    },
    sender: {
      label: "Adres nadawcy",
      description:
        "Adres, z którego przychodzą maile z fakturami. Przy przekazanych mailach Twój adres przekierowania.",
      placeholder: "faktury@dostawca.example",
    },
    recipient: {
      label: "Trafia na",
      description:
        "Liczą się tylko maile wysłane na ten adres. Puste pole oznacza dowolny adres skrzynki.",
      placeholder: "faktury@twojafirma.example",
    },
    debitAccountId: {
      label: "Księguj na konto",
      description:
        "Konto kosztowe tych faktur albo konto przedpłat dla doładowań.",
      placeholder: "Wybierz konto",
    },
    nativeCurrency: {
      label: "Waluta faktury",
      description:
        "Waluta dostawcy, gdy dokument jej nie podaje. Puste pole oznacza odczyt z dokumentu.",
      placeholder: "Z dokumentu",
    },
    costDocument: {
      label: "Rodzaj dokumentu",
      description:
        "Potwierdzenia doładowań zwiększają saldo przedpłat, faktury dostawcy idą w koszty. Potrzebne do rozliczenia kosztów dostawców.",
      placeholder: "Nie ustawiono",
    },
    autoDraft: {
      label: "Twórz szkice faktur automatycznie",
      description:
        "Zaplanowane uruchomienia zapisują kompletne faktury jako szkice. Wymaga adresu odbioru, pierwotnego nadawcy i początku tematu.",
    },
    providerSender: {
      label: "Pierwotny nadawca",
      description:
        "Przy przekazanych mailach: adres dostawcy w przekazanej wiadomości.",
      placeholder: "rachunki@dostawca.example",
    },
    providerSubjectPrefix: {
      label: "Temat zaczyna się od",
      description:
        "Automatyczne szkice powstają tylko z maili, których pierwotny temat zaczyna się od tego tekstu.",
      placeholder: "Twoje potwierdzenie od",
    },
    allowAiReview: {
      label: "Zezwól na wspomagany przegląd",
      description:
        "Niepełne dokumenty mogą trafić do wspomaganego przeglądu, zamiast czekać na Ciebie.",
    },
    isActive: {
      label: "Aktywny",
      description: "Nieaktywni nadawcy zostają zapisani, ale nie są czytani.",
    },
    bindings: {
      label: "Nadawcy poczty",
    },
    binding: {
      label: "Nadawca poczty",
    },
    vendorName: {
      label: "Dostawca",
    },
    companyId: {
      label: "Firma",
    },
    canWrite: {
      label: "Może edytować",
    },
    accounts: {
      label: "Konta do księgowania",
    },
  },
  enums: {
    costDocument: {
      prepaidFunding: "Doładowanie przedpłaty",
      supplierExpense: "Koszt dostawcy",
    },
  },
  widget: {
    matchingSection: "Dopasowanie wiadomości",
    bookingSection: "Księgowanie",
    chooseAccount: "Wybierz konto",
    panelTitle: "Faktury mailem",
    panelHint:
      "Maile od tych nadawców są czytane ze skrzynki faktur i zapisywane jako szkice dla tego dostawcy.",
    empty: "Brak nadawcy. Dodaj adres, z którego ten dostawca wysyła faktury.",
    add: "Dodaj nadawcę",
    edit: "Edytuj",
    remove: "Usuń",
    active: "Aktywny",
    inactive: "Nieaktywny",
    anyRecipient: "Dowolny adres",
    automatic: "Szkic automatyczny",
    reviewFirst: "Najpierw przegląd",
    back: "Wstecz",
    cancel: "Anuluj",
    save: "Zapisz nadawcę",
    saveChanges: "Zapisz zmiany",
    loading: "Wczytywanie nadawców",
    loadFailed: "Nie udało się wczytać nadawców",
    retry: "Spróbuj ponownie",
    account: "Konto",
    arrivesAt: "Trafia na",
    mode: "Szkice",
  },
  errors: {
    validation: {
      title: "Sprawdź nadawcę",
      description: "Brakuje co najmniej jednego pola albo jest niepoprawne.",
    },
    network: {
      title: "Problem z połączeniem",
      description: "Serwer nie odpowiada. Spróbuj ponownie.",
    },
    unauthorized: {
      title: "Wymagane logowanie",
      description: "Zaloguj się, aby zarządzać nadawcami.",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Musisz mieć prawo do zarządzania dokumentami tej firmy.",
    },
    notFound: {
      title: "Nie znaleziono nadawcy",
      description: "Ten nadawca nie istnieje albo należy do innej firmy.",
    },
    server: {
      title: "Błąd serwera",
      description: "Nie udało się zapisać nadawcy. Spróbuj ponownie.",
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
      title: "Już ustawione",
      description:
        "Ten dostawca ma już tego nadawcę z tymi samymi ustawieniami.",
    },
    autoDraftIncomplete:
      "Automatyczne szkice wymagają adresu odbioru, pierwotnego nadawcy i początku tematu.",
    accountUnusable:
      "Wybierz aktywne konto kosztowe albo konto przedpłat dla doładowań.",
    vendorNotFound: "Ten dostawca nie istnieje albo należy do innej firmy.",
  },
};
