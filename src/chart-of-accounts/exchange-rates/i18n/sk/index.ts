import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Účtovníctvo",
  tags: {
    ledger: "hlavná-kniha",
    fx: "fx",
    rates: "kurzový-lístok",
  },
  fields: {
    companyId: "Spoločnosť",
    baseCurrency: "1 jednotka",
    quoteCurrency: "Stojí v",
    rate: "Výmenný kurz",
    rateDate: "Dátum",
    source: "Zdroj",
    asOfDate: "Oceniť ku dňu",
    dryRun: "Iba náhľad",
    postReversalNextDay: "Na druhý deň automaticky zrušiť",
    currency: "Mena",
    limit: "Max. riadkov",
  },
  list: {
    title: "Výmenné kurzy",
    titleShort: "Výmenné kurzy",
    description:
      "Kurzy na prepočet iných mien na vašu. Európska centrálna banka ich zverejňuje každý pracovný deň.",
    syncEcbAction: "Načítať dnešné kurzy",
    setManualAction: "Zadať kurz",
    revalueAction: "Oceniť otvorené sumy ku koncu obdobia",
    empty: "Zatiaľ žiadne kurzy",
    countLabel: "Uložené kurzy",
    latestDate: "Posledný dátum kurzu",
    sourceEcb: "Centrálna banka",
    sourceManual: "Zadaný ručne",
    success: "Výmenné kurzy načítané",
  },
  set: {
    title: "Zadať výmenný kurz",
    description:
      "Váš kurz platí v daný deň pre túto firmu, pred kurzom Európskej centrálnej banky.",
    action: "Uložiť kurz",
    success: "Výmenný kurz uložený",
    reads: "1 {{base}} = {{rate}} {{quote}}",
  },
  sync: {
    title: "Načítať dnešné výmenné kurzy",
    description: "Načíta najnovšie kurzy eura Európskej centrálnej banky.",
    action: "Načítať kurzy",
    success: "Kurzy načítané",
    upsertedCount: "Aktualizované kurzy",
  },
  revaluation: {
    title: "Ocenenie otvorených súm v iných menách",
    description:
      "Na konci obdobia sa otvorené faktúry a bankové zostatky v iných menách ocenia kurzom dňa. Zisk alebo strata sa zaúčtuje.",
    action: "Spustiť FX precenenie",
    previewAction: "Náhľad precenenia",
    postAction: "Zaúčtovať rozdiel",
    success: "FX precenenie dokončené",
    noAdjustments: "V inej mene nie je nič otvorené.",
    functionalCurrency: "Vaša mena",
    totalUnrealized: "Kurzový zisk alebo strata",
    journalEntryId: "Účtovný zápis precenenia",
    reversalEntryId: "Storno na ďalší deň",
    missingRates: "Chýba kurz pre",
    account: "Účet",
    foreignBalance: "Pôvodný zostatok",
    carryingFunctional: "Hodnota v účtovníctve",
    closingRate: "Kurz v daný deň",
    revaluedFunctional: "Nová hodnota",
    unrealizedDelta: "Rozdiel",
    previewBanner: "Zatiaľ nezaúčtované",
    postedBanner: "Rozdiel je zaúčtovaný",
    parametersSection: "Deň",
    openJournal: "Otvoriť účtovný zápis",
  },
  errors: {
    validation: {
      title: "Neplatný vstup",
      description: "Skontrolujte kódy mien, dátum a hodnotu kurzu.",
    },
    unauthorized: {
      title: "Vyžaduje sa prihlásenie",
      description: "Prihláste sa pre prístup ku kurzom a FX preceneniu.",
    },
    forbidden: {
      title: "Prístup zamietnutý",
      description: "Pre túto akciu sú potrebné účtovné oprávnenia.",
    },
    notFound: {
      title: "Nenájdené",
      description: "Spoločnosť alebo kurzové údaje sa nenašli.",
    },
    conflict: {
      title: "Konflikt",
      description: "Chýba otvorené účtovné obdobie alebo požadované FX účty.",
    },
    network: {
      title: "Chyba siete",
      description: "Nepodarilo sa pripojiť k zdroju kurzov ECB.",
    },
    server: {
      title: "Chyba servera",
      description: "Nastala neočakávaná chyba pri spracovaní FX údajov.",
    },
    unknown: {
      title: "Neznáma chyba",
      description: "Nastala neočakávaná chyba.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Máte neuložené zmeny.",
    },
  },
};
