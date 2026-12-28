import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Daňové termíny",
  titleShort: "Daňové termíny",
  description:
    "Zistite, čo a dokedy treba podať a kde pripraviť jednotlivé priznania.",
  companyId: {
    label: "Spoločnosť",
    description: "Spoločnosť, pre ktorú sa zostavuje daňový kalendár",
    placeholder: "Vybrať spoločnosť",
  },
  asOfDate: {
    label: "K dátumu",
    description: "Referenčný dátum pre výpočet stavu lehôt (UTC)",
    placeholder: "RRRR-MM-DD",
  },
  horizonDays: {
    label: "Pozrieť dopredu",
    description: "Počet dní dopredu na zobrazenie daňových povinností (30–400)",
    placeholder: "120",
  },
  tags: {
    tax: "Dane",
    calendar: "Daňový kalendár",
    compliance: "Súlad",
  },
  response: {
    company: "Spoločnosť",
    country: "Profil krajiny",
    genericProfile: "Všeobecný daňový profil (odhadované termíny)",
    taxRegime: "Daňový režim",
    asOfDate: "Rozhodujúci dátum",
    horizonDays: "Horizont (dni)",
    windowFrom: "Začiatok okna",
    windowTo: "Koniec okna",
    disclaimer: "Zákonné upozornenie",
    total: "Celkom povinností",
    overdueCount: "Po splatnosti",
    dueSoonCount: "Blížiaci sa termín",
    upcomingCount: "Nadchádzajúce",
    preparedCount: "Pripravené",
    filedCount: "Podané",
    id: "ID povinnosti",
    kind: "Povinnosť",
    periodLabel: "Obdobie",
    periodFrom: "Začiatok obdobia",
    periodTo: "Koniec obdobia",
    statutoryDate: "Zákonný dátum",
    dueDate: "Termín podania",
    shiftedFromWeekend: "Posun z víkendu",
    daysUntilDue: "Dní do termínu",
    status: "Stav",
    filingId: "ID podania",
    submittedAt: "Podané dňa",
    receiptReference: "Referencia potvrdenia",
    toolAlias: "Cieľový nástroj",
    formCode: "Tlačivo",
    ruleNote: "Zákonné pravidlo",
  },
  disclaimer:
    "Plánovací kalendár podľa štandardných zákonných pravidiel. Individuálne odklady, štvrťročné zdaňovacie obdobia a štátne sviatky si overte u svojho účtovníka.",
  kinds: {
    VAT_RETURN: "Priznanie k DPH",
    VAT_CONTROL_STATEMENT: "Kontrolný výkaz DPH",
    EC_SALES_LIST: "Súhrnný výkaz EÚ",
    ANNUAL_INCOME_TAX: "Ročné daňové priznanie",
    FINANCIAL_STATEMENTS: "Ročná účtovná závierka",
    QUARTERLY_TAX_ADVANCE: "Štvrťročný preddavok na daň",
  },
  statuses: {
    OVERDUE: "Po splatnosti",
    DUE_SOON: "Čoskoro splatné",
    PREPARED: "Pripravené",
    UPCOMING: "Nadchádzajúce",
    FILED: "Podané",
  },
  widget: {
    back: "Späť",
    selectCompany: "Vyberte spoločnosť na zobrazenie daňového kalendára.",
    selectCompanyHint:
      "Termíny sa automaticky prispôsobujú profilu krajiny a aktívnemu daňovému režimu.",
    windowRange: "{{from}} – {{to}}",
    disclaimerTitle: "Plánovacie upozornenie",
    filterAll: "Všetky ({{count}})",
    filterAction: "Treba spraviť ({{count}})",
    filterFiled: "Podané ({{count}})",
    colObligation: "Čo",
    colPeriod: "Za obdobie",
    colDueDate: "Termín",
    colStatus: "Stav",
    colAction: "Akcia",
    weekendShifted:
      "Termín sa posunul z {{statutory}}, pretože pripadol na víkend.",
    daysOverdue: "{{days}} po termíne",
    dueToday: "Splatné dnes",
    filedOn: "Podané {{date}}",
    emptyFiltered:
      "Pre zvolený filter sa v tomto období nenašli žiadne povinnosti.",
    openDraft: "Pripraviť",
    openFilings: "Otvoriť podania",
    downloadCsv: "Stiahnuť CSV",
    copyCsv: "Kopírovať CSV",
    copiedCsv: "Skopírované",
    copyFailed: "Kopírovanie zlyhalo",
    horizonPreset: "{{days}} dní",
  },
  errors: {
    unauthorized: {
      title: "Neautorizované",
      description: "Prihláste sa pre zobrazenie daňového kalendára.",
    },
    forbidden: {
      title: "Prístup zamietnutý",
      description:
        "Nemáte oprávnenie zobraziť daňový kalendár tejto spoločnosti.",
    },
    validation: {
      title: "Neplatné parametre",
      description:
        "Zadajte platnú spoločnosť, dátum a horizont medzi 30 a 400 dňami.",
    },
    notFound: {
      title: "Spoločnosť nenájdená",
      description: "Požadovaná spoločnosť sa nenašla.",
    },
    conflict: {
      title: "Konflikt",
      description: "Požiadavku na daňový kalendár sa nepodarilo dokončiť.",
    },
    server: {
      title: "Chyba servera",
      description: "Nepodarilo sa vypočítať daňový kalendár.",
    },
    network: {
      title: "Chyba siete",
      description: "Nepodarilo sa spojiť so serverom.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description:
        "Pri zostavovaní daňového kalendára nastala neočakávaná chyba.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Formulár obsahuje neuložené zmeny.",
    },
  },
  success: {
    title: "Daňový kalendár načítaný",
    description: "Zákonné daňové povinnosti boli úspešne vypočítané.",
  },
};
