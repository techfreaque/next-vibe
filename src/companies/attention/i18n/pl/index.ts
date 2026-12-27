import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Do zrobienia",
  titleShort: "Do zrobienia",
  description:
    "Otwarte sprawy w Twojej firmie: zaległe faktury, rachunki do zatwierdzenia, operacje bankowe do zaksięgowania i zbliżające się deklaracje.",
  tag: "do zrobienia",
  companyId: {
    label: "Firma",
    description: "Firma, dla której pokazujemy otwarte sprawy",
  },
  response: {
    items: "Otwarte sprawy",
  },
  items: {
    failedPayments: "Nieudane płatności dzisiaj",
    overdueInvoices: "Zaległe faktury od klientów",
    billsToApprove: "Rachunki od dostawców do zatwierdzenia",
    billsToPay: "Zatwierdzone rachunki do zapłaty",
    bankLinesToBook: "Operacje bankowe do zaksięgowania",
    documentsToReview: "Dokumenty od dostawców do sprawdzenia",
    mailBillsToReview: "Rachunki ze skrzynki do sprawdzenia",
    expenseReportsToApprove: "Rozliczenia wydatków do zatwierdzenia",
    draftJournalEntries: "Robocze zapisy księgowe",
    taxFilingsDue: "Deklaracje podatkowe do złożenia",
    unresolvedErrors: "Nierozwiązane błędy",
    openSupportTickets: "Zgłoszenia czekające na odpowiedź",
    subscriptionsCanceledToday: "Subskrypcje anulowane dziś",
  },
  widget: {
    review: "Sprawdź",
    setup: "Pierwsze kroki",
    start: "Zacznij",
    setupSteps: {
      customer: "Dodaj klienta",
      invoice: "Wystaw pierwszą fakturę",
      bank: "Zaimportuj wyciąg bankowy",
    },
    performance: "Firma w liczbach",
    performanceRows: {
      revenue: "Przychody",
      expenses: "Koszty",
      profit: "Zysk netto",
    },
    forecast: "Terminy na najbliższe tygodnie",
    through: "Do {{date}}",
    forecastRows: {
      incoming: "Otwarte faktury",
      outgoing: "Zatwierdzone rachunki",
      tax: "Najbliższa deklaracja podatkowa",
    },
    noneDue: "Brak nadchodzących płatności",
    actions: {
      overdueInvoices: "Sprawdź faktury",
      billsToApprove: "Sprawdź rachunki",
      billsToPay: "Sprawdź płatności",
      bankLinesToBook: "Dopasuj transakcje",
      documentsToReview: "Sprawdź dokumenty",
      mailBillsToReview: "Sprawdź rachunki",
      expenseReportsToApprove: "Sprawdź raporty",
      draftJournalEntries: "Sprawdź zapisy",
      taxFilingsDue: "Otwórz kalendarz",
      unresolvedErrors: "Sprawdź błędy",
      openSupportTickets: "Odpowiedz",
      subscriptionsCanceledToday: "Sprawdź anulowania",
      failedPayments: "Sprawdź płatności",
    },
    empty: "Na teraz nic nie czeka.",
    nextDue: "Najbliższy termin {{date}}",
    open: "Otwórz",
    loading: "Sprawdzamy otwarte sprawy…",
    selectCompany: "Wybierz firmę, żeby zobaczyć jej otwarte sprawy.",
  },
  success: {
    title: "Otwarte sprawy wczytane",
    description: "Wszystko, co wymaga uwagi",
  },
  errors: {
    unauthorized: {
      title: "Brak logowania",
      description: "Najpierw się zaloguj",
    },
    validation: { title: "Błędne dane", description: "Sprawdź wybraną firmę" },
    forbidden: {
      title: "Brak dostępu",
      description: "Nie należysz do tej firmy",
    },
    server: {
      title: "Błąd serwera",
      description: "Nie udało się wczytać otwartych spraw",
    },
    unknown: {
      title: "Nieznany błąd",
      description: "Coś poszło nie tak",
    },
    conflict: { title: "Konflikt", description: "Konflikt danych" },
    network: {
      title: "Błąd sieci",
      description: "Brak połączenia z serwerem",
    },
    notFound: { title: "Nie znaleziono", description: "Nie znaleziono firmy" },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Masz niezapisane zmiany",
    },
  },
};
