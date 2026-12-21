import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/pl";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  get: {
    title: "Wpływy z płatności",
    titleShort: "Wpływy",
    description:
      "Sprawdź wpływy, zwroty i kwotę po zwrotach w ujęciu dziennym lub miesięcznym. Zobacz przychody cykliczne na koniec okresu.",
    tags: {
      revenue: "przychody",
      mrr: "MRR",
    },
    fields: {
      kind: {
        label: "Rodzaj",
        description:
          "Pakiety kredytów, nowe subskrypcje, odnowienia albo wszystko",
      },
      provider: {
        label: "Operator",
        description: "Tylko płatności przez tego operatora",
      },
      currency: {
        label: "Waluta",
        description: "Tylko płatności w tej walucie (USD, EUR, PLN)",
      },
      plan: {
        label: "Plan",
        description: "Tylko płatności i subskrypcje w tym planie",
      },
      includeInternal: {
        label: "Uwzględnij konta adminów",
        description: "Licz też płatności kont adminów",
      },
    },
    response: {
      window: "Okres",
      appliedFilters: "Zastosowane filtry",
      kpis: "Kluczowe wskaźniki",
      revenueByKind: "Przychody według rodzaju",
      revenueByProcessor: "Przychody według operatora",
      subscriptionFlow: "Nowe vs anulowane subskrypcje",
      byPlan: "Według planu lub produktu",
      byCurrency: "Według waluty",
      byProcessor: "Według operatora",
      recentPayments: "Ostatnie płatności",
      fxRates: "Kursy walut do USD",
    },
    errors: {
      validation: {
        title: "Nieprawidłowe filtry",
        description: "Sprawdź okres i filtry, potem spróbuj ponownie.",
      },
      unauthorized: {
        title: "Wymagane logowanie",
        description: "Zaloguj się jako admin, żeby zobaczyć przychody.",
      },
      forbidden: {
        title: "Tylko dla adminów",
        description: "Przychody widzą tylko admini.",
      },
      notFound: {
        title: "Nic nie znaleziono",
        description: "Brak płatności dla tego zapytania.",
      },
      server: {
        title: "Raport nieudany",
        description:
          "Nie udało się zbudować raportu przychodów. Spróbuj ponownie.",
      },
      unknown: {
        title: "Nieoczekiwany błąd",
        description: "Coś poszło nie tak podczas ładowania raportu.",
      },
      network: {
        title: "Błąd połączenia",
        description: "Nie można połączyć się z serwerem.",
      },
      unsavedChanges: {
        title: "Niezapisane zmiany",
        description: "Najpierw zastosuj albo odrzuć zmiany filtrów.",
      },
      conflict: {
        title: "Konflikt danych",
        description: "Dane zmieniły się podczas ładowania. Odśwież raport.",
      },
    },
    success: {
      title: "Raport gotowy",
      description: "Przychody wczytane",
    },
  },
  widget: {
    costs: {
      title: "Wpływy według operatora płatności",
      subtitle:
        "Zobacz, ile wpłynęło, ile zwrócono lub cofnięto, ile wyniosły opłaty i ile pozostało.",
      totalFees: "Opłaty operatorów",
      disputeFeeAmount: "Opłaty za spory i alerty {{amount}}",
      processingFees: "Opłaty transakcyjne",
      processingFeesHint: "Opłaty od każdej sprzedaży: {{rate}} brutto",
      disputeCosts: "Koszty sporów",
      disputeCostsHint:
        "Opłaty za alerty i spory, zwroty po alertach i przegrane obciążenia zwrotne: {{rate}} brutto",
      disputeFees: "Opłaty za spory i alerty",
      alertRefunds: "Zwroty po ostrzeżeniu o sporze",
      chargebacks: "Przegrane obciążenia zwrotne",
      otherRefunds: "Zwroty dla klientów i pozostałe",
      afterFees: "Zostaje po opłatach",
      afterFeesHint:
        "Brutto minus zwroty, opłaty operatora i przegrane obciążenia zwrotne",
      footer:
        "Opłaty i obciążenia z tytułu sporów pochodzą z potwierdzonych zapisów. Zatrzymane opłaty ujęto w opłatach za obsługę płatności.",
      movement: "Operacja",
      currentPeriod: "Bieżący okres",
      priorPeriod: "Poprzedni okres",
      protectiveRefunds: "Zwroty zapobiegające oszustwom",
      refundFees: "Opłaty za zwroty",
      eventCount: "Liczba {{count}}",
      unavailable: "Brak danych",
      retainedFees: "Zatrzymane pierwotne opłaty: {{amount}}",
      deletedCustomer: "Usunięte konto klienta",
    },
    answer: "Wpływy netto w tym okresie wyniosły {{amount}}.",
    loadingReport: "Wczytywanie raportu przychodów…",
    operatingTitle: "Ile zebraliśmy?",
    currencyBasis: "Kwoty w przybliżeniu w USD",
    today: "Dzisiaj",
    todayInProgress: "Dzisiejszy dzień jeszcze się nie skończył.",
    collectionsTrend: "Wpływy i zwroty w czasie",
    collectionsTrendHint:
      "Płatności, zwroty i wpływy netto według daty księgowania.",
    showMetrics: "Więcej wskaźników",
    hideMetrics: "Mniej wskaźników",
    emptyHint: "Zmień daty albo usuń filtr, aby zobaczyć więcej wyników.",
    filterDisclosure: "Filtry",
    extra: {
      grossHint: "Subskrypcje {{subs}} · pakiety {{packs}} · ok. USD",
      newSubsHint:
        "Subskrypcje rozpoczęte w okresie · {{count}} pierwszych płatności",
      churn30Hint: "Zakończone w okresie · rezygnacje 30 dni {{rate}}",
      notLoaded: "Raport nie wczytany. Odśwież, aby spróbować ponownie.",
      firstPayments: "Pierwsze płatności za subskrypcje",
      openAll: "Otwórz wszystkie płatności",
      churnChart: "Rezygnacje w 30 dni",
      churnNote:
        "Subskrypcje zakończone w 30 dniach przed punktem ÷ aktywne na początku tych 30 dni",
      kindPack: "Pakiet kredytów",
      kindNew: "Pierwsza płatność za subskrypcję",
      kindRenewal: "Odnowienie",
      paid: "Opłacone",
      subscriptionNote: "Dane subskrypcji pomijają filtry rodzaju i waluty.",
      netHint:
        "Wpływy brutto pomniejszone o zwroty, zarejestrowane opłaty i przegrane obciążenia zwrotne.",
      mrrHint:
        "Opłacone subskrypcje na koniec okresu, z wyłączeniem zwróconych płatności. Płatności roczne rozkładają się na 12 miesięcy.",
      mrrChart: "MRR w czasie",
      mrrNote: "Przychód cykliczny z subskrypcji aktywnych w danym momencie.",
      churnRate: "{{rate}} subskrypcji aktywnych na początku okresu",
      seriesMrr: "MRR",
      seriesActive: "Aktywne subskrypcje",
      packUnknown: "Pakiet kredytów, rozmiar nieznany",
      filterIgnored: "Filtr rodzaju i waluty tu nie działa",
      processorAll: "Wszyscy operatorzy",
      currencyAll: "Wszystkie waluty",
    },
    group: {
      money: "Pieniądze",
      customers: "Klienci i subskrypcje",
      volume: "Wolumen płatności",
    },
    kpi: {
      grossRevenueUsd: "Wpływy przed zwrotami",
      netRevenueUsd: "Wpływy po zwrotach",
      refundsUsd: "Zwroty",
      mrrUsd: "MRR",
      payingCustomers: "Płacący klienci",
      activeSubscriptions: "Aktywne subskrypcje",
      newSubscriptions: "Nowe subskrypcje",
      churnedSubscriptions: "Anulowane",
      renewals: "Odnowienia",
      packPurchases: "Zakupy pakietów",
      disputes: "Spory",
      failedPayments: "Nieudane płatności",
    },
    hint: {
      grossRevenueUsd: "Otrzymane płatności przed zwrotami",
      netRevenueUsd: "Brutto minus zwroty wydane w okresie",
      refundsUsd: "Zrealizowane zwroty z wybranego okresu",
      mrrUsd: "Aktywne subskrypcje na koniec okresu, roczne / 12",
      payingCustomers: "Konta z co najmniej jedną pobraną płatnością",
      activeSubscriptions: "Aktywne na koniec okresu",
      newSubscriptions: "Subskrypcje rozpoczęte w okresie",
      churnedSubscriptions: "Subskrypcje zakończone w okresie",
      renewals: "Pobrane płatności za odnowienia",
      packPurchases: "Pobrane płatności za pakiety kredytów",
      disputes: "Obciążenia zwrotne otwarte w okresie",
      failedPayments: "Płatności nieudane w okresie",
    },
    chart: {
      kind: "Przychody według rodzaju",
      processor: "Przychody według operatora",
      flow: "Subskrypcje: nowe vs anulowane",
    },
    series: {
      pack: "Pakiety kredytów",
      newSubscription: "Nowe subskrypcje",
      renewal: "Odnowienia",
      new: "Nowe",
      churned: "Anulowane",
    },
    breakdown: {
      byPlan: "Według planu lub produktu",
      byCurrency: "Według waluty",
      byProcessor: "Według operatora",
      recent: "Ostatnie płatności",
      recentHint:
        "Kliknij płatność, żeby otworzyć ją w transakcjach operatora.",
      drillHint: "Kliknij wiersz, żeby przefiltrować raport.",
      plan: "Plan lub produkt",
      currency: "Waluta",
      processor: "Operator",
      payment: "Płatność",
    },
    column: {
      revenueUsd: "Przychód",
      amount: "Kwota oryginalna",
      payments: "Płatności",
      customers: "Klienci",
      failed: "Nieudane",
      refundsUsd: "Zwrócono",
      usd: "USD",
    },
    label: {
      creditPack: "Pakiet kredytów ({{credits}})",
      creditPackLarge: "Pakiet kredytów (2500)",
      pack: "Pakiet kredytów",
      newSubscription: "Nowa subskrypcja, plan nieznany",
      renewal: "Odnowienie, plan nieznany",
      rate: "1 {{currency}} = {{rate}} USD",
    },
    fxNote:
      "Kwoty Whop przeliczamy według zapisanego kursu EBC z dnia operacji. Wiersze walut pokazują kurs ważony dla wybranego okresu.",
    subscriptionNote:
      "Dane subskrypcji uwzględniają tylko filtry operatora i planu.",
    filter: {
      kind: "Rodzaj",
      provider: "Operator",
      currency: "Waluta",
      plan: "Plan",
      internal: "Z adminami",
    },
    empty: "Brak wpływów i zwrotów w tym okresie",
    includeInternal: "Uwzględnij adminów",
    answerZeroBoth:
      "Brak zebranych płatności w tym okresie (poprzedni okres również {{prior}}).",
    answerZeroNoPrior: "Brak zebranych płatności w tym okresie.",
    answerZeroFromPrior:
      "Brak zebranych płatności w tym okresie, spadek z {{prior}} w poprzednim okresie.",
    answerFromZero:
      "Zebrano {{current}} netto w tym okresie (wzrost z {{prior}} poprzednio).",
    answerUp:
      "Zebrano {{current}} netto, wzrost o {{change}} wobec {{prior}} w poprzednim okresie.",
    answerDown:
      "Zebrano {{current}} netto, spadek o {{change}} wobec {{prior}} w poprzednim okresie.",
    answerSteady:
      "Zebrano {{current}} netto, bez zmian wobec {{prior}} w poprzednim okresie.",
    preset7d: "Ostatnie 7 dni",
    preset30d: "Ostatnie 30 dni",
    presetThisMonth: "Ten miesiąc",
    preset90d: "90 dni",
    exportCsv: "Eksportuj CSV",
    copyCsv: "Kopiuj CSV",
    copiedCsv: "Skopiowano CSV",
    copyFailed: "Nie udało się skopiować CSV",
    widenTo90Days: "Rozszerz do 90 dni",
    resetFilters: "Resetuj filtry",
    todayPaceLabel: "Dzisiaj do {{time}} UTC ({{day}})",
    todayPaceHeadline: "{{net}} netto z {{count}} płatności",
    todayPaceDetail:
      "Brutto {{gross}}, zwroty {{refunds}} (w tym zapobiegawcze {{protective}})",
    todayPaceOpen: "Zobacz dzisiaj",
    whyMrrTitle: "Dlaczego MRR się zmienił",
    whyMrrSubtitle:
      "MRR od otwarcia do zamknięcia okresu oraz powody rezygnacji",
    mrrOpening: "MRR początkowy",
    mrrNew: "Nowe subskrypcje ({{count}})",
    mrrExpansion: "Rozszerzenia ({{count}})",
    mrrContraction: "Obniżenia ({{count}})",
    mrrChurned: "Rezygnacje ({{count}})",
    mrrClosing: "MRR końcowy",
    mrrNoMovement: "Brak zmian MRR subskrypcji w tym okresie.",
    cancellationsTitle: "Dlaczego anulowano",
    cancellationsEmpty: "Brak rezygnacji z subskrypcji w tym okresie.",
    cancellationCount: "{{count}} anulowanych",
    cancellationUnspecified: "Nie podano powodu",
    needsYouTitle: "Wymaga Twojej uwagi",
    needsYouSubtitle: "{{count}} spraw do sprawdzenia",
    needsYouEmptyTitle: "Nic nie wymaga uwagi w tym okresie",
    needsYouEmptyDetail:
      "Sprawdzono spory, nieudane odnowienia, zwroty powyżej 5% oraz rezygnacje.",
    attentionDisputesTitle: "{{count}} otwartych sporów",
    attentionDisputesDetail:
      "Spory otwarte w wybranym okresie wymagają weryfikacji.",
    attentionDisputesRule: "Reguła: Dowolny spór otwarty w okresie",
    attentionDisputesAction: "Otwórz płatności",
    attentionFailedTitle: "{{failed}} nieudanych płatności",
    attentionFailedWithGraceTitle:
      "{{failed}} nieudanych płatności, {{grace}} w okresie karencji",
    attentionFailedDetail:
      "Nieudane płatności lub odnowienia w karencji grożą utratą dostępu.",
    attentionFailedRule: "Reguła: Nieudane płatności lub odnowienia w karencji",
    attentionFailedAction: "Sprawdź nieudane",
    attentionRefundsTitle: "Zwroty wyniosły {{amount}}",
    attentionRefundsDetail:
      "Udział zwrotów to {{rate}} wpływów brutto w tym okresie.",
    attentionRefundsRule: "Reguła: Zwroty na poziomie co najmniej 5% brutto",
    attentionRefundsAction: "Zobacz zwroty",
    attentionChurnTitle: "Zakończono {{count}} subskrypcji",
    attentionChurnDetail:
      "Przejrzyj zakończone subskrypcje i powody rezygnacji.",
    attentionChurnRule: "Reguła: Subskrypcje zakończone w okresie",
    attentionChurnAction: "Zobacz anulowane",
    planAll: "Wszystkie plany",
    customDates: "Własne daty",
  },
  enums: {
    kind: {
      all: "Wszystko",
      pack: "Pakiety",
      newSubscription: "Pierwsze płatności",
      renewal: "Odnowienia",
    },
    paymentProvider: {
      stripe: "Stripe",
      nowpayments: "NOWPayments",
      whop: "Whop",
    },
    paymentStatus: {
      pending: "Oczekuje",
      processing: "W toku",
      succeeded: "Udana",
      failed: "Nieudana",
      canceled: "Anulowana",
      refunded: "Zwrócona",
      expired: "Wygasła",
    },
    plan: {
      subscription: "Starter",
      plus: "Plus",
      pro: "Pro",
      ultra: "Ultra",
    },
  },
};
