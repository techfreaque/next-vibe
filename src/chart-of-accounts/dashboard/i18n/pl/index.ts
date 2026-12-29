import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Księgowość",
  },
  title: "Przegląd księgowości",
  get: {
    title: "Przegląd księgowości",
    titleShort: "Przegląd",
    description:
      "Sprawdź należności, zobowiązania, stan środków, zysk i bieżący okres księgowy.",
    companyId: {
      label: "Firma",
      description: "Firma, dla której ładowany jest przegląd",
    },
    period: "Okres",
    selectCompany: {
      title: "Wybierz firmę, aby otworzyć jej księgowość.",
      message:
        "Wybierz firmę powyżej, aby zobaczyć salda, bieżący okres i skróty księgowe.",
      action: "Zarządzaj firmami",
    },
    setup: {
      title: "Skonfiguruj księgowość",
      message:
        "Przygotuj konta i ustawienia podatkowe firmy przed rejestrowaniem transakcji.",
      askAdmin: "Poproś administratora firmy o skonfigurowanie księgowości.",
      action: "Rozpocznij konfigurację",
    },
    actions: {
      newExpense: "Wpisz wydatek",
      newEntry: "Nowy zapis",
      createPeriod: "Utwórz okres",
    },
    groups: {
      daily: "Bieżąca praca i kontrola",
      reports: "Raporty finansowe",
      setup: "Konfiguracja i eksport",
    },
    links: {
      bills: "Faktury zakupu",
      invoices: "Faktury sprzedaży",
      bank: "Uzgadnianie banku",
      journalEntries: "Dziennik księgowy",
      postingReview: "Kontrola księgowań",
      periods: "Okresy",
      supplierEvidence: "Dokumenty dostawców",
      profitLoss: "Wynik finansowy",
      trialBalance: "Bilans próbny",
      balanceSheet: "Bilans",
      receivablesAging: "Wiek należności",
      payablesAging: "Wiek zobowiązań",
      vatReturn: "Robocza deklaracja VAT",
      taxReport: "Raport podatkowy",
      statutoryStatements: "Sprawozdanie (robocze)",
      journalExport: "Eksport dziennika",
      chartOfAccounts: "Plan kont",
      exchangeRates: "Kursy walut",
      companies: "Firmy",
    },
    errors: {
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Wymagane logowanie",
      },
      validation: {
        title: "Błąd walidacji",
        description: "Sprawdź dane wejściowe",
      },
      forbidden: {
        title: "Odmowa dostępu",
        description: "Brak dostępu do tej firmy",
      },
      server: {
        title: "Błąd serwera",
        description: "Nie można załadować przeglądu",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Wystąpił nieoczekiwany błąd",
      },
      conflict: {
        title: "Konflikt",
        description: "Konflikt danych",
      },
      network: {
        title: "Błąd sieci",
        description: "Nie można połączyć się z serwerem",
      },
      notFound: {
        title: "Nie znaleziono",
        description: "Firma nie istnieje",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Masz niezapisane zmiany",
      },
    },
    success: {
      title: "Przegląd załadowany",
      description: "Pobrano przegląd księgowości",
    },
  },
};
