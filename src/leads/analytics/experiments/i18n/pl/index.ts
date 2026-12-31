import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    experimentPrimary: "Wynik eksperymentu według wariantów",
  },
  tags: {
    leads: "leads",
    analytics: "analytics",
    experiments: "experiments",
  },
  enums: {
    experiment: {
      all: "Wszystkie eksperymenty",
      modelStarterV1: "Startowe prompty modeli (v1)",
      pricingGuestSignupV1: "Karta gościa na cenniku (v1)",
      lowCreditPackNudgeV1: "Podpowiedź pakietu przy niskim saldzie (v1)",
      guestCreditWallV1: "Pomoc przy limicie kredytów gościa (v1)",
    },
    gateStatus: {
      underpowered: "Za mała próba",
      instrumentationAlert: "Alert pomiaru",
      winner: "Zwycięzca",
      retire: "Zakończ",
      keepRunning: "Kontynuuj",
    },
  },
  get: {
    title: "Eksperymenty wzrostu",
    titleShort: "Eksperymenty",
    description:
      "Dzienne i łączne wyniki aktywnych eksperymentów: ekspozycje ludzi, kliknięcia CTA, dojrzałe konwersje, test SRM i 95% przedziały ufności.",
    fields: {
      experiment: {
        label: "Eksperyment",
        description: "Wyświetl wszystkie eksperymenty lub wybierz jeden.",
      },
      startedAt: {
        label: "Początek raportu (UTC)",
        description: "Wpisz datę i godzinę UTC w formacie ISO 8601.",
      },
    },
    response: {
      startedAt: "Czas startu (UTC)",
      queriedAt: "Czas zapytania (UTC)",
      experiments: "Podsumowanie eksperymentów",
      daily: "Zestawienie dzienne (UTC)",
    },
    errors: {
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Zaloguj się jako administrator, aby zobaczyć wyniki.",
      },
      validation: {
        title: "Nieprawidłowe parametry",
        description:
          "Wpisz prawidłową datę i godzinę w formacie ISO 8601, np. 2026-11-28T01:19:00Z.",
      },
      server: {
        title: "Błąd raportu",
        description: "Nie udało się obliczyć raportu eksperymentów.",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Nieoczekiwany błąd podczas wczytywania wyników.",
      },
      network: {
        title: "Błąd sieci",
        description: "Nie można połączyć się z serwerem.",
      },
      forbidden: {
        title: "Brak dostępu",
        description: "Wymagane uprawnienia administratora.",
      },
      notFound: {
        title: "Brak danych",
        description: "Brak danych eksperymentów dla tego zapytania.",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Zastosuj lub odrzuć zmiany filtrów.",
      },
      conflict: {
        title: "Konflikt",
        description: "Dane uległy zmianie. Odśwież raport.",
      },
    },
    success: {
      title: "Załadowano eksperymenty",
      description: "Obliczono metryki eksperymentów wzrostu.",
    },
  },
  widget: {
    loading: "Wczytywanie metryk eksperymentów...",
    dailyTitle: "Rozbicie dzienne (UTC)",
    colExperiment: "Eksperyment",
    colArm: "Wariant",
    colDay: "Dzień UTC",
    colCrossovers: "Przejścia",
    colModelUse24h: "Użycie modelu 24h",
    colChat24h: "Pierwszy czat 24h",
    colPackRefunds: "Zwroty pakietów",
    metric: "Wskaźnik",
    sampleSize: "Próba do analizy",
    gate: "Wynik oceny",
    liftLabel: "Grupa testowa minus kontrolna",
    intervalLabel: "95% przedział ufności",
    noInterval: "Za mało danych",
    unavailable: "Brak danych",
    armDetails: "Szczegóły grup",
    srmLabel: "Podział ruchu użytkowników (wartość p)",
    dailySignups: "Zaobserwowane rejestracje w ciągu 7 dni",
    dailyPackBuyers: "Zaobserwowani nabywcy pakietów",
    colRaw: "Wszystkie ekspozycje",
    colHuman: "Ekspozycje użytkowników",
    colClicks: "Kliknięcia przycisku",
    colMature24h: "Pełne 24 godziny obserwacji",
    colMature7d: "Pełne 7 dni obserwacji",
    colSignups7d: "Rejestracje (pełne 7 dni / zaobserwowane)",
    colPackBuyers: "Nabywcy pakietów (pełne 7 dni / zaobserwowani)",
    colPaidObs: "Zaobserwowani płacący użytkownicy",
    colPackNetUsd: "Przychód netto z pakietów (USD)",
    empty: "W tym okresie nie zarejestrowano ekspozycji.",
    intervalRange: "od {{low}} do {{high}}",
    percentagePoints: "{{value}} p.p.",
    reportWindow: "{{start}} – {{end}} (UTC)",
    arm: {
      control: "Kontrolna",
      treatment: "Testowa",
    },
    lifecycle: {
      active: "Aktywny",
      ended: "Zakończony",
      pending_approval: "Czeka na zatwierdzenie",
    },
    primaryMetric: {
      usedModel24h: "Użycie modelu w ciągu 24 godzin",
      signedUp7d: "Rejestracja w ciągu 7 dni",
      netPackRevenue7dUsd:
        "Przychód netto z pakietów na uczestnika w ciągu 7 dni (USD)",
    },
  },
};
