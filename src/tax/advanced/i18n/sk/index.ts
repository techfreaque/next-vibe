import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    tax: "dane",
    vat: "DPH",
    advances: "preddavky na daň",
  },
  kind: {
    MOVABLE: "Hnuteľný majetok (stroj, vozidlo, vybavenie)",
    IMMOVABLE: "Stavba alebo pozemok",
  },
  frequency: {
    NONE: "Bez preddavkov",
    QUARTERLY: "Štvrťročne",
    MONTHLY: "Mesačne",
  },
  fields: {
    companyId: "Firma",
    taxYear: "Zdaňovacie obdobie",
    baseYear: "Rok poslednej známej daňovej povinnosti",
    baseYearHelp:
      "Rok, z ktorého daňovej povinnosti sa preddavky počítajú. Zvyčajne predchádzajúci rok.",
    baseTax: "Posledná známa daňová povinnosť",
    baseTaxHelp:
      "Daň z príjmov za tento rok, pred započítaním zaplatených preddavkov.",
    taxableSupplies: "Zdaniteľné obraty",
    exemptSupplies: "Oslobodené obraty bez nároku na odpočet",
    provisionalPercent: "Koeficient použitý počas roka (%)",
    provisionalPercentHelp:
      "Podiel odpočtu, ktorý ste tento rok uplatňovali v priznaniach, zvyčajne vlaňajší ročný koeficient.",
    mixedInputVat: "DPH z nákladov na zmiešané použitie",
    kind: "Druh majetku",
    acquisitionYear: "Rok prvého použitia",
    initialInputVat: "DPH pri nákupe",
    initialDeductionPercent: "Podiel odpočtu pri nákupe (%)",
    adjustmentYear: "Kontrolovaný rok",
    currentDeductionPercent: "Podiel odpočtu v tom roku (%)",
    profileId: "Pravidlá krajiny",
    legalBasis: "Právny základ",
    currency: "Mena",
    frequency: "Splátky",
    upliftPercent: "Zvýšenie (%)",
    annualAdvance: "Preddavky za rok",
    instalments: "Splátkový kalendár",
    number: "Č.",
    dueDate: "Splatné",
    amount: "Suma",
    rawPercent: "Presný podiel (%)",
    finalPercent: "Ročný koeficient (%)",
    provisionalDeduction: "Odpočítané počas roka",
    finalDeduction: "Odpočítateľné za rok",
    adjustment: "Vyrovnanie",
    periodYears: "Obdobie úpravy (roky)",
    yearNumber: "Rok obdobia",
    annualShare: "DPH na jeden rok",
    changePoints: "Zmena (percentuálne body)",
    calculatedAdjustment: "Vypočítaná úprava",
    belowMateriality: "Pod hranicou malej sumy",
    remainingYears: "Roky na ďalšiu kontrolu",
    year: "Rok",
  },
  advances: {
    title: "Kalendár preddavkov na daň",
    titleShort: "Preddavky na daň",
    description:
      "Z vlaňajšej dane vypočíta, ako často, koľko a dokedy platíte preddavky na daň z príjmov.",
    success: "Kalendár vypočítaný",
    calculate: "Vypočítať kalendár",
    noAdvances:
      "Preddavky neplatíte: daň zostáva pod hranicou povinnosti platiť preddavky.",
  },
  coefficient: {
    title: "Koeficient odpočítania DPH",
    titleShort: "Koeficient DPH",
    description:
      "Rozdelí DPH z nákladov pre zdaniteľné aj oslobodené plnenia a ukáže ročné vyrovnanie.",
    success: "Koeficient vypočítaný",
    calculate: "Vypočítať koeficient",
    deductMore: "V poslednom priznaní roka odpočítajte navyše {{amount}} DPH.",
    payBack: "V poslednom priznaní roka vráťte {{amount}} DPH.",
    noChange: "Ročné vyrovnanie netreba.",
  },
  capitalGoods: {
    asset: "Dlhodobý majetok",
    assetHelp: "Rok zaradenia do užívania sa preberá z evidencie majetku.",
    openAsset: "Otvoriť kartu majetku",
    removeAsset: "Zrušiť výber",
    title: "Úprava odpočítanej dane pri investičnom majetku",
    titleShort: "Úprava DPH z majetku",
    description:
      "Overí, či treba upraviť odpočet DPH zo stroja, vozidla alebo stavby, lebo sa zmenilo jeho zdaniteľné použitie.",
    success: "Úprava vypočítaná",
    calculate: "Vypočítať úpravu",
    outsidePeriod:
      "Rok {{year}} je mimo obdobia úpravy. Za tento rok sa nič neupravuje.",
    belowMateriality:
      "Úprava {{amount}} je pod hranicou malej sumy a neúčtuje sa.",
    deductMore: "Za rok {{year}} odpočítajte navyše {{amount}} DPH.",
    payBack: "Za rok {{year}} vráťte {{amount}} DPH.",
    noChange: "Použitie sa nezmenilo. Za rok {{year}} bez úpravy.",
  },
  draft: {
    title: "Návrh pre vášho daňového poradcu",
    notice:
      "Tieto čísla vychádzajú z návrhu pravidiel pre vašu krajinu. Pred podaním alebo platbou ich dajte skontrolovať daňovému poradcovi.",
  },
  errors: {
    assetNotFound: "Majetok sa v evidencii tejto firmy nenašiel.",
    assetFirstUseRequired:
      "Doplňte dátum zaradenia do užívania, aby sa majetok dal použiť vo výpočte.",
    firstUseYearRequired:
      "Zadajte rok prvého použitia alebo vyberte položku z evidencie majetku.",
    validation: {
      title: "Neplatný vstup",
      description: "Skontrolujte polia a skúste to znova.",
    },
    unauthorized: {
      title: "Nie ste prihlásený",
      description: "Prihláste sa a použite daňové výpočty.",
    },
    forbidden: {
      title: "Bez prístupu",
      description: "Nemáte prístup k daňovým výpočtom tejto firmy.",
    },
    notFound: {
      title: "Nenájdené",
      description: "Firma sa nenašla.",
    },
    conflict: {
      title: "Konflikt",
      description: "Údaje sa medzitým zmenili. Načítajte stránku znova.",
    },
    network: {
      title: "Chyba siete",
      description: "Server je nedostupný. Skúste to znova.",
    },
    server: {
      title: "Chyba servera",
      description: "Výpočet neočakávane zlyhal.",
    },
    unknown: {
      title: "Neočakávaná chyba",
      description: "Nastala neočakávaná chyba.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Pred odchodom zmeny uložte alebo zahoďte.",
    },
    notConfigured:
      "Tieto daňové výpočty zatiaľ nie sú nastavené pre krajinu tejto firmy.",
    notConfiguredCurrency:
      "Tieto daňové výpočty fungujú len pre firmy, ktoré účtujú v {{currency}}.",
    noSupplies: "Zadajte zdaniteľné alebo oslobodené obraty vyššie ako nula.",
    baseYearAfterTaxYear:
      "Rok daňovej povinnosti musí byť pred zdaňovacím obdobím.",
  },
};
