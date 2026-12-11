import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Anuluj fakturę od dostawcy",
  titleShort: "Anuluj fakturę",
  description:
    "Wycofaj fakturę, która nie została zatwierdzona, np. wpisaną dwa razy lub do złego zamówienia. Zostaje w archiwum jako anulowana i nie liczy się już jako zafakturowana.",
  billId: "Numer faktury",
  reason: "Powód",
  reasonPlaceholder: "Na przykład: wpisana dwa razy",
  status: "Status",
  voidedAt: "Anulowano",
  cancel: "Wróć",
  confirmTitle: "Anulować tę fakturę?",
  confirm: "Anuluj fakturę",
  viewBill: "Wróć do faktury",
  notVoidable:
    "Anulować można tylko szkice i faktury otrzymane. Zatwierdzone poprawisz korektą od dostawcy.",
  hasPayments:
    "Do tej faktury przypisano już płatność. Najpierw cofnij to przypisanie.",
  success: {
    title: "Faktura anulowana",
    description: "Ilości z zamówienia można znowu zafakturować.",
  },
  errors: {
    unauthorized: {
      title: "Brak logowania",
      description: "Zaloguj się, aby anulować faktury",
    },
    validation: {
      title: "Sprawdź dane",
      description: "Podaj powód, maksymalnie 500 znaków",
    },
    server: {
      title: "Błąd serwera",
      description: "Faktura nie została anulowana. Nic nie zmieniono.",
    },
    unknown: {
      title: "Nieznany błąd",
      description: "Coś poszło nie tak. Nic nie zmieniono.",
    },
    network: {
      title: "Błąd sieci",
      description: "Brak połączenia z serwerem",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Do anulowania potrzebujesz roli księgowej",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Nie znaleziono faktury",
    },
    conflict: {
      title: "Nie można anulować",
      description: "Faktura jest zatwierdzona, opłacona lub już anulowana",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Masz niezapisane zmiany",
    },
  },
  tags: {
    payment: "płatność",
    bill: "faktura",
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
};
