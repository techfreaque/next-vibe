import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Daňový kalendár povinností",
  titleShort: "Daňový kalendár",
  description:
    "Zákonné daňové termíny podľa profilu krajiny, párovanie so zaevidovanými podaniami a priame odkazy na návrhy.",
  companyId: {
    label: "Spoločnosť",
    description: "Spoločnosť, pre ktorú sa zostavuje daňový kalendár",
    placeholder: "Vybrať spoločnosť",
  },
  asOfDate: {
    label: "Rozhodujúci dátum",
    description: "Referenčný dátum pre výpočet stavu lehôt (UTC)",
    placeholder: "RRRR-MM-DD",
  },
  horizonDays: {
    label: "Horizont (dni)",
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
    VAT_RETURN: "Daňové priznanie k DPH",
    VAT_CONTROL_STATEMENT: "Kontrolný výkaz DPH",
    EC_SALES_LIST: "Súhrnný výkaz DPH",
    ANNUAL_INCOME_TAX: "Ročné daňové priznanie k dani z príjmov",
    FINANCIAL_STATEMENTS: "Riadna účtovná závierka",
    QUARTERLY_TAX_ADVANCE: "Štvrťročný preddavok na daň",
  },
  statuses: {
    OVERDUE: "Po splatnosti",
    DUE_SOON: "Čoskoro",
    PREPARED: "Pripravené",
    UPCOMING: "Nadchádzajúce",
    FILED: "Podané",
  },
  widget: {
    back: "Späť",
    selectCompany: "Vyberte spoločnosť na zobrazenie daňového kalendára.",
    selectCompanyHint:
      "Termíny sa automaticky prispôsobujú profilu krajiny a aktívnemu daňovému režimu.",
    windowRange: "Okno: {{from}} – {{to}}",
    disclaimerTitle: "Plánovacie upozornenie",
    filterAll: "Všetky ({{count}})",
    filterAction: "Vyžadujú akciu ({{count}})",
    filterFiled: "Podané ({{count}})",
    colObligation: "Povinnosť",
    colPeriod: "Obdobie",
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
    openDraft: "Otvoriť návrh",
    openFilings: "Zobraziť podania",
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
