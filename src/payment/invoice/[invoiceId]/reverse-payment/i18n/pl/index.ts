import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Cofnij wpłatę",
  description:
    "Gdy pieniądze wróciły albo wpłatę wpisano przez pomyłkę. Faktura znów będzie nieopłacona. W księgach zostają oba zapisy.",
  invoiceId: "Numer referencyjny faktury",
  entryId: "Zapis",
  date: "Cofnij z datą",
  reason: "Dlaczego?",
  reasonPlaceholder: "Na przykład: bank zwrócił wpłatę",
  datePlaceholder: "Dzisiaj",
  viewInvoice: "Zobacz fakturę",
  reversal: "Zapis korygujący",
  originalDate: "Zapłacono",
  receiptAmount: "Kwota",
  postingStatus: "Status księgowania",
  viewReversal: "Zobacz zapis korygujący",
  cancel: "Anuluj",
  confirmTitle: "Cofnąć tę wpłatę?",
  confirm: "Cofnij wpłatę",
  success: {
    title: "Wpłata cofnięta",
    description: "Faktura jest znów nieopłacona.",
  },
  noPayments:
    "Na tym dokumencie nie ma zaksięgowanych płatności, które można cofnąć.",
  invalidDate: "Podaj datę od dnia wpłaty do dzisiaj.",
  noPeriod: "Dla tej daty nie ma otwartego okresu księgowego.",
  invalidReceipt: "Tej wpłaty nie można cofnąć dla tej faktury.",
  advanceUsed:
    "Część nadpłaty z tej wpłaty rozliczono już z inną fakturą. Najpierw cofnij to rozliczenie.",
  invalidLines:
    "Zapisane pozycje wpłaty są niepełne lub dotyczą innej waluty albo firmy.",
  errors: {
    unauthorized: {
      title: "Brak autoryzacji",
      description: "Wymagana autoryzacja",
    },
    validation: {
      title: "Błąd walidacji",
      description: "Nieprawidłowe parametry płatności",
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
      description: "Faktura jest już opłacona lub unieważniona",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Są niezapisane zmiany",
    },
  },
  tags: { payment: "payment", invoice: "invoice" },
};
