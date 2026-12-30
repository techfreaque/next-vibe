import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Prognoza Przepływów Pieniężnych 30 / 60 / 90 Dni",
  titleShort: "Prognoza gotówki",
  description:
    "Sprawdź, ile pieniędzy możesz mieć za 30, 60 i 90 dni. Otwórz faktury i szacowane płatności podatkowe, z których wynika saldo.",
  companyId: {
    label: "Firma",
    description: "Firma, dla której sporządzana jest prognoza płynności",
    placeholder: "Wybierz firmę",
  },
  asOfDate: {
    label: "Data odniesienia",
    description: "Data wyceny początkowego salda gotówki i horyzontów (UTC)",
    placeholder: "RRRR-MM-DD",
  },
  currency: {
    label: "Waluta",
    description: "Jedna waluta raportu (waluty nigdy nie są mieszane)",
    placeholder: "Domyślna firmy",
  },
  usePaymentDelayAdjustment: {
    label: "Uwzględnij opóźnienia płatnicze klientów",
    description:
      "Przesuwa oczekiwane daty wpływu należności o średnie historyczne opóźnienie klienta (0–90 dni)",
  },
  tags: {
    finance: "Finanse",
    cashForecast: "Prognoza Gotówki",
    planning: "Planowanie",
  },
  response: {
    company: "Firma",
    currency: "Waluta",
    asOfDate: "Data odniesienia",
    usePaymentDelayAdjustment: "Korekta opóźnień aktywna",
    startingCash: "Gotówka początkowa",
    estimatedNetVatPayable: "Szacowany VAT do zapłaty",
    nextVatDueDate: "Najbliższy termin VAT",
    customerDelaysAppliedCount: "Skorygowane należności",
    horizonDays: "Horyzont (dni)",
    endDate: "Data końcowa",
    openingCash: "Saldo początkowe",
    expectedInflows: "Oczekiwane wpływy",
    expectedOutflows: "Oczekiwane wypływy",
    netFlow: "Przepływ netto",
    projectedClosingCash: "Prognozowane saldo końcowe",
    minimumProjectedCash: "Minimalne prognozowane saldo",
    lowCashWarning: "Ostrzeżenie o niskiej płynności",
    bucket: "Przedział",
    inflows: "Wpływy",
    outflows: "Wypływy",
    itemCount: "Pozycje",
    openInvoicesCount: "Otwarte faktury",
    openBillsCount: "Otwarte rachunki",
    recurringSchedulesCount: "Harmonogramy cykliczne",
    glLinesCount: "Wiersze GL",
    id: "ID zdarzenia",
    kind: "Źródło",
    direction: "Kierunek",
    sourceId: "ID źródła",
    reference: "Referencja",
    counterparty: "Kontrahent",
    dueDate: "Termin płatności",
    expectedDate: "Oczekiwana data",
    appliedDelayDays: "Opóźnienie (dni)",
    amount: "Kwota",
    confidence: "Pewność",
  },
  buckets: {
    overdue: "Przeterminowane",
    days_0_30: "0–30 dni",
    days_31_60: "31–60 dni",
    days_61_90: "61–90 dni",
    beyond_90: "Powyżej 90 dni",
  },
  kinds: {
    AR_INVOICE: "Faktura sprzedaży",
    RECURRING_INVOICE: "Faktura cykliczna",
    AP_BILL: "Faktura kosztowa",
    TAX_VAT_ESTIMATE: "Szacowany VAT",
  },
  directions: {
    inflow: "Wpływ",
    outflow: "Wypływ",
  },
  confidences: {
    committed: "Zatwierdzone",
    scheduled: "Zaplanowane",
    estimated: "Szacowane",
  },
  widget: {
    closingIncludesOverdue:
      "Prognozowane saldo końcowe obejmuje również zaległe wpływy i płatności.",
    back: "Wstecz",
    selectCompany:
      "Wybierz firmę, aby zobaczyć prognozę płynności na 30 / 60 / 90 dni.",
    selectCompanyHint:
      "Rozpoczyna od zaksięgowanych sald kasy i banku w jednej walucie.",
    horizonCardTitle: "Prognoza {{days}}-dniowa",
    horizonClosingLabel: "Saldo końcowe",
    horizonMinLabel: "Minimum: {{amount}}",
    horizonNetLabel: "Netto: {{amount}}",
    lowCashAlertTitle: "Prognozowane ujemne saldo gotówki",
    lowCashAlertBody:
      "Prognozowana płynność spada do {{amount}} w horyzoncie 90 dni. Sprawdź nadchodzące wypływy i zaległe należności.",
    excludedCurrencyTitle: "Wykluczono inne waluty",
    excludedCurrencyBody:
      "Aby nie mieszać walut, dokumenty w innych walutach zostały wykluczone z sum w {{currency}}: {{details}}.",
    excludedCurrencyItem:
      "{{currency}} ({{invoices}} faktur, {{bills}} rachunków, {{schedules}} harmonogramów, {{glLines}} wierszy GL)",
    delayAppliedNote:
      "Historyczne opóźnienia klientów przesunęły {{count}} należność(ci).",
    delayDisabledNote:
      "Wyświetlane są umowne terminy płatności bez korekty opóźnień.",
    bucketTableTitle: "Przepływy według przedziału",
    itemsTableTitle: "Szczegółowe nadchodzące zdarzenia pieniężne",
    filterAll: "Wszystkie ({{count}})",
    filterInflows: "Wpływy ({{count}})",
    filterOutflows: "Wypływy ({{count}})",
    colBucket: "Przedział",
    colInflows: "Wpływy",
    colOutflows: "Wypływy",
    colNetFlow: "Netto",
    colCount: "Pozycje",
    colSource: "Źródło",
    colReference: "Referencja",
    colCounterparty: "Kontrahent",
    colDueDate: "Termin",
    colExpectedDate: "Oczekiwana",
    colConfidence: "Pewność",
    colAmount: "Kwota",
    delayBadge: "+{{days}}d opóźnienia",
    emptyItems: "Brak nadchodzących zdarzeń pieniężnych dla tego filtra.",
    downloadCsv: "Pobierz CSV",
    copyCsv: "Kopiuj CSV",
    copiedCsv: "Skopiowano",
    copyFailed: "Błąd kopiowania",
    openTaxCalendar: "Kalendarz Podatkowy",
  },
  errors: {
    unauthorized: {
      title: "Brak autoryzacji",
      description: "Zaloguj się, aby zobaczyć prognozę przepływów pieniężnych.",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Nie masz uprawnień do prognozy płynności tej firmy.",
    },
    validation: {
      title: "Nieprawidłowe parametry",
      description: "Podaj poprawną firmę, walutę i datę odniesienia.",
    },
    notFound: {
      title: "Nie znaleziono firmy",
      description: "Żądana firma nie została znaleziona.",
    },
    conflict: {
      title: "Konflikt",
      description: "Nie udało się ukończyć prognozy przepływów.",
    },
    server: {
      title: "Błąd serwera",
      description: "Nie udało się obliczyć prognozy płynności.",
    },
    network: {
      title: "Błąd sieci",
      description: "Nie udało się połączyć z serwerem.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description: "Wystąpił nieoczekiwany błąd podczas tworzenia prognozy.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Formularz zawiera niezapisane zmiany.",
    },
  },
  success: {
    title: "Prognoza załadowana",
    description: "Prognoza przepływów 30 / 60 / 90 dni została obliczona.",
  },
};
