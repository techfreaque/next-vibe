import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Cofnij płatność dla dostawcy",
  description:
    "Zapisz, dlaczego korygujesz tę płatność. Pierwotny zapis zostaje w dzienniku.",
  billId: "Numer faktury",
  entryId: "Numer księgowania płatności",
  date: "Data storna",
  reason: "Powód storna",
  reasonPlaceholder: "Na przykład: bank zwrócił przelew",
  datePlaceholder: "Dziś",
  viewBill: "Pokaż fakturę",
  reversal: "Zapis storna",
  originalDate: "Data płatności",
  paymentAmount: "Kwota płatności",
  postingStatus: "Status księgowania",
  viewReversal: "Pokaż zapis storna",
  cancel: "Anuluj",
  confirmTitle: "Zaksięgować storno tej płatności?",
  confirm: "Zaksięguj storno",
  success: {
    title: "Płatność cofnięta",
    description: "Saldo faktury uwzględnia już storno.",
  },
  noPayments:
    "Na tym dokumencie nie ma zaksięgowanych płatności, które można cofnąć.",
  invalidDate: "Podaj datę od dnia płatności do dziś.",
  noPeriod: "Dla tej daty nie ma otwartego okresu księgowego.",
  invalidPayment: "Tej płatności nie można cofnąć dla tej faktury.",
  advanceUsed:
    "Część nadpłaty z tej płatności rozliczono już z inną fakturą. Najpierw cofnij to rozliczenie.",
  invalidLines:
    "Zapisane linie płatności są niepełne albo należą do innej waluty lub firmy.",
  errors: {
    unauthorized: {
      title: "Brak autoryzacji",
      description: "Wymagane logowanie",
    },
    validation: {
      title: "Błąd walidacji",
      description: "Nieprawidłowe dane storna",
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
      title: "Brak dostępu",
      description: "Do cofania płatności potrzebujesz roli księgowego",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Nie znaleziono faktury",
    },
    conflict: {
      title: "Konflikt",
      description: "Ta płatność jest już cofnięta albo nie można jej cofnąć",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Masz niezapisane zmiany",
    },
  },
  tags: {
    payment: "płatność",
    bill: "faktura kosztowa",
  },
};
