import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    assets: "Środki trwałe",
    taxPlan: "Amortyzacja podatkowa",
  },
  method: {
    STRAIGHT_LINE: "Liniowa",
    ACCELERATED: "Przyspieszona (SK §28)",
  },
  group: {
    GROUP_0: "Grupa 0 (2 lata)",
    GROUP_1: "Grupa 1 (4 lata)",
    GROUP_2: "Grupa 2 (6 lat)",
    GROUP_3: "Grupa 3 (8 lat)",
    GROUP_4: "Grupa 4 (12 lat)",
    GROUP_5: "Grupa 5 (20 lat)",
    GROUP_6: "Grupa 6 (40 lat)",
    CUSTOM: "Niestandardowy okres",
  },
  country: {
    SK: "Słowacja (Ustawa 595/2003)",
    DE: "Niemcy (EStG / AfA)",
    AT: "Austria (EStG)",
    XX: "Ogólna liniowa",
  },
  bookSource: {
    POSTED: "Zaksięgowana amortyzacja",
    BOOK_PLAN: "Plan bilansowy",
    NONE: "Brak amortyzacji bilansowej",
  },
  adjustment: {
    ADD_BACK: "Doliczenie do podstawy",
    DEDUCTION: "Odliczenie od podstawy",
    NEUTRAL: "Brak różnicy",
  },
  status: {
    DRAFT_NEEDS_ACCOUNTANT_REVIEW: "Szkic — wymaga zatwierdzenia księgowego",
    ACTIVE: "Aktywny",
    INTERRUPTED: "Zawieszony",
    UNCONFIGURED: "Nie skonfigurowano",
  },
  fields: {
    companyId: "Firma",
    assetId: "Środek trwały",
    fiscalYear: "Rok podatkowy",
    countryProfile: "Profil kraju",
    taxGroup: "Grupa podatkowa",
    usefulLifeYears: "Okres użytkowania (lata)",
    taxMethod: "Metoda podatkowa",
    taxCostBasisCents: "Wartość początkowa podatkowa (centy)",
    taxStartYear: "Rok rozpoczęcia",
    taxStartMonth: "Miesiąc rozpoczęcia (1–12)",
    interruptedYears: "Lata zawieszenia",
    notes: "Uwagi",
    verificationStatus: "Status weryfikacji",
    disclaimer: "Zastrzeżenie ustawowe",
    reconciliationSummary: "Podsumowanie uzgodnienia",
    assets: "Środki trwałe",
    schedule: "Harmonogram podatkowy",
    taxCostBasis: "Wartość początkowa podatkowa",
  },
  placeholders: {
    interruptedYears: "Lata oddzielone przecinkami (np. 2027, 2028)",
    notes: "Uzasadnienie klasyfikacji lub notatka księgowego",
  },
  list: {
    title: "Amortyzacja podatkowa i uzgodnienie bilansowo-podatkowe",
    titleShort: "Amortyzacja podatkowa",
    description:
      "Krajowe plany amortyzacji podatkowej, zawieszenia ustawowe oraz roczne uzgodnienie bilansowo-podatkowe.",
    success: "Plany amortyzacji podatkowej wczytane",
    back: "Wstecz",
    configureAction: "Konfiguruj profil podatkowy",
    lifecycleAction: "Księgowania cyklu życia",
    disclaimerTitle: "Wymagane zatwierdzenie księgowego",
    reconciliationTitle: "Roczne uzgodnienie bilansowe vs. podatkowe",
    scheduleTitle: "Roczny plan amortyzacji podatkowej",
    selectAssetPrompt:
      "Wybierz środek trwały, aby zobaczyć roczny plan podatkowy.",
    emptyTitle: "Brak środków trwałych w firmie",
    emptyDescription:
      "Najpierw dodaj środki trwałe, a następnie skonfiguruj ich profile podatkowe.",
    noProfileYet: "Profil podatkowy nie został jeszcze skonfigurowany.",
    metrics: {
      totalBook: "Amortyzacja bilansowa",
      totalTax: "Amortyzacja podatkowa",
      netDelta: "Różnica bilans − podatek",
      configured: "Środki trwałe z planem podatkowym",
      allAssets: "Wszystkie środki trwałe: {{count}}",
    },
    columns: {
      asset: "Środek trwały",
      profile: "Grupa i metoda",
      bookCharge: "Bilansowa",
      taxCharge: "Podatkowa",
      delta: "Różnica B − P",
      adjustment: "Wpływ podatkowy",
      actions: "Akcje",
    },
    scheduleColumns: {
      year: "Rok",
      activeYear: "Aktywny rok",
      openingValue: "Wartość pocz.",
      improvement: "Ulepszenie tech.",
      taxCharge: "Odpis podatkowy",
      accumulated: "Skumulowane",
      closingValue: "Wartość końc.",
      status: "Status",
    },
  },
  configure: {
    title: "Konfiguruj profil amortyzacji podatkowej",
    titleShort: "Profil podatkowy",
    description:
      "Określ grupę podatkową, metodę, wartość początkową, okres rozpoczęcia i opcjonalne zawieszenia.",
    success: "Profil podatkowy zapisany",
    submitAction: "Zapisz profil podatkowy",
    viewListAction: "Zobacz uzgodnienie",
    previewTitle: "Deterministyczny podgląd planu",
    savedTitle: "Zapisany profil podatkowy",
    interruptedYearsHelp:
      "Lata zawieszenia oddzielone przecinkiem (nie można zawiesić w roku 1).",
  },
  errors: {
    validation: {
      title: "Nieprawidłowy profil podatkowy",
      description:
        "Sprawdź profil kraju, grupę, metodę, okres rozpoczęcia i lata zawieszenia.",
    },
    unauthorized: {
      title: "Wymagane logowanie",
      description: "Zaloguj się, aby zarządzać planami amortyzacji podatkowej.",
    },
    forbidden: {
      title: "Brak uprawnień",
      description:
        "Konfiguracja profili podatkowych wymaga roli księgowego w firmie.",
    },
    notFound: {
      title: "Nie znaleziono środka trwałego",
      description: "Wybrany środek trwały nie istnieje w tej firmie.",
    },
    conflict: {
      title: "Konflikt konfiguracji",
      description: "Nie można zaktualizować profilu podatkowego.",
    },
    server: {
      title: "Błąd planu podatkowego",
      description: "Nie udało się obliczyć lub zapisać planu podatkowego.",
    },
    network: {
      title: "Błąd sieci",
      description: "Nie można połączyć się z serwerem. Spróbuj ponownie.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description: "Wystąpił nieoczekiwany błąd.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Masz niezapisane zmiany profilu podatkowego.",
    },
    invalidCostBasis: "Podaj kwotę większą od 0.",
    invalidStartYear: "Rok rozpoczęcia musi mieścić się między 1900 a 2999.",
    invalidStartMonth: "Miesiąc rozpoczęcia musi mieścić się między 1 a 12.",
    invalidUsefulLife:
      "Okres użytkowania musi być liczbą całkowitą od 1 do 100 lat.",
    statutoryLifeMismatch:
      "Okres użytkowania musi odpowiadać ustawowej słowackiej grupie podatkowej.",
    acceleratedNotEligible:
      "Przyspieszona amortyzacja podatkowa jest dozwolona tylko dla słowackich grup 2 i 3 (ustawa 595/2003 §28).",
    interruptionYearOneForbidden:
      "Amortyzacji podatkowej nie można zawiesić w pierwszym roku przyjęcia do używania.",
    interruptionBeforeStart:
      "Lata zawieszenia nie mogą poprzedzać roku rozpoczęcia amortyzacji.",
    invalidInterruptedYear: "Lata zawieszenia muszą być poprawnymi latami.",
  },
};
