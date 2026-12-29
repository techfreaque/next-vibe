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
    breakdownSubtitle:
      "Źródła są uporządkowane według liczby potencjalnych klientów. Pierwsze płatności liczą klientów, którzy zapłacili po raz pierwszy w tym okresie.",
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
    visitorToSignup: "Wizyty do rejestracji",
    automatedSignups: "Rejestracje automatyczne",
    automatedSignupsHint:
      "Wliczone w rejestracje. Wiele kont w ciągu godziny z tej samej starej przeglądarki, bez żadnej aktywności na stronie",
    bridgeWithoutAutomated:
      "Porównanie nie obejmuje rejestracji automatycznych.",
    visitorToSignupHint:
      "Rejestracje bez automatycznych, podzielone przez wizyty ludzi",
    visitorToSignupNoVisits: "Brak zarejestrowanych wizyt w tym okresie",
    botsExcludedChip: "Wykluczono {{count}} wizyt botów",
    coverageUnknownChip:
      "{{percent}} nieznane źródło ({{unknown}} z {{total}} rejestracji)",
    coverageFullChip: "100% przypisane",
    coverageNoSignupsChip: "Brak rejestracji w tym okresie",
    completeDaysCaption: "{{days}} pełnych dni, dopasowane dni tygodnia",
    todayPaceLabel: "Dzisiaj do {{time}} UTC ({{day}})",
    todayPaceHeadline:
      "{{signups}} rejestracji, {{payers}} pierwszych płacących",
    todayPaceDetail:
      "Wczoraj o tej porze: {{signups}} rejestracji, {{payers}} pierwszych płacących",
    todayPaceOpen: "Zobacz dzisiaj",
    answerZero:
      "Brak rejestracji i pierwszych płatności w tym okresie (poprzednio również 0).",
    answerZeroNoPrior: "Brak rejestracji i pierwszych płatności w tym okresie.",
    answerFromZero:
      "{{signups}} rejestracji (wzrost z 0) i {{payers}} pierwszych płacących w tym okresie.",
    answerUp:
      "{{signups}} rejestracji (+{{change}} z {{prior}}) i {{payers}} pierwszych płacących (wobec {{priorPayers}}).",
    answerDown:
      "{{signups}} rejestracji (-{{change}} z {{prior}}) i {{payers}} pierwszych płacących (wobec {{priorPayers}}).",
    answerSteady:
      "{{signups}} rejestracji (bez zmian wobec {{prior}}) i {{payers}} pierwszych płacących (wobec {{priorPayers}}).",
    answerCurrent:
      "{{signups}} rejestracji i {{payers}} pierwszych płacących w tym okresie.",
    whyTitle: "Dlaczego nastąpiła zmiana",
    whySubtitle:
      "Dokładny podział zmiany rejestracji na ruch i konwersję oraz wkład źródeł.",
    bridgeTitle: "Mostek ruch vs konwersja",
    bridgePrior: "Poprzedni okres",
    bridgeTraffic: "Wpływ wolumenu ruchu",
    bridgeTrafficDetail:
      "{{visitDelta}} wizyt przy poprzednim wskaźniku {{rate}}",
    bridgeConversion: "Wpływ konwersji",
    bridgeConversionDetail:
      "Wskaźnik zmienił się do {{rate}} na {{visits}} wizytach",
    bridgeCurrent: "Bieżący okres",
    bridgeFormula:
      "{{prior}} {{traffic}} {{conversion}} = {{current}} rejestracji",
    bridgeUnavailableCoverage:
      "Śledzenie wizyt działa od {{date}}, więc podział jest dostępny po pokryciu obu okresów.",
    bridgeUnavailableZero:
      "Wizyty ludzi wynoszą 0 w co najmniej jednym okresie, więc nie można obliczyć podziału.",
    bridgeUnavailableNoPrior:
      "Wybierz okres z porównaniem, aby obliczyć mostek ruch vs konwersja.",
    contributionTitle: "Wkład źródeł",
    contributionSubtitle:
      "Zmiana rejestracji według źródła, posortowana według wpływu",
    contributionEmpty: "Brak zmian rejestracji według źródeł w tym okresie.",
    contributionRate: "{{rate}} konw.",
    signalsTitle: "Co zrobić",
    signalsSubtitle: "Dopasowano {{matched}} z {{checked}} reguł",
    signalsEmptyTitle:
      "Brak sygnałów do działania (sprawdzono {{checked}} reguł)",
    signalsEmptyDetail:
      "Reguły sprawdzają źródła twórców i kampanii z 30+ rejestracjami bez płatności, wzrosty 50%+ (30+ rejestracji), spadki 10%+ (20+ rejestracji), pokrycie poniżej 70% oraz nowe źródła z 10+ rejestracjami.",
    signalCreatorTitle:
      "{{source}}: {{signups}} rejestracji, 0 pierwszych płacących",
    signalCreatorDetail:
      "{{visits}} wizyt ludzi i {{signups}} rejestracji bez żadnej pierwszej płatności.",
    signalCreatorRule:
      "Reguła: Źródło twórcy lub kampanii z 30+ rejestracjami i 0 płacącymi",
    signalSurgeTitle: "{{source}} wzrosło o {{percent}}",
    signalSurgeDetail:
      "{{signups}} rejestracji wobec {{prior}} poprzednio ({{payers}} pierwszych płacących).",
    signalSurgeRule: "Reguła: Wzrost źródła o 50%+ przy 30+ rejestracjach",
    signalDropTitle: "{{source}} spadło o {{percent}}",
    signalDropDetail:
      "{{signups}} rejestracji wobec {{prior}} poprzednio ({{payers}} pierwszych płacących).",
    signalDropRule: "Reguła: Spadek źródła o 10%+ przy 20+ rejestracjach",
    signalCoverageTitle: "{{percent}} rejestracji bez znanego źródła",
    signalCoverageDetail:
      "{{unknown}} z {{total}} rejestracji nie miało przypisanego źródła zewnętrznego.",
    signalCoverageRule: "Reguła: Pokrycie znanych źródeł poniżej 70%",
    signalNewTitle: "Nowe źródło: {{source}} ({{signups}} rejestracji)",
    signalNewDetail:
      "{{signups}} rejestracji (0 w poprzednim okresie) i {{payers}} pierwszych płacących.",
    signalNewRule: "Reguła: Nowe źródło z 10+ rejestracjami",
    signalOpenSignups: "Zobacz {{count}} rejestracji",
    signalOpenPayers: "Zobacz {{count}} płacących",
    moreBreakdowns: "Więcej podziałów",
    peakDayChip: "Szczyt: {{date}} ({{count}})",
  },
};
