import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    finance: "Finanse",
    budgets: "Budżety",
    variance: "Odchylenia",
    planning: "Planowanie",
  },
  status: {
    DRAFT: "Szkic",
    ACTIVE: "Aktywny",
    ARCHIVED: "Zarchiwizowany",
  },
  accountType: {
    REVENUE: "Przychód",
    EXPENSE: "Koszt",
  },
  manageActions: {
    CREATE_BUDGET: "Utwórz budżet",
    UPDATE_BUDGET: "Zaktualizuj budżet",
    UPSERT_LINES: "Zapisz wiersze miesięczne",
    SET_STATUS: "Zmień status",
  },
  manage: {
    title: "Budżety roczne i miesięczne",
    titleShort: "Budżety",
    description:
      "Definiuj roczne i miesięczne budżety firmy per konto księgowe z opcjonalnym zakresem centrum kosztów.",
    saveTitle: "Zapisz budżet",
    saveTitleShort: "Zapisz budżet",
    saveDescription:
      "Twórz lub aktualizuj budżety, cele miesięczne oraz statusy budżetu.",
    success: "Budżety załadowane",
    saveSuccess: "Budżet zapisany",
  },
  variance: {
    title: "Wykonanie budżetu i odchylenia",
    titleShort: "Odchylenia budżetu",
    description:
      "Porównaj założenia budżetowe z zaksięgowanymi wynikami księgi głównej, wskazując przekroczenia kosztów i niedobory przychodów.",
    success: "Obliczono odchylenia budżetowe",
  },
  fields: {
    companyId: "Firma",
    budgetId: "Budżet",
    action: "Akcja",
    name: "Nazwa budżetu",
    fiscalYear: "Rok obrotowy",
    currency: "Waluta",
    status: "Status",
    dimensionId: "Centrum kosztów / wymiar",
    accountId: "Konto księgowe",
    month: "Miesiąc",
    budgetAmount: "Kwota budżetu",
    note: "Notatka",
    lines: "Pozycje budżetu",
    replaceAll: "Zastąp istniejące pozycje",
    fromMonth: "Od miesiąca",
    toMonth: "Do miesiąca",
    canWrite: "Może edytować",
    budgets: "Budżety",
    totalBudgetRevenue: "Planowane przychody",
    totalActualRevenue: "Rzeczywiste przychody",
    revenueVariance: "Odchylenie przychodów",
    totalBudgetExpenses: "Planowane koszty",
    totalActualExpenses: "Rzeczywiste koszty",
    expenseVariance: "Odchylenie kosztów",
    budgetNetProfit: "Planowany zysk netto",
    actualNetProfit: "Rzeczywisty zysk netto",
    netProfitVariance: "Odchylenie wyniku netto",
    overBudgetCount: "Koszty powyżej budżetu",
    underTargetCount: "Przychody poniżej planu",
    variance: "Odchylenie",
    variancePercent: "Odch. %",
    actualAmount: "Wykonanie",
    monthlyTotals: "Zestawienie miesięczne",
  },
  placeholders: {
    companyId: "Wybierz firmę",
    name: "np. Budżet operacyjny 2026",
    currency: "EUR",
    note: "Opcjonalne założenie lub notatka",
    budgetId: "Wybierz budżet",
  },
  widget: {
    back: "Wstecz",
    selectCompany:
      "Wybierz firmę, aby zarządzać budżetami lub przeglądać odchylenia.",
    noBudgets: "Nie utworzono jeszcze budżetów dla tej firmy.",
    noLines:
      "Nie skonfigurowano jeszcze pozycji miesięcznych dla tego budżetu.",
    noVarianceData:
      "Brak wybranego lub dostępnego budżetu do raportu odchyleń.",
    openVariance: "Budżet vs. wykonanie",
    openManage: "Zarządzaj budżetami",
    openDimensions: "Centra kosztów",
    createBudgetTitle: "Nowy budżet",
    createBudgetBtn: "Utwórz budżet",
    activateBtn: "Aktywuj",
    archiveBtn: "Archiwizuj",
    allStatuses: "Wszystkie statusy",
    companyWide: "Cała firma",
    budgetsSection: "Budżety ({{count}})",
    linesSection: "Pozycje miesięczne ({{count}})",
    monthlySection: "Podsumowanie miesięczne ({{from}} – {{to}})",
    revenueSection: "Przychody",
    expensesSection: "Koszty",
    colName: "Budżet",
    colYear: "Rok",
    colCurrency: "Waluta",
    colDimension: "Zakres",
    colStatus: "Status",
    colRevenueBudget: "Cel przychodów",
    colExpenseBudget: "Limit kosztów",
    colActions: "Akcje",
    colAccount: "Konto",
    colMonth: "Miesiąc",
    colBudget: "Budżet",
    colActual: "Wykonanie",
    colVariance: "Odchylenie",
    colVariancePct: "Odch. %",
    colAlert: "Status",
    colNetBudget: "Plan netto",
    colNetActual: "Wykonanie netto",
    overBudgetBadge: "Przekroczony",
    underTargetBadge: "Poniżej celu",
    favorableBadge: "Korzystne",
    unfavorableBadge: "Niekorzystne",
    onTrackBadge: "Zgodnie z planem",
    totalRevenueRow: "Przychody ogółem",
    totalExpensesRow: "Koszty ogółem",
    netProfitRow: "Zysk netto",
    monthLabel: "Miesiąc {{month}}",
    periodLabel: "RO {{year}} · M{{from}}–M{{to}}",
    drillHint:
      "Kliknij konto, aby sprawdzić zaksięgowane zapisy księgi głównej.",
    downloadCsv: "Eksportuj CSV",
    copyCsv: "Kopiuj CSV",
    copiedCsv: "Skopiowano",
    copyFailed: "Kopiowanie nie powiodło się",
    excludedOtherCurrencies:
      "Pominięto {{count}} wiersz(y) w innych walutach bez przeliczenia na {{currency}}.",
    alertsBannerTitle:
      "{{over}} przekroczonych pozycji kosztowych, {{under}} pozycji przychodowych poniżej celu",
    readOnlyHint:
      "Do tworzenia i edycji budżetów wymagana jest rola księgowego.",
  },
  validation: {
    budgetNotFound: "Nie znaleziono budżetu dla tej firmy.",
    foreignResource: "Zasób należy do innej firmy.",
    dimensionNotFound: "Nie znaleziono wybranego centrum kosztów / wymiaru.",
    dimensionInactive: "Nie można powiązać budżetu z nieaktywnym wymiarem.",
    invalidAccount:
      "Każda pozycja budżetu musi wskazywać aktywne konto księgowalne tej firmy.",
    invalidMonthRange:
      "Miesiąc początkowy musi być mniejszy lub równy końcowemu.",
    duplicateAccountMonth:
      "Każda kombinacja konta i miesiąca może wystąpić tylko raz.",
    missingRequiredFields: "Brak wymaganych pól dla wybranej akcji.",
    invalidCurrency: "Waluta musi być poprawnym 3-literowym kodem ISO.",
  },
  errors: {
    unauthorized: {
      title: "Wymagane logowanie",
      description:
        "Zaloguj się, aby uzyskać dostęp do budżetów i raportów odchyleń.",
    },
    validation: {
      title: "Nieprawidłowe żądanie budżetu",
      description: "Sprawdź przesłane pola budżetu i spróbuj ponownie.",
    },
    forbidden: {
      title: "Odmowa dostępu",
      description:
        "Nie masz uprawnień do przeglądania ani edytowania budżetów tej firmy.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Nie znaleziono żądanego budżetu ani wymiaru.",
    },
    conflict: {
      title: "Konflikt",
      description: "Ta operacja koliduje z bieżącym statusem budżetu.",
    },
    server: {
      title: "Błąd serwera",
      description:
        "Wystąpił nieoczekiwany błąd podczas przetwarzania budżetów.",
    },
    network: {
      title: "Błąd sieci",
      description: "Nie udało się połączyć z serwerem. Spróbuj ponownie.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description: "Wystąpił nieoczekiwany błąd.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Masz niezapisane zmiany w budżecie.",
    },
  },
};
