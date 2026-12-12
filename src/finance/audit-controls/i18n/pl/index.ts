import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "księgowość",
    anomalyDetection: "wykrywanie nieprawidłowości",
    audit: "kontrola",
  },
  rules: {
    UNUSUAL_JOURNAL_ENTRY: "Nietypowy zapis księgowy",
    SUPPLIER_IBAN_CHANGE: "Zmiana konta bankowego dostawcy",
    UNPUBLISHED_SUPPLIER_IBAN: "Nieopublikowane konto dostawcy",
    SUSPICIOUS_SUPPLIER_PAYMENT: "Podejrzana płatność dla dostawcy",
    UNRECORDED_LIABILITY: "Możliwe niezaksięgowane zobowiązanie",
    MARGIN_DETERIORATION: "Spadek marży",
    FINANCIAL_WEAKNESS: "Słabość finansowa",
    RATIO_ANOMALY: "Skok wskaźnika",
    CONTRACT_PRICE_MISMATCH: "Cena niezgodna z umową",
  },
  severity: {
    HIGH: "Wysoka",
    MEDIUM: "Średnia",
    LOW: "Niska",
  },
  status: {
    OPEN: "Otwarte",
    INVESTIGATING: "W trakcie sprawdzania",
    RESOLVED_VALID: "Sprawdzone, w porządku",
    CONFIRMED_ISSUE: "Potwierdzony problem",
  },
  subKind: {
    WEEKEND_POSTING: "Zaksięgowane w weekend",
    ROUND_AMOUNT: "Duża okrągła kwota",
    STATISTICAL_OUTLIER: "Dużo powyżej zwykłej kwoty",
    UNUSUAL_ACCOUNT_SIDE: "Nietypowa strona Wn lub Ma",
    IBAN_CHANGED: "Nowe konto bankowe",
    IBAN_NOT_PUBLISHED: "Konto spoza opublikowanej listy",
    SPLIT_BELOW_THRESHOLD: "Podzielone poniżej limitu akceptacji",
    RAPID_DUPLICATE_AMOUNT: "Ta sama kwota dwa razy",
    POST_CUTOFF_BILL: "Faktura wprowadzona po końcu okresu",
    POST_CUTOFF_BANK_OUTFLOW: "Płatność po końcu okresu",
    GROSS_MARGIN_DROP: "Spadek marży brutto",
    OPERATING_MARGIN_DROP: "Spadek marży operacyjnej",
    NET_MARGIN_DROP: "Spadek marży netto",
    LOW_QUICK_RATIO_L2: "Szybki wskaźnik płynności poniżej 1",
    NEGATIVE_EQUITY: "Ujemny kapitał własny",
    HIGH_DEBT_RATIO: "Wysoki wskaźnik zadłużenia",
    PERIOD_RATIO_SPIKE: "Gwałtowna zmiana wskaźnika",
    CONTRACT_PRICE_ABOVE: "Cena wyższa niż w umowie",
    CONTRACT_PRICE_BELOW: "Cena niższa niż w umowie",
    CONTRACT_ITEM_MISSING: "Pozycji nie ma w umowie",
  },
  metric: {
    GROSS_MARGIN: "Marża brutto",
    OPERATING_MARGIN: "Marża operacyjna",
    NET_MARGIN: "Marża netto",
    QUICK_RATIO_L2: "Szybki wskaźnik płynności",
    TOTAL_EQUITY: "Kapitał własny",
    DEBT_RATIO: "Wskaźnik zadłużenia",
    CASH_RATIO: "Wskaźnik płynności gotówkowej",
    CURRENT_RATIO: "Wskaźnik bieżącej płynności",
    EQUITY_RATIO: "Wskaźnik kapitału własnego",
    ASSET_TURNOVER: "Rotacja aktywów",
  },
  weekday: {
    SUNDAY: "Niedziela",
    MONDAY: "Poniedziałek",
    TUESDAY: "Wtorek",
    WEDNESDAY: "Środa",
    THURSDAY: "Czwartek",
    FRIDAY: "Piątek",
    SATURDAY: "Sobota",
  },
  side: {
    DEBIT: "Wn",
    CREDIT: "Ma",
  },
  findings: {
    UNUSUAL_JOURNAL_ENTRY: {
      title: "Nietypowy zapis księgowy",
      summary:
        "Zapis {{entryNumber}} z {{entryDate}} na {{amount}} nie przechodzi kontroli: {{kindCount}}.",
    },
    SUPPLIER_IBAN_CHANGE: {
      title: "Dostawca zmienił konto bankowe",
      summary:
        "Faktura {{billNumber}} od {{supplierName}} podaje konto {{newIban}}, a wcześniejsze faktury {{previousIban}}. Zanim zapłacisz, potwierdź zmianę telefonicznie u dostawcy.",
    },
    UNPUBLISHED_SUPPLIER_IBAN: {
      title: "Faktura wskazuje nieopublikowane konto",
      summary:
        "Faktura {{billNumber}} od {{supplierName}} wskazuje konto {{newIban}}, którego nie ma na opublikowanej liście kont dostawcy (sprawdzono {{verifiedOn}}). Płać tylko na opublikowane konto, inaczej możesz odpowiadać za VAT dostawcy.",
    },
    SUSPICIOUS_SUPPLIER_PAYMENT: {
      title: "Podejrzana płatność dla dostawcy",
      summarySplit:
        "Faktury od {{supplierName}} ({{billCount}}) z {{windowDays}} dni dają razem {{combinedAmount}}. Każda z osobna mieści się poniżej limitu akceptacji {{threshold}}.",
      summaryDuplicate:
        "{{supplierName}} zafakturował {{amount}} dwa razy w ciągu {{windowDays}} dni ({{billNumber}}).",
    },
    UNRECORDED_LIABILITY: {
      title: "Możliwe niezaksięgowane zobowiązanie",
      summaryBill:
        "Faktura {{billNumber}} od {{supplierName}} jest z {{issueDate}}, ale wprowadzono ją {{recordedDate}}, po końcu okresu {{periodTo}}.",
      summaryBank:
        "Płatność {{amount}} dla {{counterparty}} z {{recordedDate}} może dotyczyć okresu do {{periodTo}}, a nie ma do niej faktury ani rozliczenia międzyokresowego.",
    },
    MARGIN_DETERIORATION: {
      title: "Marża spadła",
      summary:
        "{{metric}} spadła z {{prior}} do {{current}} ({{deltaBps}} punktów bazowych).",
    },
    FINANCIAL_WEAKNESS: {
      title: "Słabość finansowa",
      summaryQuickRatio:
        "Szybki wskaźnik płynności wynosi {{current}}, poniżej {{threshold}}: aktywa krótkoterminowe nie pokrywają krótkoterminowych długów.",
      summaryNegativeEquity:
        "Kapitał własny jest ujemny ({{current}}): zobowiązania przewyższają majątek.",
      summaryDebtRatio:
        "Wskaźnik zadłużenia wynosi {{current}}, powyżej {{threshold}}.",
    },
    RATIO_ANOMALY: {
      title: "Gwałtowna zmiana wskaźnika",
      summary:
        "{{metric}}: zmiana z {{prior}} na {{current}} ({{deltaPercent}}) względem poprzedniego okresu.",
    },
    CONTRACT_PRICE_MISMATCH: {
      title: "Cena niezgodna z umową",
      summary:
        "{{documentNumber}} dla {{counterparty}}: {{lineDescription}} po {{billedPrice}}, a umowa {{contractNumber}} mówi {{agreedPrice}}. Różnica {{amount}}.",
      summaryNotInContract:
        "{{documentNumber}} dla {{counterparty}}: {{lineDescription}} po {{billedPrice}}, a umowa {{contractNumber}} tej pozycji nie obejmuje.",
    },
  },
  evidence: {
    agreedPrice: "Cena z umowy",
    billedPrice: "Cena na dokumencie",
    contractNumber: "Umowa",
    documentNumber: "Dokument",
    lineDescription: "Pozycja",
    quantity: "Ilość",
    account: "Konto",
    amount: "Kwota",
    billNumber: "Faktura",
    billNumbers: "Faktury",
    changeBps: "Zmiana (punkty bazowe)",
    changePercent: "Zmiana",
    combinedAmount: "Łączna kwota",
    counterparty: "Kontrahent",
    current: "Obecnie",
    dayOfWeek: "Dzień tygodnia",
    entryDate: "Data zapisu",
    entryNumber: "Zapis",
    historicalCount: "Wcześniejsze zapisy",
    issueDate: "Data faktury",
    mean: "Średnia",
    median: "Mediana",
    metric: "Wskaźnik",
    newIban: "Nowe konto bankowe",
    verifiedOn: "Rejestr sprawdzony",
    previousBill: "Wcześniejsza faktura",
    previousIban: "Wcześniejsze konto bankowe",
    prior: "Wcześniej",
    recordedDate: "Wprowadzono",
    side: "Strona",
    stddev: "Odchylenie standardowe",
    supplier: "Dostawca",
    supplierTaxId: "NIP dostawcy",
    threshold: "Limit",
    windowDays: "Okno (dni)",
    zScore: "Wynik Z",
  },
  fields: {
    approvalThreshold: "Limit akceptacji",
    companyId: "Firma",
    currency: "Waluta",
    existingFindings: "Już znane",
    finding: "Ustalenie",
    findingId: "Ustalenie",
    findings: "Ustalenia",
    newFindings: "Nowe ustalenia",
    periodFrom: "Od",
    periodTo: "Do",
    previousStatus: "Poprzedni status",
    profileConfigured: "Profil kraju ustawiony",
    profileId: "Profil kraju",
    resolutionNote: "Notatka",
    ruleCode: "Kontrola",
    scannedRules: "Wykonane kontrole",
    severity: "Waga",
    skippedRules: "Pominięte kontrole",
    status: "Status",
    summary: "Podsumowanie",
    targetStatus: "Nowy status",
    total: "Razem",
  },
  placeholders: {
    approvalThreshold: "5000",
    periodFrom: "2026-01-01",
    periodTo: "2026-12-31",
    resolutionNote: "Co sprawdzono i co ustalono",
  },
  list: {
    title: "Kontrole księgowe",
    titleShort: "Kontrole",
    description:
      "Przeszukuje księgi pod kątem zapisów weekendowych, zmienionych kont dostawców, dzielonych faktur, spóźnionych zobowiązań i spadających marż. Każde ustalenie prowadzi do dowodów.",
    success: "Wczytano ustalenia",
    pickCompany: "Wybierz firmę, aby zobaczyć jej ustalenia z kontroli.",
    scanAction: "Uruchom kontrolę",
    reviewAction: "Oceń",
    back: "Wstecz",
    allRules: "Wszystkie kontrole",
    allSeverities: "Każda waga",
    allStatuses: "Każdy status",
    openHigh: "Otwarte, wysokie",
    openMedium: "Otwarte, średnie",
    openLow: "Otwarte, niskie",
    investigating: "W trakcie sprawdzania",
    resolvedValid: "Sprawdzone, w porządku",
    confirmedIssues: "Potwierdzone problemy",
    empty: "Brak ustaleń. Uruchom kontrolę dla wybranego okresu.",
    truncatedNotice:
      "Widać {{shown}} z {{total}} ustaleń. Zawęź filtry, aby zobaczyć resztę.",
    draftTitle: "Limity w wersji roboczej",
    draftNotice:
      "Limity tych kontroli to wersja robocza dla Twojego kraju. Niech księgowy je potwierdzi, zanim uznasz czysty wynik za pewny.",
    ibanOnly: "Nadal możesz sprawdzać zmiany na rachunkach dostawców.",
    notConfiguredTitle: "Brak konfiguracji",
    notConfiguredCountry:
      "Kontrole nie są jeszcze skonfigurowane dla kraju tej firmy.",
    notConfiguredCurrency:
      "Kontrole nie są jeszcze skonfigurowane dla waluty tej firmy.",
    periodLabel: "Okres",
    detectedLabel: "Wykryto",
    reviewedAtLabel: "Oceniono",
    resolutionNoteLabel: "Notatka z oceny",
    affectedAccountsTitle: "Konta stojące za zmianą",
    deltaLabel: "Zmiana",
  },
  scan: {
    title: "Uruchom kontrolę",
    titleShort: "Kontrola",
    description:
      "Wykonuje wszystkie kontrole dla okresu. Raz ocenione ustalenie nigdy nie wraca jako otwarte ani nie powstaje drugi raz.",
    success: "Kontrola zakończona",
  },
  resolve: {
    title: "Oceń ustalenie z kontroli",
    titleShort: "Oceń ustalenie",
    description:
      "Ustal wynik ustalenia i dodaj notatkę. Każda zmiana zapisuje, kto i kiedy ją wprowadził.",
    success: "Zaktualizowano ustalenie",
  },
  errors: {
    validation: {
      title: "Błędne dane",
      description: "Sprawdź pola i spróbuj ponownie.",
    },
    unauthorized: {
      title: "Nie zalogowano",
      description: "Zaloguj się, aby zobaczyć kontrole.",
    },
    forbidden: {
      title: "Brak dostępu",
      description: "Nie masz uprawnień do kontroli tej firmy.",
    },
    notFound: {
      title: "Nie znaleziono",
      description: "Nie znaleziono ustalenia z kontroli.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Ustalenie zmieniło się w międzyczasie. Odśwież i spróbuj ponownie.",
    },
    network: {
      title: "Błąd sieci",
      description: "Brak połączenia z serwerem. Spróbuj ponownie.",
    },
    server: {
      title: "Błąd serwera",
      description: "Kontrole nieoczekiwanie się nie powiodły.",
    },
    unknown: {
      title: "Nieoczekiwany błąd",
      description: "Wystąpił nieoczekiwany błąd.",
    },
    unsavedChanges: {
      title: "Niezapisane zmiany",
      description: "Zapisz lub odrzuć zmiany, zanim opuścisz stronę.",
    },
    findingNotFound: "Nie znaleziono tego ustalenia dla tej firmy.",
    invalidPeriod:
      "Data początkowa musi być taka sama jak końcowa lub wcześniejsza.",
    periodTooLong: "Kontrola obejmuje najwyżej 10 lat.",
    noChange: "Ustalenie ma już ten status.",
    noteRequired: "Napisz, co sprawdzono.",
    notConfiguredCountry:
      "Kontrole nie są jeszcze skonfigurowane dla kraju tej firmy.",
    notConfiguredCurrency:
      "Kontrole nie są jeszcze skonfigurowane dla waluty tej firmy.",
  },
};
