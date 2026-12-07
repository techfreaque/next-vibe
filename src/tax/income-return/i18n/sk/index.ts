import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Daňové priznanie k dani z príjmov",
  description:
    "Pripravte podklady zo zaúčtovaných dokladov alebo daňovej evidencie a doplňte chýbajúce údaje k priznaniu.",
  worksheet: "Podklady k dani z príjmov",
  xmlWithheld: "K týmto podkladom nie je dostupný XML súbor na podanie.",
  instructions: "Oficiálne poučenie",
  download: "Stiahnuť podklady",
  copy: "Kopírovať podklady",
  copied: "Podklady sú skopírované",
  copyError: "Podklady sa nepodarilo skopírovať",
  trace: "Sumy a zdroje",
  remaining: "Čo overiť pred podaním",
  template: "Vložiť šablónu podkladov",
  personalHelp:
    "Prístup k podkladom fyzickej osoby má len aktívny vlastník firmy. Uvádzajte odkazy na doklady bez osobných identifikátorov.",
  prepare: "Pripraviť podklady",
  fields: {
    company: "Firma",
    year: "Kalendárny daňový rok",
    taxpayer: "Daňovník",
    kind: "Druh priznania",
    evidence: "Dokladové podklady",
    evidenceHelp:
      "Voliteľné údaje vo formáte JSON. Ku každej sume uveďte jedinečný odkaz na doklad a položku. Prázdny zoznam s odkazom potvrdzuje nulovú sumu. Pri paušále uveďte metódu flat, stav DPH none alebo partYear a doklady o oprávnenosti a zaplatenom poistnom.",
  },
  kind: {
    original: "Riadne priznanie",
    corrective: "Opravné priznanie pred lehotou",
    supplementary: "Dodatočné priznanie po lehote",
  },
  taxpayer: {
    corporation: "Právnická osoba",
    self: "Moje príjmy zo živnosti",
  },
  errors: {
    forbidden: "K tejto firme alebo daňovníkovi nemáte prístup.",
    invalid: "Skontrolujte rozsah, roky a duplicitné odkazy.",
    evidence: "Skontrolujte formát podkladov, sumy a povinné odkazy.",
    server: "Podklady k dani z príjmov sa nepodarilo pripraviť.",
  },
  sources: {
    ledger: "Zaúčtované zápisy",
    register: "Daňová evidencia",
    document: "Odkaz na doklad",
    calculation: "Výpočet",
    law: "Zákonné pravidlo",
  },
  lines: {
    postedRevenue: "Zaúčtované výnosy",
    postedExpenses: "Zaúčtované náklady",
    postedResult: "Zaúčtovaný výsledok",
    profitBeforeTax: "Výsledok hospodárenia pred zdanením",
    adjustment: "Úprava základu dane",
    taxBase: "Základ dane pred odpočtom strát",
    currentLoss: "Daňová strata za obdobie",
    priorLoss: "Odpočítateľná strata z minulých rokov",
    afterLoss: "Základ dane po odpočte strát",
    taxableRevenue: "Zdaniteľné príjmy na určenie sadzby",
    corporateRate: "Sadzba dane právnickej osoby",
    computedTax: "Daň pred úľavami a zápočtom",
    minimumTax: "Príslušná hranica minimálnej dane",
    taxAdvances: "Doložené preddavky na daň",
    settlementBeforeOtherCredits:
      "Rozdiel pred ďalšími zápočtami a osobitnou daňou",
    cashIncome: "Zdaniteľné príjmy v peňažnej evidencii",
    cashExpenses: "Daňové výdavky z evidencie",
    unclassifiedIncome: "Ostatné príjmy na zatriedenie",
    flatExpense: "Paušálne výdavky",
    paidInsurance: "Zaplatené povinné poistné a príspevky",
    businessBase: "Základ dane z podnikania pred nezdaniteľnými časťami",
    businessLoss: "Daňová strata z podnikania",
    businessRate: "Sadzby dane z príjmov z podnikania",
    businessBracketCeiling: "Hranica základu dane z podnikania pre sadzbu 19 %",
  },
  blockers: {
    ledgerPeriods:
      "Overte dátum každého zápisu voči priradenému účtovnému obdobiu a firme.",
    ledgerBalance:
      "Skontrolujte, či sa strany Má dať a Dal pri každom zaúčtovanom zápise rovnajú vo funkčnej mene.",
    ledgerTaxAccounts:
      "Preverte účty dane z príjmov a prevody podielov na zisku alebo strate spoločníkom.",
    corporatePeriod:
      "Doložte presné dátumy zdaňovacieho obdobia. Výpočet pokrýva obdobie od 1. januára do 31. decembra.",
    cashVatConflict:
      "Zosúlaďte uvedený stav DPH s evidovanými režimami firmy za celý rok.",
    unsupportedCountry:
      "Profil krajiny poskytuje zdrojové sumy. Zabezpečte si miestne tlačivo a sadzby dane.",
    unsupportedYear:
      "Použite tlačivo a pravidlá vybraného roka. Slovenský výpočet pokrýva rok 2025.",
    nonCalendar:
      "Za hospodársky rok použite priznanie za príslušné obdobie po kontrole účtovníkom.",
    corporateScope:
      "Doložte postavenie bežnej slovenskej rezidentskej právnickej osoby v podvojnom účtovníctve.",
    openBooks:
      "Vysporiadajte rozpracované zápisy a uzavrite účtovné obdobia za celý rok.",
    ledgerReview:
      "Uveďte odkaz na kontrolu konečnej hlavnej knihy a potvrďte účty dane z príjmov.",
    mixedCurrency: "Zosúlaďte meny a potvrďte prepočítané sumy za obdobie.",
    noLedger: "Zaúčtujte a skontrolujte výnosy a náklady za vybraný rok.",
    reconciliation:
      "Doložte úpravy základu dane a preverujte osobitné režimy, úľavy, zahraničné položky a odpočty.",
    revenueReview:
      "Zosúlaďte zdaniteľné príjmy na r. 560 oddelene od účtovných výnosov.",
    lossReview:
      "Uveďte podané priznania a potvrďte zostatok strát alebo nulový nárok.",
    lossEligibility:
      "Uplynuté, osobitné alebo neceloročné straty preverte s účtovníkom.",
    minimumTaxReview: "Doložte plnú, polovičnú alebo oslobodenú minimálnu daň.",
    advancesReview:
      "Spárujte preddavky s platbami a potvrďte vratky alebo nulový zostatok.",
    corporateFiling:
      "Nechajte účtovníka overiť daňovníka, všetky oddiely, tabuľky a prílohy v oficiálnom formulári.",
    cashReview:
      "Doložte daňovníka, úplnosť príjmov z podnikania a spôsob uplatnenia výdavkov.",
    noCashMethod:
      "Vyberte alebo skontrolujte ročný spôsob evidencie a peňažné záznamy firmy.",
    cashMethodMismatch:
      "Pred výpočtom zosúlaďte spôsob daňovej evidencie a krajinu.",
    cashInsuranceOverlap:
      "Zaplatené poistné prevezmite z jedného zdroja, z evidencie alebo zo samostatných dokladov.",
    personalEmployment:
      "Doplňte potvrdenia o príjmoch zo zamestnania a zrážkach podľa § 5.",
    personalRentalRoyalties:
      "Preverte príjmy z prenájmu a použitia diela podľa § 6 ods. 3 a 4.",
    personalCapital: "Preverte príjmy z kapitálového majetku podľa § 7.",
    personalOther: "Preverte ostatné zdaniteľné príjmy podľa § 8.",
    personalForeignSpecial:
      "Preverte zahraničné príjmy, dividendy a osobitné základy dane.",
    personalAllowances:
      "Preverte nezdaniteľné časti, bonusy, odpočty, úľavy a zápočet zahraničnej dane.",
    personalFiling:
      "Doplňte identifikáciu daňovníka, všetky osobné oddiely a prílohy v oficiálnom formulári.",
    previousReturn:
      "Uveďte posledné podané priznanie za rovnakého daňovníka a rok.",
    correctiveFiling:
      "Overte lehotu a porovnajte opravné priznanie s posledným podaným priznaním.",
    supplementaryFiling:
      "Zaznamenajte dátum zistenia a zosúlaďte rozdiely s poslednou vyrubenou daňou.",
  },
};
