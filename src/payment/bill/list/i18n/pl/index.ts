import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  duplicates: {
    scheduled: "Kontrola cykliczna",
    current: "Bieżące wyniki",
    lastScheduled: "Ostatnia kontrola cykliczna {{when}}",
    moreScheduled: "Pełną listę znajdziesz w bieżących wynikach.",
    scheduleDescription: "Sprawdza faktury dostawców pod kątem duplikatów.",
    companiesReviewed: "Sprawdzone firmy",

    report: "Sprawdź duplikaty",
    backToBills: "Wróć do faktur",
    chooseCompany: "Wybierz firmę, której faktury chcesz sprawdzić.",
    matches: "Znalezione faktury",
    empty: "Brak faktur z cechami duplikatu.",
    exact: "Dokładne dopasowanie",
    possible: "Możliwy duplikat",
    sameOriginal: "Identyczny oryginał w archiwum",
    sameReference: "Ten sam dostawca i numer faktury",
    similarReference: "Podobny numer faktury",
    sameAmountAndDate: "Ta sama kwota i zbliżone daty",
    noReference: "Brak numeru faktury",
    reversed: "Zapis wystornowany",
    archived: "Oryginał w archiwum",
    source: {
      manual: "Wprowadzono ręcznie",
      mailbox: "Skrzynka odbiorcza",
      imported: "Import księgowy",
      bank: "Wyciąg bankowy",
      purchaseOrder: "Zamówienie",
      supplierEvidence: "Dokument dostawcy",
    },
    postedConflict:
      "Taka faktura jest już zaksięgowana. Otwórz listę duplikatów, aby porównać dokumenty.",
    previous: "Poprzednia strona",
    next: "Następna strona",
  },
  collection: {
    dateFrom: "Data faktury od",
    dateTo: "Data faktury do",
    needsReview: "Do sprawdzenia",
    dueWeek: "Termin w ciągu 7 dni",
  },
  tags: {
    payment: "płatność",
    bill: "faktura",
    ap: "zobowiązania",
  },
  get: {
    title: "Faktury od dostawców",
    titleShort: "Faktury od dostawców",
    description:
      "Szukaj po numerze faktury, nazwie dostawcy lub identyfikatorze. Filtruj według firmy lub statusu.",
    errors: {
      validation: {
        title: "Błąd walidacji",
        description: "Sprawdź parametry filtrów",
      },
      unauthorized: {
        title: "Nie zalogowano",
        description: "Zaloguj się, aby przeglądać faktury",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Nie jesteś członkiem tej firmy",
      },
      conflict: { title: "Konflikt", description: "Konflikt danych" },
      server: {
        title: "Błąd serwera",
        description: "Nie można załadować faktur",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieoczekiwany błąd",
      },
      network: { title: "Błąd sieci", description: "Sprawdź połączenie" },
      notFound: { title: "Nie znaleziono", description: "Firma nie istnieje" },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Masz niezapisane zmiany",
      },
    },
    success: {
      title: "Faktury załadowane",
      description: "Faktury dostawców pobrane",
    },
    response: {
      totalCount: "Łącznie",
      id: "ID",
      supplierName: "Dostawca",
      billNumber: "Nr faktury",
      billDate: "Data faktury",
      dueDate: "Termin płatności",
      currency: "Waluta",
      billTotal: "Kwota",
      openAmount: "Do zapłaty",
      openShort: "{{amount}} do zapłaty",
      status: "Status",
      createdAt: "Utworzono",
    },
  },
  companyId: {
    label: "Firma",
    description: "Filtruj wg firmy",
    placeholder: "UUID firmy",
  },
  search: {
    label: "Szukaj dokumentów",
    description:
      "Szukaj po numerze faktury, nazwie dostawcy lub identyfikatorze. Filtruj według firmy lub statusu.",
    placeholder: "Numer faktury lub dostawca",
  },
  status: {
    label: "Status",
    description: "Filtruj wg statusu faktury",
    placeholder: "Dowolny status",
  },
  page: { label: "Strona", description: "Numer strony" },
  pageSize: { label: "Na stronie", description: "Wyniki na stronę" },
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
  widget: {
    incomingBills: "Faktury z poczty",
    filters: "Filtry",
    pageCount: "Liczba stron",
    back: "Wróć",
    title: "Faktury od dostawców",
    newBill: "Zarejestruj fakturę",
    loading: "Ładowanie faktur...",
    empty: {
      title: "Brak faktur zakupowych",
      hint: "Zarejestruj fakturę, gdy otrzymasz ją od dostawcy.",
      cta: "Zarejestruj fakturę",
    },
    company: {
      select: "Wybierz firmę",
      selected: "Firma wybrana",
    },
    due: "Termin",
    overdue: "Przeterminowana",
    view: "Podgląd",
  },
};
