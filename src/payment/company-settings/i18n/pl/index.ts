import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "platnosci",
    settings: "ustawienia",
  },
  settings: {
    stripeAccountLabelHint: "Notatka dla Ciebie. Klienci jej nie widzą.",
    invalidBic: "BIC {{value}} jest nieprawidłowy. Ma 8 albo 11 znaków.",
    invalidIban:
      "IBAN {{value}} jest nieprawidłowy. Porównaj go z wyciągiem bankowym.",
    noBankHint:
      "Klienci nie wiedzą, dokąd zrobić przelew. Dodaj właściciela rachunku i IBAN.",
    noBankTitle: "Na fakturach nie ma numeru konta",
    title: "Ustawienia płatności",
    titleShort: "Ustawienia",
    description: "Dokąd klienci przelewają pieniądze i czy mogą płacić online.",
    saveTitle: "Zmień ustawienia płatności",
    saveSuccess: "Zapisano",
    loadSuccess: "Ustawienia płatności wczytane",
    bankSection: "Przelew",
    bankAccountHolder: "Właściciel rachunku",
    bankIban: "IBAN",
    bankBic: "BIC / SWIFT",
    stripeSection: "Płatność online",
    stripeEnabled: "Dodawaj link do płatności do każdej faktury",
    stripeAccountLabel: "Nazwa konta płatniczego",
    stripeClearingAccountId: "Konto księgowe dla płatności online",
    autoBookStripePayments: "Księguj płatności online automatycznie",
    onlinePaymentProvider: "Dostawca płatności",
    onlinePaymentsPaused:
      "Nie podłączono dostawcy płatności, więc faktury nie mają linku. Klienci płacą przelewem.",
    recurringSection: "Faktury cykliczne",
    recurringInvoicesEnabled: "Wystawiaj faktury cykliczne same w terminie",
    saveAction: "Zapisz",
    editAction: "Zmień",
    notConfigured: "Nie podano",
    enabledLabel: "Wł.",
    disabledLabel: "Wył.",
    back: "Wstecz",
    openRecurring: "Pokaż wszystkie",
    pickCompany: "Wybierz firmę, aby zobaczyć jej ustawienia płatności",
    retry: "Spróbuj ponownie",
    noBankAction: "Dodaj konto bankowe",
  },
  fields: {
    companyId: "Firma",
  },
  errors: {
    validation: {
      title: "Sprawdź dane",
      description: "Zweryfikuj daty, kwoty i wymagane pola.",
    },
    network: {
      title: "Błąd sieci",
      description: "Sprawdź połączenie i spróbuj ponownie.",
    },
    unauthorized: {
      title: "Wymagane logowanie",
      description: "Zaloguj się, aby zarządzać płatnościami i harmonogramami.",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Twoja rola nie pozwala na tę operację.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Firma, faktura lub harmonogram nie istnieje.",
    },
    server: {
      title: "Operacja nie powiodła się",
      description: "Spróbuj ponownie.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description: "Spróbuj ponownie.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Twoje zmiany pozostają w formularzu.",
    },
    conflict: {
      title: "Akcja zablokowana",
      description: "Sprawdź status faktury lub ustawienia firmy.",
    },
  },
};
