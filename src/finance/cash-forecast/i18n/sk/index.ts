import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Prognóza cash flow na 30 / 60 / 90 dní",
  titleShort: "Odhad hotovosti",
  description:
    "Pozri, koľko peňazí môžeš mať o 30, 60 a 90 dní. Otvor faktúry a odhadované platby daní, z ktorých odhad vychádza.",
  companyId: {
    label: "Spoločnosť",
    description: "Spoločnosť, pre ktorú sa zostavuje prognóza cash flow",
    placeholder: "Vybrať spoločnosť",
  },
  asOfDate: {
    label: "Rozhodujúci dátum",
    description:
      "Dátum ocenenia počiatočnej hotovosti a horizontov prognózy (UTC)",
    placeholder: "RRRR-MM-DD",
  },
  currency: {
    label: "Mena",
    description: "Jedna reportovacia mena (rôzne meny sa nikdy nemiešajú)",
    placeholder: "Predvolená mena",
  },
  usePaymentDelayAdjustment: {
    label: "Upraviť podľa omeškania platieb zákazníkov",
    description:
      "Posúva očakávané dátumy inkasa pohľadávok podľa historického priemerného omeškania zákazníka (0–90 dní)",
  },
  tags: {
    finance: "Financie",
    cashForecast: "Prognóza cash flow",
    planning: "Plánovanie",
  },
  response: {
    company: "Spoločnosť",
    currency: "Mena",
    asOfDate: "Rozhodujúci dátum",
    usePaymentDelayAdjustment: "Úprava omeškania aktívna",
    startingCash: "Začiatočná hotovosť",
    estimatedNetVatPayable: "Odhadovaná čistá DPH na úhradu",
    nextVatDueDate: "Najbližšia splatnosť DPH",
    customerDelaysAppliedCount: "Posunuté pohľadávky",
    horizonDays: "Horizont (dni)",
    endDate: "Koncový dátum",
    openingCash: "Začiatočná hotovosť",
    expectedInflows: "Očakávané príjmy",
    expectedOutflows: "Očakávané výdavky",
    netFlow: "Čistý tok",
    projectedClosingCash: "Predpokladaný konečný stav",
    minimumProjectedCash: "Minimálny predpokladaný stav",
    lowCashWarning: "Upozornenie na nízku hotovosť",
    bucket: "Časové pásmo",
    inflows: "Príjmy",
    outflows: "Výdavky",
    itemCount: "Položky",
    openInvoicesCount: "Otvorené faktúry",
    openBillsCount: "Otvorené záväzky",
    recurringSchedulesCount: "Pravidelné rozvrhy",
    glLinesCount: "Účtovné riadky",
    id: "ID udalosti",
    kind: "Zdroj",
    direction: "Smer",
    sourceId: "ID zdroja",
    reference: "Referencia",
    counterparty: "Partner",
    dueDate: "Splatnosť",
    expectedDate: "Očakávaný dátum",
    appliedDelayDays: "Omeškanie (dni)",
    amount: "Suma",
    confidence: "Istota",
  },
  buckets: {
    overdue: "Po splatnosti",
    days_0_30: "0–30 dní",
    days_31_60: "31–60 dní",
    days_61_90: "61–90 dní",
    beyond_90: "Nad 90 dní",
  },
  kinds: {
    AR_INVOICE: "Vydaná faktúra",
    RECURRING_INVOICE: "Pravidelná faktúra",
    AP_BILL: "Dodávateľská faktúra",
    TAX_VAT_ESTIMATE: "Odhad čistej DPH",
  },
  directions: {
    inflow: "Príjem",
    outflow: "Výdavok",
  },
  confidences: {
    committed: "Záväzné",
    scheduled: "Naplánované",
    estimated: "Odhadované",
  },
  widget: {
    closingIncludesOverdue:
      "Odhadovaný konečný zostatok zahŕňa aj príjmy a platby po splatnosti.",
    back: "Späť",
    selectCompany:
      "Vyberte spoločnosť na zobrazenie prognózy cash flow na 30 / 60 / 90 dní.",
    selectCompanyHint:
      "Začína zo zaúčtovaných zostatkov pokladnice a banky v jednej mene.",
    horizonCardTitle: "{{days}}-dňová prognóza",
    horizonClosingLabel: "Konečný stav",
    horizonMinLabel: "Min. hotovosť: {{amount}}",
    horizonNetLabel: "Čistý tok: {{amount}}",
    lowCashAlertTitle: "Predpokladaný záporný stav hotovosti",
    lowCashAlertBody:
      "Predpokladaná likvidita klesá na {{amount}} v rámci 90-dňového horizontu. Skontrolujte nadchádzajúce výdavky a pohľadávky po splatnosti.",
    excludedCurrencyTitle: "Iné meny vylúčené",
    excludedCurrencyBody:
      "Aby sa nemiešali rôzne meny, doklady v iných menách sú vylúčené zo súčtov v {{currency}}: {{details}}.",
    excludedCurrencyItem:
      "{{currency}} ({{invoices}} faktúr, {{bills}} záväzkov, {{schedules}} rozvrhov, {{glLines}} riadkov GL)",
    delayAppliedNote:
      "Historické omeškanie zákazníkov posunulo {{count}} pohľadávku/y.",
    delayDisabledNote:
      "Zobrazujú sa zmluvné dátumy splatnosti bez historickej úpravy omeškania.",
    bucketTableTitle: "Peňažné toky podľa obdobia",
    itemsTableTitle: "Rozpis nadchádzajúcich peňažných tokov",
    filterAll: "Všetky ({{count}})",
    filterInflows: "Príjmy ({{count}})",
    filterOutflows: "Výdavky ({{count}})",
    colBucket: "Pásmo",
    colInflows: "Príjmy",
    colOutflows: "Výdavky",
    colNetFlow: "Čistý tok",
    colCount: "Položky",
    colSource: "Zdroj",
    colReference: "Referencia",
    colCounterparty: "Partner",
    colDueDate: "Splatnosť",
    colExpectedDate: "Očakávané",
    colConfidence: "Istota",
    colAmount: "Suma",
    delayBadge: "+{{days}}d omeškanie",
    emptyItems: "Pre zvolený filter sa nenašli žiadne peňažné udalosti.",
    downloadCsv: "Stiahnuť CSV",
    copyCsv: "Kopírovať CSV",
    copiedCsv: "Skopírované",
    copyFailed: "Kopírovanie zlyhalo",
    openTaxCalendar: "Daňový kalendár",
  },
  errors: {
    unauthorized: {
      title: "Neautorizované",
      description: "Prihláste sa pre zobrazenie prognózy cash flow.",
    },
    forbidden: {
      title: "Prístup zamietnutý",
      description:
        "Nemáte oprávnenie zobraziť prognózu cash flow tejto spoločnosti.",
    },
    validation: {
      title: "Neplatné parametre",
      description: "Zadajte platnú spoločnosť, menu a rozhodujúci dátum.",
    },
    notFound: {
      title: "Spoločnosť nenájdená",
      description: "Požadovaná spoločnosť sa nenašla.",
    },
    conflict: {
      title: "Konflikt",
      description: "Požiadavku na prognózu cash flow sa nepodarilo dokončiť.",
    },
    server: {
      title: "Chyba servera",
      description: "Nepodarilo sa vypočítať prognózu cash flow.",
    },
    network: {
      title: "Chyba siete",
      description: "Nepodarilo sa spojiť so serverom.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Pri výpočte prognózy cash flow nastala neočakávaná chyba.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Formulár obsahuje neuložené zmeny.",
    },
  },
  success: {
    title: "Prognóza načítaná",
    description:
      "Prognóza cash flow na 30 / 60 / 90 dní bola úspešne vypočítaná.",
  },
};
