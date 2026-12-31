import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    storageProjectedBytes: "Očakávané úložisko o 12 mesiacov",
    storageProjectedCost: "Mesačné náklady na úložisko o 12 mesiacov",
    storageCostNow: "Mesačné náklady na úložisko dnes",
    storageQuota: "Limit úložiska",
  },
  title: "Využitie úložiska a náklady",
  titleShort: "Úložisko",
  description:
    "Pozri si uložené súbory firmy a odhadni náklady na ich ukladanie.",
  submit: "Obnoviť prehľad",
  success: "Úložisko vypočítané",
  noPrice: "Bez sadzby sa náklady nedajú určiť",
  noFiles: "Zatiaľ nie sú uložené žiadne súbory.",
  duplicateNote:
    "Ďalšie kópie v aktívnych prílohách: {{count}} ({{size}}). Odstránené prílohy zaberajú miesto až do trvalého vymazania.",
  unknown: "Neznáme",
  loading: "Načítava sa prehľad úložiska…",
  estimates: "Odhad nákladov a kapacity",
  scope:
    "Do celkového súčtu patria všetky tri kategórie. Prehľad sčítava veľkosti súborov bez záloh a priestoru navyše pre databázu.",
  growthScope:
    "Posledný mesiac ešte nie je úplný. Prehľad zahŕňa iba súbory, ktoré boli v čase merania stále uložené.",
  usage: "{{size}} · Súbory: {{count}}",
  growthRow: "Pridané: {{added}} (počet: {{count}}) · Uložené: {{total}}",
  fileRow: "{{store}} · {{date}} · {{size}}",
  utc: "{{time}} UTC",
  tags: {
    storage: "Úložisko",
    costs: "Náklady",
  },
  enums: {
    store: {
      originals: "Originálne účtovné doklady",
      attachments: "Prílohy",
      deletedAttachments: "Odstránené prílohy (uchované pre audítorskú stopu)",
    },
    quota: {
      noQuota: "Bez limitu",
      ok: "V rámci limitu",
      near: "Blízko limitu",
      over: "Nad limitom",
    },
  },
  fields: {
    snapshotAt: "Čas merania",
    currencyPlaceholder: "Mena firmy",
    moreOptions: "Sadzba a limit úložiska",
    companyId: "Firma",
    pricePerGbMonth: "Cena za GiB a mesiac",
    pricePerGbMonthHelp:
      "Zadaj sadzbu a získaš odhad mesačných nákladov na súbory v prehľade.",
    priceCurrency: "Mena ceny",
    priceCurrencyHelp: "Prázdne: mena firmy.",
    quotaMb: "Limit úložiska (MiB)",
    quotaMbHelp: "Voliteľné. Upozorní od 80 % a ukáže, kedy sa limit dosiahne.",
    reportCompanyName: "Firma",
    totalBytes: "Uložené spolu",
    totalFiles: "Súbory",
    stores: "Stav úložiska",
    store: "Druh",
    files: "Súbory",
    size: "Veľkosť",
    duplicateBytes: "Duplicitné kópie",
    duplicateFiles: "Duplicitné súbory",
    growth: "Mesačné prírastky ponechaných súborov",
    month: "Mesiac",
    addedFiles: "Nové súbory",
    addedBytes: "Pribudlo",
    cumulativeBytes: "Uložené do daného mesiaca",
    averageMonthlyGrowthBytes:
      "Priemerný mesačný nárast (posledných 6 mesiacov)",
    projectedBytes12Months: "Očakávané o 12 mesiacov",
    monthlyCost: "Mesačné náklady teraz",
    projectedMonthlyCost12Months: "Mesačné náklady o 12 mesiacov",
    usedPercent: "Využitie limitu",
    quotaStatus: "Limit",
    monthsUntilFull: "Mesiace do dosiahnutia limitu",
    largestFiles: "Najväčšie súbory",
    filename: "Súbor",
    storedAt: "Uložené dňa",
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
      description: "Prihláste sa, aby ste videli využitie úložiska.",
    },
    forbidden: {
      title: "Bez prístupu",
      description: "Vaša rola v tejto firme to nepovoľuje.",
    },
    notFound: {
      title: "Nenájdené",
      description: "Firma tu neexistuje.",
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
      description: "Najprv uložte alebo zahoďte zmeny.",
    },
    conflict: {
      title: "Konflikt",
      description: "Údaje sa počas čítania zmenili. Skúste to znova.",
    },
  },
};
