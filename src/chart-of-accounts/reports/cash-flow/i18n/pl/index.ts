import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Rachunek Przepływów Pieniężnych",
  titleShort: "Przepływy Pieniężne",
  description:
    "Rachunek przepływów pieniężnych metodą pośrednią uzgadniający stan początkowy i końcowy środków pieniężnych z zaksięgowanych zapisów księgi głównej.",
  companyId: {
    label: "Firma",
    description:
      "Firma, dla której obliczany jest rachunek przepływów pieniężnych",
    placeholder: "Wybierz firmę",
  },
  from: {
    label: "Data od",
    description: "Pierwszy dzień okresu sprawozdawczego",
    placeholder: "RRRR-MM-DD",
  },
  to: {
    label: "Data do",
    description: "Ostatni dzień okresu sprawozdawczego",
    placeholder: "RRRR-MM-DD",
  },
  currency: {
    label: "Waluta",
    placeholder: "Automatyczna",
  },
  response: {
    company: "Firma",
    currency: "Waluta",
    from: "Data od",
    to: "Data do",
    accountId: "ID konta",
    code: "Kod",
    name: "Konto",
    subtype: "Podtyp",
    amount: "Wpływ na gotówkę",
    openingBalance: "Bilans otwarcia",
    closingBalance: "Bilans zamknięcia",
    openingCash: "Środki pieniężne na początek okresu",
    closingCash: "Środki pieniężne na koniec okresu",
    netChangeInCash: "Zmiana stanu środków pieniężnych netto",
    netIncome: "Zysk / (strata) netto",
    totalRevenue: "Przychody ogółem",
    totalExpenses: "Koszty ogółem",
    operatingNonCash: "Korekty niepieniężne",
    totalNonCashAdjustments: "Razem korekty niepieniężne",
    operatingWorkingCapital: "Zmiany kapitału obrotowego",
    totalWorkingCapitalChanges: "Razem zmiany kapitału obrotowego",
    operatingCashFlow: "Przepływy pieniężne netto z działalności operacyjnej",
    investing: "Działalność inwestycyjna",
    investingCashFlow: "Przepływy pieniężne netto z działalności inwestycyjnej",
    financing: "Działalność finansowa",
    financingCashFlow: "Przepływy pieniężne netto z działalności finansowej",
    unclassified: "Niesklasyfikowane ruchy bilansowe",
    unclassifiedCashFlow: "Razem ruchy niesklasyfikowane",
    cashSummary: "Zestawienie środków pieniężnych",
    computedClosingCash: "Obliczony stan końcowy",
    difference: "Różnica uzgodnienia",
    reconciles: "Uzgodniono",
  },
  widget: {
    selectCompany:
      "Wybierz firmę, aby wyświetlić rachunek przepływów pieniężnych.",
    back: "Wstecz",
    switchReport: "Zmień raport",
    navProfitLoss: "Rachunek Zysków i Strat",
    navBalanceSheet: "Bilans",
    navTrialBalance: "Zestawienie Obrotów i Sald",
    navPostingReview: "Przegląd Księgowań",
    periodRange: "{{from}} do {{to}}",
    reconciled: "Uzgodniono",
    reconciledDetail:
      "Stan początkowy powiększony o przepływy operacyjne, inwestycyjne i finansowe dokładnie odpowiada stanowi końcowemu.",
    discrepancy: "Rozbieżność: {{amount}}",
    discrepancyDetail:
      "Obliczony stan końcowy różni się od księgi głównej o {{amount}}. Sprawdź zapisy w Przeglądzie Księgowań.",
    operatingSection: "Działalność operacyjna (metoda pośrednia)",
    nonCashSubheading: "Korekty niepieniężne (amortyzacja)",
    workingCapitalSubheading: "Zmiany kapitału obrotowego",
    investingSection: "Działalność inwestycyjna",
    financingSection: "Działalność finansowa",
    unclassifiedSection: "Niesklasyfikowane ruchy bilansowe",
    unclassifiedHint:
      "{{count}} kont bilansowych używa ogólnego podtypu i zostało tu wykazanych, aby niczego nie pominąć w uzgodnieniu.",
    cashSummarySection: "Uzgodnienie środków pieniężnych",
    noMovements: "Brak ruchów w tej sekcji w wybranym okresie.",
    noCashAccounts: "Brak sald kont kasowych lub bankowych w wybranym okresie.",
    colAccount: "Konto",
    colSubtype: "Podtyp",
    colOpening: "Otwarcie",
    colClosing: "Zamknięcie",
    colCashEffect: "Wpływ gotówkowy",
    colPeriodChange: "Zmiana w okresie",
    drillHint:
      "Kliknij dowolny wiersz konta, aby otworzyć jego księgę główną za ten okres.",
    managementNoticeTitle: "Zarządczy raport księgowy",
    managementNoticeBody:
      "Rachunek przepływów pieniężnych metodą pośrednią obliczony z zaksięgowanych zapisów na potrzeby analizy zarządczej. Nie stanowi poświadczonego sprawozdania ustawowego.",
    downloadCsv: "Pobierz CSV",
    copyCsv: "Kopiuj CSV",
    copiedCsv: "Skopiowano CSV",
    copyFailed: "Nie udało się skopiować CSV. Spróbuj ponownie.",
    sectionCol: "Sekcja",
    summarySection: "Uzgodnienie gotówki",
  },
  tags: {
    ledger: "Księga Główna",
    reports: "Raporty",
    cashFlow: "Przepływy Pieniężne",
  },
  errors: {
    unauthorized: {
      title: "Brak autoryzacji",
      description:
        "Wymagane jest uwierzytelnienie, aby wyświetlić rachunek przepływów pieniężnych.",
    },
    validation: {
      title: "Nieprawidłowe parametry",
      description: "Sprawdź wybraną firmę, zakres dat oraz filtr waluty.",
    },
    forbidden: {
      title: "Odmowa dostępu",
      description: "Nie masz uprawnień do przeglądania raportów tej firmy.",
    },
    server: {
      title: "Nie udało się obliczyć przepływów pieniężnych",
      description:
        "Wystąpił nieoczekiwany błąd podczas obliczania rachunku przepływów pieniężnych.",
    },
    unknown: {
      title: "Nieznany błąd",
      description: "Wystąpił nieznany błąd.",
    },
    conflict: {
      title: "Mieszane waluty w księdze głównej",
      description:
        "Zapisy obejmują wiele walut bez pełnego przeliczenia na walutę funkcjonalną. Wybierz konkretny filtr waluty.",
    },
    network: {
      title: "Błąd sieci",
      description: "Nie można połączyć się z serwerem. Sprawdź połączenie.",
    },
    notFound: {
      title: "Nie znaleziono firmy",
      description: "Nie znaleziono żądanej firmy.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Istnieją niezapisane zmiany.",
    },
  },
  success: {
    title: "Rachunek przepływów pieniężnych gotowy",
    description:
      "Rachunek przepływów pieniężnych obliczony na podstawie zaksięgowanych ruchów.",
  },
};
