import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Účtovníctvo",
    reports: "Výkazy",
    costs: "Náklady",
  },
  enums: {
    costBehavior: {
      variable: "Variabilný náklad",
      fixed: "Fixný náklad",
      excluded: "Vynechané",
    },
    costClass: {
      direct: "Priamy náklad",
      indirect: "Režijný náklad",
    },
    choice: {
      automatic: "Automaticky (podľa druhu účtu)",
    },
    role: {
      revenue: "Výnosy",
    },
    status: {
      reached: "Bod zvratu dosiahnutý",
      notReached: "Pod bodom zvratu",
      noContribution: "Variabilné náklady zjedia celé tržby",
      noRevenue: "V tomto období žiadne tržby",
    },
  },
  report: {
    title: "Bod zvratu a príspevok na úhradu",
    titleShort: "Bod zvratu",
    description:
      "Pri akých tržbách pokryjete fixné náklady, koľko prinesie každý predaj a ako ďaleko ste nad touto hranicou alebo pod ňou.",
    submit: "Vypočítať",
    success: "Bod zvratu vypočítaný",
    suggestedNote:
      "{{count}} účtov má automatické zaradenie. Skontrolujte ich, aby čísla zodpovedali tomu, ako sa vaše náklady naozaj správajú.",
    noMovements: "V tomto období nie sú žiadne zápisy výnosov ani nákladov.",
    accountsTitle: "Účty v tomto období",
    automatic: "automaticky",
  },
  classify: {
    title: "Zaradiť nákladový účet",
    titleShort: "Zaradiť náklad",
    description:
      "Určte, či je účet variabilný, fixný alebo vynechaný z bodu zvratu a či ide o priamy alebo režijný náklad.",
    submit: "Uložiť zaradenie",
    success: "Zaradenie uložené",
    revenueRule:
      "Výnosové účty sa len započítajú alebo vynechajú a nemajú druh nákladu.",
  },
  fields: {
    currencyPlaceholder: "Mena firmy",
    moreOptions: "Ďalšie možnosti",
    companyId: "Firma",
    from: "Od",
    to: "Do",
    currency: "Mena",
    currencyHelp: "Nechajte prázdne pre menu firmy.",
    dimensionId: "Nákladové stredisko alebo projekt",
    dimensionHelp: "Len zápisy priradené tejto dimenzii, vážené ich podielom.",
    unitsSold: "Predané kusy",
    unitsSoldHelp:
      "Nepovinné. Doplní tržbu, variabilný náklad a príspevok na kus a bod zvratu v kusoch.",
    accountId: "Účet",
    costBehavior: "Správanie nákladu",
    costBehaviorHelp:
      "Variabilné náklady rastú s predajom (tovar, doprava, poplatky za platby). Fixné zostávajú (nájom, mzdy, softvér). Vynechané: mimo prevádzky, napríklad daň z príjmov.",
    costClass: "Druh nákladu",
    costClassHelp:
      "Priame náklady patria ku konkrétnemu výrobku alebo zákazke. Režijné udržiavajú firmu v chode.",
    reportCompanyName: "Firma",
    reportCurrency: "Mena",
    fromResponse: "Od",
    toResponse: "Do",
    revenue: "Tržby",
    variableCosts: "Variabilné náklady",
    contributionMargin: "Príspevok na úhradu",
    contributionMarginPercent: "Miera príspevku na úhradu",
    fixedCosts: "Fixné náklady",
    operatingResult: "Prevádzkový výsledok",
    breakEvenRevenue: "Tržby v bode zvratu",
    marginOfSafety: "Bezpečnostná rezerva",
    marginOfSafetyPercent: "Bezpečnostná rezerva v % tržieb",
    status: "Stav",
    directCosts: "Priame náklady",
    indirectCosts: "Režijné náklady",
    excludedNet: "Vynechané (netto)",
    unclassifiedAccounts: "Účty na automatike",
    perUnit: "Na kus",
    revenuePerUnit: "Tržba na kus",
    variableCostPerUnit: "Variabilný náklad na kus",
    contributionPerUnit: "Príspevok na kus",
    breakEvenUnits: "Bod zvratu v kusoch",
    accounts: "Účty",
    code: "Číslo",
    name: "Účet",
    role: "Zaradené ako",
    amount: "Suma",
    account: "Účet",
  },
  errors: {
    validation: {
      title: "Skontrolujte údaje",
      description: "Niektoré hodnoty chýbajú alebo sú neplatné.",
    },
    network: {
      title: "Problém s pripojením",
      description: "Požiadavka sa nedostala na server. Skúste to znova.",
    },
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description: "Prihláste sa, aby ste mohli používať účtovníctvo.",
    },
    forbidden: {
      title: "Bez prístupu",
      description: "Vaša rola v tejto firme to nedovoľuje.",
    },
    notFound: {
      title: "Nenájdené",
      description: "Taká firma, účet ani dimenzia tu neexistuje.",
    },
    server: {
      title: "Chyba servera",
      description: "Výpočet zlyhal. Skúste to neskôr.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Niečo sa pokazilo. Skúste to znova.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Najprv zmeny uložte alebo zahoďte.",
    },
    conflict: {
      title: "Zmiešané meny",
      description:
        "Zápisy vo viacerých menách bez hodnoty v mene firmy. Vyberte jednu menu.",
    },
    invalidRange: "Dátum konca je pred dátumom začiatku.",
    selectCompany: "Vyberte firmu.",
  },
};
