import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    intercompany: "Vnútroskupinové",
  },
  fields: {
    companyId: "Firma",
    partnerCompanyId: "Partnerská firma",
    partnerCompanyIdHint: "Iná firma toho istého vlastníka.",
    receivableAccountId: "Pohľadávka voči partnerovi",
    receivableAccountIdHint:
      "Účet aktív pre to, čo partner dlhuje tejto firme.",
    payableAccountId: "Záväzok voči partnerovi",
    payableAccountIdHint:
      "Účet pasív pre to, čo táto firma dlhuje partnerovi. Môže to byť ten istý zúčtovací účet.",
    currency: "Mena",
    date: "Dátum",
    datePlaceholder: "RRRR-MM-DD",
    amount: "Suma",
    description: "Text",
    offsetAccountId: "Protiúčet (táto firma)",
    partnerOffsetAccountId: "Protiúčet (partner)",
    transactionId: "Vnútroskupinové účtovanie",
    from: "Od",
    asOf: "K dátumu",
  },
  links: {
    title: "Partneri v skupine",
    titleShort: "Partneri v skupine",
    description:
      "Priraďte každej inej firme toho istého vlastníka účet pohľadávok a účet záväzkov. Účtovanie medzi dvoma firmami potrebuje priradenie na oboch stranách.",
    success: "Partneri načítaní",
    partners: "Partnerské firmy",
    show: "Zobraziť partnerov",
    empty: "Žiadna iná firma tohto vlastníka",
    emptyHint:
      "Vnútroskupinové účtovanie potrebuje aspoň dve firmy toho istého vlastníka, v ktorých ste členom.",
    state: "Stav",
    notMapped: "Nepriradené",
    ready: "Pripravené",
    partnerMissing: "Chýba strana partnera",
    edit: "Priradiť účty",
  },
  linkSave: {
    title: "Priradiť partnera v skupine",
    titleShort: "Priradenie partnera",
    description:
      "Vyberte účty v účtovom rozvrhu tejto firmy, na ktorých je zostatok s partnerskou firmou.",
    success: "Priradenie uložené",
    submit: "Uložiť priradenie",
  },
  post: {
    title: "Vnútroskupinové účtovanie",
    titleShort: "Nové účtovanie v skupine",
    description:
      "Zaúčtuje obe firmy naraz: táto firma dostane pohľadávku, partner záväzok. Zaúčtujú sa buď oba zápisy, alebo žiadny.",
    success: "Obe firmy zaúčtované",
    submit: "Zaúčtovať obe firmy",
    companyHint: "Firma, ktorá fakturuje alebo požičiava.",
    partnerHint: "Firma, ktorá sumu dlhuje.",
    amountHint: "Kladná suma v mene účtovania.",
    currencyHint: "Prázdne znamená menu tejto firmy.",
    descriptionHint: "Zobrazí sa v oboch zápisoch.",
    offsetHint: "Výnosový, bankový alebo iný účet tejto firmy.",
    partnerOffsetHint: "Nákladový, bankový alebo iný účet partnerskej firmy.",
    companyEntry: "Zápis v tejto firme",
    partnerEntry: "Zápis v partnerskej firme",
    entryDescription: "Skupina {{partner}}: {{text}}",
    sectionCompanies: "Firmy",
    sectionAmount: "Suma",
    sectionAccounts: "Protiúčty",
  },
  list: {
    title: "Vnútroskupinové účtovania",
    titleShort: "Účtovania v skupine",
    description:
      "Všetky zrkadlové účtovania tejto firmy s partnermi, od najnovších.",
    success: "Účtovania načítané",
    transactions: "Účtovania",
    show: "Zobraziť účtovania",
    empty: "Zatiaľ žiadne účtovania v skupine",
    emptyHint: "Vytvorte ho cez „Nové účtovanie v skupine“.",
    direction: {
      receivable: "Pohľadávka",
      payable: "Záväzok",
    },
    directionLabel: "Strana",
    entry: "Zápis",
    reversed: "Stornované",
    otherCompany: "Iná firma",
  },
  reverse: {
    title: "Stornovať účtovanie v skupine",
    titleShort: "Stornovať",
    description: "Stornuje oba zápisy zrkadlového účtovania v jednom kroku.",
    success: "Oba zápisy stornované",
    submit: "Stornovať oba zápisy",
    dateHint:
      "Prázdne znamená dnes. Musí patriť do otvoreného obdobia v oboch firmách.",
    entryDescription: "Storno: {{text}}",
    which: "Účtovanie",
    choose: "Vyberte účtovanie",
    noneTitle: "Nie je čo stornovať",
    noneBody: "Táto firma nemá otvorené účtovanie s inou vašou firmou.",
  },
  elimination: {
    title: "Eliminácia vnútroskupinových vzťahov",
    titleShort: "Eliminácia",
    description:
      "Na konsolidáciu: overí, či každá dvojica firiem vidí rovnaký zostatok, a vypíše zápisy, ktoré odstránia vnútroskupinové zostatky, výnosy a náklady.",
    success: "Eliminácia pripravená",
    show: "Zobraziť elimináciu",
    companyHint:
      "Ktorákoľvek firma skupiny. Zahrnuté sú všetky firmy toho istého vlastníka, ktoré môžete otvoriť.",
    fromHint:
      "Začiatok obdobia pre výnosy a náklady. Prázdne znamená 1. január.",
    asOfHint: "Dátum zostatkov. Prázdne znamená dnes.",
    companies: "Firmy",
    hiddenCompanies: "Firmy bez prístupu",
    pairs: "Zostatky podľa dvojíc firiem",
    balanceLines: "Eliminovať zostatky",
    resultLines: "Eliminovať výnosy a náklady",
    openDifferences: "Otvorené rozdiely",
    noLines: "Nie je čo eliminovať",
    noLinesHint: "V tomto období žiadne vnútroskupinové sumy.",
    debit: "MD",
    credit: "D",
    account: "Účet",
    differences: "{{count}} dvojíc firiem nesedí",
    allMatched: "Všetky dvojice firiem sedia",
    scope: "Firmy: {{count}}, od {{from}} do {{asOf}}",
    hidden:
      "Vynechané firmy tohto vlastníka, v ktorých nie ste členom: {{count}}",
    noPairs: "Žiadne priradené dvojice",
    noPairsHint: "Najprv priraďte partnerov v skupine.",
    pair: "Firmy",
    companyView: "Prvá firma",
    partnerView: "Druhá firma",
    difference: "Rozdiel",
    status: {
      matched: "Sedí",
      mismatch: "Rozdiel",
      linkMissing: "Jedna strana nepriradená",
      currency: "Rôzne meny",
    },
  },
  errors: {
    validation: {
      title: "Skontrolujte údaje",
      description: "Niektoré polia chýbajú alebo sú neplatné.",
    },
    network: {
      title: "Problém s pripojením",
      description: "Požiadavka sa nedostala na server. Skúste to znova.",
    },
    unauthorized: {
      title: "Potrebné prihlásenie",
      description:
        "Prihláste sa, ak chcete používať vnútroskupinové účtovanie.",
    },
    forbidden: {
      title: "Nepovolené",
      description: "Nie ste členom tejto firmy.",
    },
    notFound: {
      title: "Nenašlo sa",
      description: "Toto účtovanie neexistuje.",
    },
    server: {
      title: "Účtovanie v skupine zlyhalo",
      description: "Požiadavku sa nepodarilo dokončiť. Skúste to znova.",
    },
    unknown: {
      title: "Niečo sa pokazilo",
      description: "Nastala neočakávaná chyba. Skúste to znova.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Najprv zmeny uložte alebo zahoďte.",
    },
    conflict: {
      title: "Medzitým zmenené",
      description: "Niekto iný to zmenil. Obnovte stránku a skúste znova.",
    },
    partnerNotInGroup:
      "Partner musí byť iná firma toho istého vlastníka, v ktorej ste členom.",
    accountNotInCompany:
      "Oba účty musia byť aktívne účtovateľné účty tejto firmy.",
    receivableNotAsset: "Účet pohľadávok musí byť účet aktív.",
    payableNotBalance: "Účet záväzkov musí byť účet pasív alebo aktív.",
    bookBoth:
      "Potrebujete práva vlastníka, admina alebo účtovníka v oboch firmách.",
    linkMissing: "Najprv priraďte účty v skupine vo firme {{company}}.",
    offsetNotInCompany:
      "Protiúčet musí byť aktívny účtovateľný účet firmy {{company}}.",
    noOpenPeriod: "{{company}} nemá otvorené obdobie pre {{date}}.",
    noOpenPeriodPlain: "Jedna z firiem nemá otvorené obdobie pre {{date}}.",
    postFailed: "Zápisy sa nepodarilo zaúčtovať. Skontrolujte účty a kurz.",
    alreadyReversed: "Toto účtovanie je už stornované.",
    fromAfterAsOf: "Začiatok nesmie byť po dátume zostatkov.",
  },
};
