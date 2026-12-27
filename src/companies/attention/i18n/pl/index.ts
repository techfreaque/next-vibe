import type { translations as enTranslations } from "../en";

/** Labels for a count: one, a few (Slavic plural) and many. */
const itemsOne = {
  overdueInvoices: "Zaległa faktura od klienta",
  billsToApprove: "Rachunek od dostawcy do zatwierdzenia",
  billsToPay: "Zatwierdzony rachunek do zapłaty",
  bankLinesToBook: "Operacja bankowa do zaksięgowania",
  documentsToReview: "Dokument od dostawcy do sprawdzenia",
  mailBillsToReview: "Rachunek ze skrzynki do sprawdzenia",
  expenseReportsToApprove: "Rozliczenie wydatków do zatwierdzenia",
  draftJournalEntries: "Roboczy zapis księgowy",
  taxFilingsDue: "Deklaracja podatkowa do złożenia",
  unresolvedErrors: "Nierozwiązany błąd",
  openSupportTickets: "Zgłoszenie czekające na odpowiedź",
  subscriptionsCanceledToday: "Subskrypcja anulowana dziś",
};

const itemsFew = {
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
};

const items = {
  overdueInvoices: "Zaległych faktur od klientów",
  billsToApprove: "Rachunków od dostawców do zatwierdzenia",
  billsToPay: "Zatwierdzonych rachunków do zapłaty",
  bankLinesToBook: "Operacji bankowych do zaksięgowania",
  documentsToReview: "Dokumentów od dostawców do sprawdzenia",
  mailBillsToReview: "Rachunków ze skrzynki do sprawdzenia",
  expenseReportsToApprove: "Rozliczeń wydatków do zatwierdzenia",
  draftJournalEntries: "Roboczych zapisów księgowych",
  taxFilingsDue: "Deklaracji podatkowych do złożenia",
  unresolvedErrors: "Nierozwiązanych błędów",
  openSupportTickets: "Zgłoszeń czekających na odpowiedź",
  subscriptionsCanceledToday: "Subskrypcji anulowanych dziś",
};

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
  items,
  itemsFew,
  itemsOne,
  widget: {
    empty: "Na teraz nic nie czeka.",
    nextDue: "Najbliższy termin {{date}}",
    overdueSince: "Po terminie od {{date}}",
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
