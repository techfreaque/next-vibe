import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/pl";

import { translations as leadAnalyticsTranslations } from "@/leads/analytics/i18n/pl";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  ...leadAnalyticsTranslations,
  tags: {
    leads: "leady",
    analytics: "analityka",
  },
  get: {
    title: "Skąd przychodzą klienci",
    titleShort: "Źródła klientów",
    description:
      "Sprawdź, skąd trafili do Ciebie odwiedzający i które źródła przyniosły nowych płacących klientów.",
    response: {
      window: "Okres",
      kpis: "Kluczowe liczby",
      trend: "Trend",
      breakdown: "Podział",
      agents: "Agenty",
      browserLanguagesLast30Days: "Języki przeglądarki (ostatnie 30 dni)",
      coverage: "Zasięg śledzenia",
    },
    errors: {
      unauthorized: {
        title: "Brak autoryzacji",
        description: "Zaloguj się jako admin.",
      },
      validation: {
        title: "Nieprawidłowe filtry",
        description: "Sprawdź okres i wartości filtrów.",
      },
      server: {
        title: "Nie udało się wczytać raportu",
        description: "Wczytaj raport o źródłach klientów ponownie.",
      },
      unknown: {
        title: "Nieznany błąd",
        description: "Coś poszło nie tak.",
      },
      network: {
        title: "Błąd sieci",
        description: "Serwer jest nieosiągalny.",
      },
      forbidden: { title: "Brak dostępu", description: "Tylko dla adminów." },
      notFound: {
        title: "Nie znaleziono",
        description: "Brak danych raportu.",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Zastosuj lub odrzuć zmiany filtrów.",
      },
      conflict: {
        title: "Konflikt",
        description: "Dane się zmieniły. Odśwież.",
      },
    },
    success: {
      title: "Raport gotowy",
      description: "Raport pozyskania wczytany.",
    },
  },
  widget: {
    firstPayments: "Pierwsze płatności",
    retry: "Spróbuj ponownie",
    noActivity: "Brak aktywności w tym okresie",
    clearFilters: "Wyczyść filtry",
    showLast90Days: "Pokaż ostatnie 90 dni",

    revenue: "Przychód",
    humanVisits: "Wizyty ludzi",
    botVisits: "Wizyty botów",
    botVisitsHint: "{{count}} wizyt botów",
    unknownLeadsHint: "Plus {{count}} bez user agenta (nieznany)",
    botsTitle: "Leady od botów",
    botsSubtitle:
      "Crawlery, podglądy linków i skrypty. Kliknij słupek, aby zobaczyć leady.",
    loading: "Wczytywanie raportu pozyskania...",
    pageSubtitle:
      "Tabela pokazuje, z jakich źródeł przyszli klienci, którzy zapłacili po raz pierwszy w wybranym okresie.",
    coverage:
      "Wizyty są śledzone od {{date}}. Starsze leady się liczą, ale bez wizyt.",
    botShareHint: "{{percent}} nowych leadów",
    leadsTitle: "Leady od ludzi",
    leadsSubtitle: "Nowe leady od ludzi. Kliknij słupek, aby zobaczyć leady.",
    visitsTitle: "Śledzone wizyty",
    visitsSubtitle:
      "Zarejestrowane wejścia. Ludzie vs leady rozpoznane jako boty.",
    conversionsTitle: "Rejestracje i płacący",
    conversionsSubtitle: "Według dnia, w którym nastąpił dany etap.",
    breakdownTitle: "Źródła klientów i pierwsze płatności",
    breakdownSubtitle: "Źródła są uporządkowane według liczby potencjalnych klientów. Pierwsze płatności liczą klientów, którzy zapłacili po raz pierwszy w tym okresie.",
    agentsTitle: "Kto się pojawia",
    agentsSubtitle: "Rodzina agenta według user agenta.",
    browserLanguagesTitle: "Języki przeglądarki (ostatnie 30 dni)",
    browserLanguagesSubtitle:
      "Główny język przeglądarki leadów bez botów, niezależnie od języka w URL.",
    filtersTitle: "Segment",
    filtersSubtitle: "Zawęża każdą liczbę na tej stronie.",
    apply: "Zastosuj",
    empty: "Brak leadów w tym okresie.",
    emptyHint: "Wybierz inny okres lub usuń filtr.",
  },
};
