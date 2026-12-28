import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Využitie úložiska a náklady",
  titleShort: "Úložisko",
  description:
    "Koľko miesta zaberajú vaše doklady, originálne dokumenty a prílohy, ako rýchlo pribúda a koľko to stojí mesačne.",
  submit: "Zobraziť úložisko",
  success: "Úložisko vypočítané",
  noPrice: "Zadajte cenu",
  noFiles: "Zatiaľ nie sú uložené žiadne súbory.",
  duplicateNote:
    "{{count}} príloh sú identické kópie iného súboru ({{size}}). Odstráňte ich z príslušných záznamov a ušetríte miesto.",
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
    currencyPlaceholder: "Mena firmy",
    moreOptions: "Ďalšie možnosti",
    companyId: "Firma",
    pricePerGbMonth: "Cena za GB a mesiac",
    pricePerGbMonthHelp:
      "Koľko účtuje váš poskytovateľ úložiska vrátane záloh. Prázdne: len veľkosti, bez nákladov.",
    priceCurrency: "Mena ceny",
    priceCurrencyHelp: "Prázdne: mena firmy.",
    quotaMb: "Limit úložiska (MB)",
    quotaMbHelp: "Voliteľné. Upozorní od 80 % a ukáže, kedy sa limit dosiahne.",
    reportCompanyName: "Firma",
    totalBytes: "Uložené spolu",
    totalFiles: "Súbory",
    stores: "Podľa druhu",
    store: "Druh",
    files: "Súbory",
    size: "Veľkosť",
    duplicateBytes: "Duplicitné kópie",
    duplicateFiles: "Duplicitné súbory",
    growth: "Nárast po mesiacoch",
    month: "Mesiac",
    addedFiles: "Nové súbory",
    addedBytes: "Pribudlo",
    cumulativeBytes: "Spolu na konci mesiaca",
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
