import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    acquisitionCostByCurrency: "Kúpna cena majetku bez DPH",
  },
  list: {
    empty: "Zatiaľ žiadny majetok",
    emptyHint: "Zaznamenajte nákup a vznikne plán odpisov.",
    title: "Register dlhodobého majetku",
    description:
      "Vyhľadajte majetok firmy a zobrazte jeho účtovné odpisové plány.",
  },
  detail: {
    title: "Karta majetku",
    description:
      "Skontrolujte údaje o majetku, plánovanú účtovnú hodnotu a stav daňového overenia.",
  },
  create: {
    title: "Pridať dlhodobý majetok",
    description:
      "Zaznamenajte, čo firma kúpila na roky: cenu, miesto, zodpovednú osobu a neskôr odpisy.",
    submit: "Pridať majetok",
    book: "Zaúčtovať kúpu",
  },
  edit: {
    title: "Upraviť majetok",
    description:
      "Údaje o obstaraní opravte pred zaradením do užívania. Názov, umiestnenie a zodpovednú osobu môžete meniť aj počas používania.",
    submit: "Uložiť",
  },
  commission: {
    title: "Zaradiť do užívania",
    description:
      "Určte začiatok účtovného odpisovania, dobu použiteľnosti a zostatkovú hodnotu. Zaradením sa tieto údaje uzamknú.",
  },
  retire: {
    title: "Vyradiť majetok",
    description:
      "Zadajte dátum a dôvod vyradenia. Účtovné odpisy sa počítajú do dňa pred vyradením vrátane.",
  },
  fields: {
    companyId: "Firma",
    id: "Identifikátor majetku",
    inventoryNumber: "Inventárne číslo",
    name: "Názov majetku",
    acquisitionCost: "Kúpna cena bez DPH",
    currency: "Mena",
    acquiredOn: "Kúpené dňa",
    location: "Umiestnenie",
    responsiblePerson: "Zodpovedná osoba",
    status: "Stav",
    commissionedOn: "Dátum zaradenia do užívania",
    depreciationStartOn: "Začiatok účtovného odpisovania",
    usefulLifeMonths: "Doba použiteľnosti v mesiacoch",
    residualValue: "Zostatková hodnota na konci životnosti",
    retiredOn: "Dátum vyradenia",
    retirementReason: "Dôvod vyradenia",
    revision: "Verzia karty majetku",
    search: "Hľadať podľa názvu alebo inventárneho čísla",
    page: "Strana",
    pageSize: "Položky na strane",
    total: "Nájdené položky",
    depreciableBase: "Odpisová základňa",
    terminalNetBookValue: "Účtovná hodnota na konci plánu",
    periodStart: "Prvý deň odpisovania",
    periodEnd: "Posledný deň odpisovania",
    fiscalYearStartOn: "Začiatok účtovného roka",
    depreciation: "Odpis",
    accumulatedDepreciation: "Oprávky",
    netBookValue: "Čistá účtovná hodnota",
    countryProfile: "Profil krajiny",
    taxVerification: "Overenie daňových odpisov",
  },
  status: {
    acquired: "Obstaraný",
    commissioned: "V užívaní",
    retired: "Vyradený",
  },
  tax: {
    needsVerification: "Daňové odpisy na Slovensku treba overiť",
    unavailable: "Pre tento profil krajiny nie je dostupný overený daňový plán",
  },
  book: {
    title: "Účtovný odpisový plán",
    policy:
      "Rovnomerné účtovné odpisy podľa kalendárnych dní od zvoleného dátumu. Mesačné sumy vychádzajú z kumulatívneho zaokrúhľovania na štyri desatinné miesta.",
    awaiting: "Odpisový plán sa zobrazí po zaradení majetku do užívania.",
  },
  format: {
    date: "Použite formát RRRR-MM-DD.",
    amount: "Použite bodku a najviac štyri desatinné miesta.",
    currency: "Zadajte trojpísmenový kód meny, napríklad EUR.",
  },
  feedback: {
    done: "Uložené",
    loaded: "Údaje načítané",
    empty: "Nenašli sa žiadne položky.",
    pickCompany: "Vyberte firmu a zobrazte jej majetok.",
    missing: "Majetok sa v tejto firme nenašiel.",
    duplicate: "Firma už toto inventárne číslo používa.",
    stale: "Údaje o majetku sa zmenili. Pred uložením kartu znova otvorte.",
    state: "Aktuálny stav majetku túto operáciu neumožňuje.",
    frozen:
      "Obstarávacia cena, mena a dátum obstarania sú po zaradení uzamknuté.",
    commissionDate:
      "Zaradenie môže nastať najskôr v deň obstarania. Odpisovanie môže začať najskôr v deň zaradenia.",
    residual: "Zostatková hodnota nesmie presiahnuť obstarávaciu cenu.",
    lowValueExpensed:
      "Tento majetok bol jednorazovo daný do nákladov ako drobný majetok. Zostáva v operatívnej evidencii, ale nedá sa zaradiť do odpisovania.",
    retireDate: "Vyradenie môže nastať najskôr v deň zaradenia do užívania.",
    fiscal: "Najprv nastavte platný mesiac začiatku účtovného roka firmy.",
    validation: "Skontrolujte údaje o majetku.",
    signIn: "Prihláste sa a otvorte register.",
    forbidden: "Vaša rola vo firme túto operáciu neumožňuje.",
    error: "Operáciu v registri majetku sa nepodarilo dokončiť.",
    network: "Skontrolujte pripojenie a skúste to znova.",
    unsaved: "Máte neuložené zmeny.",
  },
  workflow: {
    bookDepreciation: "Zapísať pokles hodnoty do účtovníctva",
    options: "Ďalšie údaje",
    view: "Zobraziť majetok",
    amountError:
      "Zadaj cenu vyššiu ako nula, najviac so štyrmi desatinnými miestami.",
    purchaseSaved: "{{name}} za {{amount}} je uložený",
    purchaseNext:
      "Zadaj, ako dlho budeš majetok používať, aby si videl jeho budúcu hodnotu. Nákup ešte treba zaúčtovať.",
    plan: "Naplánovať budúcu hodnotu",
    durationHelp:
      "Ako dlho ho budeš používať? Zadaj počet mesiacov, napríklad 36 pri troch rokoch.",
    showValue: "Uložiť a zobraziť hodnotu",
    planSaved: "Plán hodnoty je uložený",
    planNext: "Majetok sa už používa. Otvor ho a pozri si celý vývoj hodnoty.",
    yearEnd: "Odhad účtovnej hodnoty k {{date}}",
    yearEndHelp:
      "Je to hodnota v tvojom účtovníctve po plánovanom znížení za používanie. Predajná cena môže byť iná.",
    recordSale: "Zaznamenať predaj",
    sold: "Predané",
    endSaved: "Koniec používania je zaznamenaný",
    endNext: "Operáciu môžeš samostatne zapísať do účtovníctva.",
    bookSale: "Zaúčtovať predaj",
    purchaseDetails: "Údaje o nákupe",
    monthByMonth: "Hodnota po mesiacoch",
    useFrom: "V používaní od {{date}}",
  },
  navigation: {
    previous: "Predchádzajúca strana",
    next: "Nasledujúca strana",
  },
};
