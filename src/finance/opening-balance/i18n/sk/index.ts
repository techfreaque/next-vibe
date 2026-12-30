import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Počiatočné stavy",
  title: "Počiatočné stavy",
  description:
    "Prevezmite zostatky a neuhradené faktúry z doterajšieho systému. Jeden otvárací zápis ku dňu spustenia, neuhradené položky sú hneď pripravené na úhradu.",
  bank: {
    title: "Zapíš počiatočný stav v banke",
    help: "Zapíš peniaze, ktoré si už vložil na účet svojej firmy. Ak prenášaš existujúce účtovníctvo, použi úplný import.",
    account: "Bankový účet",
    funding: "Odkiaľ pochádzajú peniaze?",
    fundingHelp:
      "Vyber, či ide o peniaze prisľúbené pri založení firmy, alebo o vlastné peniaze vložené navyše.",
    foundingMoney: "Peniaze prisľúbené pri založení firmy ({{account}})",
    additionalMoney: "Vlastné peniaze vložené navyše ({{account}})",
    ownerFunds: "Vložené vlastné peniaze ({{account}})",
    chooseFunding: "Vyber druh vkladu",
    chooseAccount: "Vyber bankový účet",
    amount: "Suma v banke",
    amountError: "Zadaj sumu vyššiu ako nula, napríklad 125,50.",
    date: "Stav ku dňu",
    dateError: "Zadaj dátum, ku ktorému suma platí.",
    save: "Uložiť stav v banke",
    saved: "Stav v banke je uložený: {{amount}}",
    next: "Teraz zapíš tovar, ktorý už máš na sklade, a potom vystav prvú faktúru.",
    stock: "Zapísať tovar na sklade",
    loadError: "Bankové účty sa nepodarilo načítať",
    retry: "Skúsiť znova",
    unavailable: "Chýba nastavenie bankového účtu",
    unavailableHint: "Najprv priprav účtovníctvo. Potom zapíš sumu v banke.",
    fullImport: "Preniesť zostatky a nezaplatené faktúry",
  },
  previewTitle: "Kontrola počiatočných stavov",
  previewDescription:
    "Porovná obratovú predvahu a neuhradené položky s účtovým rozvrhom. Nič sa neuloží.",
  applyTitle: "Zaúčtovať počiatočné stavy",
  applyDescription:
    "Zaúčtuje otvárací zápis a v jednom kroku vytvorí neuhradené odberateľské a dodávateľské faktúry.",
  reverseTitle: "Stornovať počiatočné stavy",
  reverseDescription:
    "Stornuje otvárací zápis a zruší importované faktúry. Možné len dovtedy, kým k žiadnej z nich nie je evidovaná úhrada.",
  company: "Spoločnosť",
  goLiveDate: "Deň spustenia",
  goLiveHelp:
    "Prvý deň účtovania v tomto systéme. Obratová predvaha obsahuje zostatky ku koncu predchádzajúceho dňa.",
  trialBalance: "Obratová predvaha",
  trialBalanceHelp:
    "Jeden riadok na účet: accountCode, debit, credit. CSV oddelené čiarkou, bodkočiarkou alebo tabulátorom, prípadne pole JSON.",
  openItems: "Neuhradené faktúry",
  openItemsHelp:
    "Neuhradené odberateľské a dodávateľské faktúry k poslednému dňu pred spustením. Ak žiadne nie sú, nechajte prázdne.",
  acceptDifference: "Akceptovať rozdiel pri odsúhlasení",
  acceptDifferenceHelp:
    "Zaúčtovať aj napriek tomu, že neuhradené položky nesedia so zostatkom pohľadávok alebo záväzkov.",
  differenceReason: "Dôvod rozdielu",
  confirmed: "Náhľad som skontroloval(a)",
  confirm: "Zaúčtovať počiatočné stavy",
  check: "Skontrolovať",
  cancel: "Zrušiť",
  file: "Načítať súbor",
  editor: {
    manual: "Zadať zostatky",
    paste: "Vložiť alebo nahrať súbor",
    help: "Pri každom účte zadajte zostatok ku dňu pred začiatkom. Banka, pohľadávky a ďalší majetok sú zvyčajne na strane MD, úvery, záväzky a vlastné imanie na strane D. Oba stĺpce musia mať rovnaký súčet.",
    account: "Účet",
    chooseAccount: "Vyberte účet",
    noAccounts:
      "Zatiaľ nemáte účty na účtovanie. Najprv nastavte účtový rozvrh.",
    addRow: "Pridať účet",
    remove: "Odstrániť riadok",
    balanced: "MD a D sa zhodujú",
  },
  template: {
    title: "Formát súboru",
    help: "Desatinný oddeľovač . alebo , bez oddeľovačov tisícov. Dátumy vo formáte YYYY-MM-DD. Anglické názvy stĺpcov ponechajte.",
    trialBalance: "Stiahnuť šablónu obratovej predvahy",
    openItems: "Stiahnuť šablónu neuhradených položiek",
  },
  preview: {
    label: "Výsledok kontroly",
    ready: "Pripravené na zaúčtovanie",
    notReady: "Pred zaúčtovaním opravte nasledujúce chyby",
    alreadyApplied:
      "Presne tento import je už zaúčtovaný. Opätovné zaúčtovanie vráti existujúci import.",
    accounts: "Účty",
    items: "Neuhradené položky",
    totals: "Súčty",
    debit: "MD",
    credit: "D",
    difference: "Rozdiel",
    accountCode: "Účet",
    accountName: "Názov",
    type: "Druh",
    partner: "Obchodný partner",
    partnerMatched: "Priradené k existujúcemu kontaktu",
    partnerNew: "Žiadny zodpovedajúci kontakt: názov zostáva na doklade",
    documentNumber: "Číslo dokladu",
    issueDate: "Dátum vystavenia",
    dueDate: "Splatnosť",
    openAmount: "Na úhradu",
    functionalAmount: "V mene spoločnosti",
    exchangeRate: "Kurz",
    receivable: "Pohľadávky",
    payable: "Záväzky",
    ledger: "Obratová predvaha",
    itemsTotal: "Neuhradené položky",
    row: "Riadok",
    importKey: "Kľúč importu",
  },
  itemType: {
    INVOICE: "Odberateľská faktúra",
    BILL: "Dodávateľská faktúra",
  },
  receipt: {
    label: "Počiatočné stavy zaúčtované",
    help: "Otvárací zápis je zaúčtovaný. Neuhradené položky môžete uhrádzať, párovať a upomínať ako každý iný doklad.",
    entry: "Otvárací zápis",
    invoices: "Odberateľské faktúry",
    bills: "Dodávateľské faktúry",
    alreadyApplied: "Už zaúčtované: ide o existujúci import.",
  },
  imports: {
    label: "Importy",
    empty:
      "Pre túto spoločnosť zatiaľ nie sú zaúčtované žiadne počiatočné stavy.",
    goLive: "Deň spustenia",
    entry: "Otvárací zápis",
    reversal: "Storno zápis",
    documents: "Doklady",
    debitTotal: "Súčet MD",
    reason: "Akceptovaný rozdiel",
  },
  status: {
    posted: "Zaúčtované",
    reversed: "Stornované",
  },
  result: {
    label: "Storno",
    help: "Otvárací zápis je stornovaný a importované doklady sú zrušené. Import môžete zopakovať.",
    entry: "Storno zápis",
    voidedInvoices: "Zrušené odberateľské faktúry",
    removedBills: "Stornované dodávateľské faktúry",
  },
  importId: "Import",
  reverseConfirm: "Stornovať tento import",
  reverseWarning:
    "Otvárací zápis sa stornuje a všetky importované faktúry sa zrušia.",
  issues: {
    amount:
      "Suma nie je platné nezáporné číslo s najviac dvoma desatinnými miestami.",
    unknownAccount: "Tento účet v účtovom rozvrhu neexistuje.",
    notPostable:
      "Ide o syntetický alebo neaktívny účet. Účtujte na analytický účet, na ktorý sa dá účtovať.",
    emptyTrialBalance:
      "Obratová predvaha musí obsahovať aspoň dva účty so zostatkom.",
    unbalanced: "Súčet MD a súčet D sa nezhodujú.",
    itemType: "Druh musí byť INVOICE alebo BILL.",
    itemFields: "Názov partnera a číslo dokladu sú povinné.",
    itemDate:
      "Dátum vystavenia musí byť platný dátum pred dňom spustenia. Splatnosť musí byť platná alebo prázdna.",
    itemCurrency: "Táto mena nie je podporovaná.",
    itemRate:
      "Pre túto menu chýba kurz k poslednému dňu pred spustením. Doplňte stĺpec exchangeRate.",
    itemDuplicate: "Rovnaký doklad je v súbore dvakrát.",
    itemAccount:
      "accountCode nie je účtovateľný účet pohľadávok (faktúry) ani záväzkov (dodávateľské faktúry).",
    itemAccountRequired:
      "Obratová predvaha rozdeľuje pohľadávky alebo záväzky na viac účtov. Doplňte stĺpec accountCode a pri každej položke uveďte účet.",
    itemExists: "Doklad s týmto číslom v spoločnosti už existuje.",
    receivableMismatch:
      "Neuhradené odberateľské faktúry nesedia so zostatkom pohľadávok v obratovej predvahe.",
    payableMismatch:
      "Neuhradené dodávateľské faktúry nesedia so zostatkom záväzkov v obratovej predvahe.",
    reasonRequired: "Ak akceptujete rozdiel, uveďte dôvod.",
    noReceivableAccount:
      "Účtový rozvrh neobsahuje účet pohľadávok, na ktorý sa dá účtovať.",
    noPayableAccount:
      "Účtový rozvrh neobsahuje účet záväzkov, na ktorý sa dá účtovať.",
    noOpenPeriod:
      "K dňu spustenia nie je otvorené žiadne účtovné obdobie. Najprv ho otvorte.",
    alreadyImported:
      "Počiatočné stavy tejto spoločnosti sú už zaúčtované. Najprv stornujte existujúci import.",
  },
  errors: {
    validation: "Skontrolujte označené polia.",
    format:
      "Tabuľku sa nepodarilo načítať. Skontrolujte riadok hlavičky a oddeľovače.",
    forbidden:
      "Počiatočné stavy môžu zaúčtovať len vlastníci, administrátori a účtovníci tejto spoločnosti.",
    notFound: "Tento import počiatočných stavov neexistuje.",
    conflict: "Počiatočné stavy sa medzitým zmenili. Skontrolujte ich znova.",
    server: "Počiatočné stavy sa nepodarilo spracovať. Skúste to znova.",
    confirm: "Potvrďte, že ste náhľad skontrolovali.",
    notReady:
      "Import obsahuje neodstránené chyby. Skontrolujte ho znova a opravte ich.",
    posting:
      "Účtovný zápis sa nepodarilo zaúčtovať. Skontrolujte účty a účtovné obdobie.",
    alreadyReversed: "Tento import je už stornovaný.",
    hasPayments:
      "Aspoň jeden importovaný doklad má úhradu alebo dobropis. Najprv ich stornujte.",
    unsaved: "Máte neuložené zmeny.",
  },
};
