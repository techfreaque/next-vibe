import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    forecastDays: "Hotovosť deň po dni",
    reserveStatus: "Stav hotovostnej rezervy",
  },
  enums: {
    state: {
      ok: "Rezerva vydrží",
      tight: "Rezerva v období prognózy nevydrží",
      short: "Dnes pod rezervou",
    },
  },
  tags: {
    cash: "hotovosť",
    reserve: "hotovostná rezerva",
  },
  reserve: {
    title: "Minimálna hotovostná rezerva",
    titleShort: "Hotovostná rezerva",
    description:
      "Koľko peňazí musí zostať na účte a či plánované platby nechajú dosť. Vychádza zo zostatkov na účtoch, priemerných prevádzkových nákladov a platobného plánu.",
    success: "Hotovostná rezerva vypočítaná",
    show: "Vypočítať",
    editPolicy: "Zmeniť pravidlo",
    openPlan: "Otvoriť platobný plán",
    ok: "Do {{date}} môžete minúť {{free}} bez siahnutia na rezervu.",
    tight:
      "Dňa {{date}} klesne zostatok pod rezervu. Najnižší stav: {{lowest}}. Posuňte alebo pozastavte faktúry v platobnom pláne.",
    short:
      "Na účte je {{cash}}, rezerva vyžaduje {{required}}. Pozastavte faktúry alebo zabezpečte príjem peňazí.",
    defaultPolicyTitle: "Štandardné pravidlo",
    defaultPolicy:
      "Jeden mesiac prevádzkových nákladov, 10 % rezerva na plánované faktúry, pohľadávky sa nerátajú. Prispôsobte pravidlo svojej firme.",
    costBasis:
      "{{amount}} mesačne (za posledných {{months}} mes.), rezerva na {{reserveMonths}} mes.",
    withBuffer: "{{amount}}, s prirážkou {{buffered}}",
    counted: "{{amount}} splatné, započítané {{counted}}",
    excluded:
      "Faktúry v {{currencies}} nie sú súčasťou výpočtu. Ráta sa len mena firmy.",
    belowReserve: "pod rezervou",
  },
  policy: {
    title: "Pravidlo hotovostnej rezervy",
    titleShort: "Pravidlo",
    description:
      "Koľko hotovosti si firma drží ako záchrannú sieť. Platí vyššia z dvoch hodnôt: minimálna suma alebo prevádzkové náklady za zvolený počet mesiacov.",
    success: "Pravidlo uložené",
    submit: "Uložiť pravidlo",
    saved:
      "Prevádzkové náklady na {{months}} mes., najmenej {{minimum}}, výhľad {{days}} dní.",
    reserveSection: "Rezerva",
    horizonSection: "Výhľad",
  },
  fields: {
    companyId: "Firma",
    currency: "Mena",
    horizonEnd: "Výhľad do",
    policy: "Pravidlo",
    state: "Stav",
    cash: "Banka a pokladnica dnes",
    cashAccounts: "Bankové účty a pokladnice",
    monthlyCosts: "Prevádzkové náklady",
    costMonths: "Prevádzkové náklady za mesiac",
    requiredReserve: "Potrebná rezerva",
    plannedPayments: "Plánované úhrady faktúr",
    plannedPaymentsBuffered: "Plánované úhrady s prirážkou",
    heldBills: "Pozastavené faktúry (nezapočítané)",
    receivablesDue: "Splatné faktúry odberateľov",
    receivablesCounted: "Započítané platby odberateľov",
    projectedCash: "Hotovosť na konci",
    lowestBalance: "Najnižší zostatok",
    lowestDate: "Najnižší dňa",
    headroom: "Rezerva navyše",
    freeCash: "Voľne k dispozícii",
    breachDate: "Pod rezervou od",
    days: "Deň po dni",
    excludedCurrencies: "Iné meny",
    date: "Dátum",
    outflow: "Výdavky",
    inflow: "Príjmy",
    balance: "Zostatok",
    account: "Účet",
    reserveMonths: "Mesiace prevádzkových nákladov",
    reserveMonthsHint:
      "Koľko mesiacov by firma zvládla platiť prevádzkové náklady bez príjmov. Bežne 1 až 3.",
    minimumAmount: "Minimálna suma",
    minimumAmountHint:
      "Nikdy pod túto sumu, bez ohľadu na prevádzkové náklady.",
    horizonDays: "Dni výhľadu",
    horizonDaysHint:
      "Ako ďaleko dopredu sa berie do úvahy platobný plán a faktúry odberateľov.",
    outflowBufferPercent: "Prirážka k faktúram (%)",
    outflowBufferPercentHint:
      "Navýšenie plánovaných úhrad o náklady, ktoré ešte nik nevyfakturoval.",
    receivablesPercent: "Započítané platby odberateľov (%)",
    receivablesPercentHint:
      "Podiel splatných faktúr odberateľov, s ktorým rátate. 0 znamená žiadny.",
    averageMonths: "Mesiace pre priemer",
    averageMonthsHint:
      "Celé mesiace, z ktorých sa počíta priemer prevádzkových nákladov.",
  },
  errors: {
    validation: {
      title: "Skontrolujte údaje",
      description: "Niektoré polia chýbajú alebo sú neplatné.",
    },
    network: {
      title: "Chyba siete",
      description: "Server je nedostupný. Skúste to znova.",
    },
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description: "Prihláste sa a pokračujte.",
    },
    forbidden: {
      title: "Bez prístupu",
      description:
        "Na zmenu pravidla potrebujete v tejto firme práva účtovníka, administrátora alebo vlastníka.",
    },
    notFound: {
      title: "Nenájdené",
      description: "Táto firma neexistuje.",
    },
    server: {
      title: "Niečo sa pokazilo",
      description: "Výpočet zlyhal. Skúste to znova.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Stalo sa niečo neočakávané. Skúste to znova.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Máte zmeny, ktoré ešte nie sú uložené.",
    },
    conflict: {
      title: "Teraz to nejde",
      description:
        "Údaje sa zmenili. Načítajte stránku znova a skúste to ešte raz.",
    },
  },
};
