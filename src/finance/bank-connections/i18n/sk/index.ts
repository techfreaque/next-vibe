import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  possibleDuplicateBookings:
    "Pohyby sa môžu prekrývať so skorším importom. Pred ďalším pokusom skontrolujte bankový účet v hlavnej knihe. Neuložil sa žiadny pohyb.",
  privacyBeforeImport:
    "Pred náhľadom alebo importom pohybov nastavte pravidlá ochrany súkromia.",
  previewResult: "Výsledok náhľadu",
  importResult: "Výsledok importu",
  bookingDay: "Dátum zaúčtovania {{date}}",
  bookingWindow: "Účtovné obdobie od {{from}} do {{to}}",
  providerBookings: "Skontrolované pohyby od poskytovateľa",
  eligibleBookings: "Povolené firemné pohyby",
  savedBookings: "Zaúčtované",
  previewPrivacyResult:
    "Vyradené pohyby nespĺňali Vaše pravidlá ochrany súkromia. Faktúry sa párujú pri uložení. Nejednoznačné zhody zostávajú nespárované.",
  importPrivacyResult:
    "Vyradené pohyby nespĺňali Vaše pravidlá ochrany súkromia. Nejednoznačné zhody s faktúrami zostávajú nespárované.",
  setup: "Nastaviť bankové prepojenie",
  setupHint:
    "Uložte účtovný účet a počiatočný dátum. Potom nastavte súkromie. Pri nastavení sa transakcie nenačítajú.",
  privacyAction: "Nastaviť súkromie",
  privacyRequired:
    "Pred načítaním bankových transakcií uložte nastavenia súkromia.",
  setupSaved:
    "Bankové prepojenie sa uložilo. Teraz môžete nastaviť pravidlá pre dodávateľov.",
  supplierTotals: "Sumy podľa spárovaných dodávateľov za obdobie",
  errors: {
    validation: {
      title: "Skontrolujte zadané údaje",
      description:
        "Vyberte firmu a aktívny bankový účet v mene firmy, na ktorý možno účtovať.",
    },
    network: {
      title: "Chyba siete",
      description: "Skontrolujte pripojenie a skúste to znova.",
    },
    unauthorized: {
      title: "Prihlásenie je povinné",
      description: "Na párovanie bankových transakcií sa prihláste.",
    },
    forbidden: {
      title: "Prístup zamietnutý",
      description: "Vaša rola vo firme neumožňuje túto akciu.",
    },
    notFound: {
      title: "Riadok bankového výpisu alebo účet nie je k dispozícii",
      description: "Skontrolujte vybranú firmu a bankový účet.",
    },
    server: {
      title: "Operácia s výpisom zlyhala",
      description:
        "Skúste to znova. Pri neúspešnej operácii zostanú záznamy bez zmeny.",
    },
    unknown: {
      title: "Neočakávaná chyba pri práci s výpisom",
      description: "Skúste to znova.",
    },
    unsavedChanges: {
      title: "Neuložené zmeny",
      description: "Formulár obsahuje neuložené zmeny.",
    },
    conflict: {
      title: "Konflikt pri párovaní bankových transakcií",
      description: "Obnovte výpis a skontrolujte vybraný zápis.",
    },
  },
  maintenance: "Údržba bankových pripojení",
  maintenanceHint:
    "Vymaže súkromné údaje po uplynutí lehoty uchovávania, upozorní majiteľov účtov na končiaci sa súhlas a aktualizuje zapnuté pripojenia.",
  completed: "Aktualizované pripojenia",
  failedFeeds: "Pripojenia na kontrolu",
  notified: "Odoslané upozornenia",
  syncEnabled: "Denná synchronizácia s bankou zapnutá",
  matchedOnly: "Ponechať iba pohyby zodpovedajúce pravidlám pre dodávateľov",
  discardedCount: "Vyradené",
  autoMatched: "Spárované s faktúrami",
  discardHint:
    "Keď je zapnuté, pohyby bez firemného pravidla sa zahodia bez stopy. Nechajte vypnuté: počkajú 30 dní v schránke na kontrolu.",
  company: "Spoločnosť",
  account: "Bankový účet v hlavnej knihe",
  start: "Prvý deň účtovania",
  daily: "Načítavať denne",
  connect: "Pripojiť banku",
  review: "Skontrolovať pohyby",
  held: "Čaká na kontrolu",
  privateCount: "Súkromné",
  connected:
    "Prvý import sa práve spúšťa. Načíta až rok zaúčtovaných pohybov, kým ich banka ešte poskytuje.",
  failed: "Banku sa nepodarilo pripojiť. Skúste ju pripojiť znova.",
  consentFailure: {
    attemptUnavailable:
      "Tento odkaz na prihlásenie do banky vypršal alebo už bol použitý. Zvoľte Pripojiť banku a začnite znova.",
    denied:
      "Prihlásenie do banky bolo zrušené alebo zamietnuté. Zvoľte Pripojiť banku a skúste to znova.",
    noLinkedAccounts:
      "Prihlásenie do banky prebehlo, ale nevrátil sa žiadny účet. Ak banka zobrazí zoznam účtov, označte aspoň jeden. Ak ho nezobrazila, správca musí najprv prepojiť túto banku s aplikáciou Enable Banking (Control Panel, Link accounts). Potom pripojte znova.",
    forbidden: "Banku môže pripojiť len správca firmy. Požiadajte správcu.",
    ledgerAccountUnavailable:
      "Zvolený bankový účet v účtovnej knihe je neaktívny alebo už neprijíma zápisy. Vyberte aktívny účet a pripojte znova.",
    bankMismatch:
      "Banka potvrdila inú banku alebo iný typ účtu, než ste zvolili. Vyberte presne túto banku a Osobný alebo Firemný a pripojte znova.",
    consentExpired:
      "Prístup udelený bankou už skončil. Pripojte znova a získajte nový súhlas.",
    providerUnavailable:
      "Banka alebo Enable Banking neodpovedali. Počkajte pár minút a pripojte znova.",
    providerRejected:
      "Enable Banking odmietol odpoveď banky. Pripojte znova. Ak to dvakrát zlyhá, napíšte podpore aj s časom pokusu.",
    applicationAccessDenied:
      "Enable Banking odmietol prístup tejto aplikácii. Skontrolujte stav aplikácie a pripojte znova.",
    invalidSession:
      "Banka poslala údaje o účte, ktoré nevieme prečítať. Príčinu sme zaznamenali. Napíšte podpore aj s časom pokusu.",
    unexpected:
      "Pripojenie sa nepodarilo uložiť. Príčinu sme zaznamenali. Skúste to znova o pár minút.",
  },
  check: "Otestovať službu pripojenia banky",
  active: "Aplikácia má povolený prístup k informáciám o účtoch.",
  inactive: "Prístup aplikácie k informáciám o účtoch nie je aktívny.",
  appUnavailable: "Stav aplikácie sa nepodarilo overiť.",
  linking:
    "Pripojte banku a importujte jej zaúčtované pohyby. Firemné idú do účtovníctva, neznáme čakajú na vašu kontrolu.",
  pick: "Vyberte účet, ktorý chcete použiť na náhľad zaúčtovaných pohybov.",
  finishPeriod: "Uzavrieť obdobie",
  apply: "Spustiť import",
  previewAction: "Náhľad importu",
  dailyHint:
    "Vyberte počiatočný dátum a pred importom skontrolujte priradenie dodávateľov.",
  importFile: "Radšej importovať súbor",
  title: "Pripojené bankové účty",
  description: "Banka sem posiela nové pohyby sama.",
  select: "Vyberte bankové pripojenie",
  preview: "Iba náhľad",
  sync: "Načítať bankové pohyby",
  connection: "Bankové pripojenie",
  consentUntil: "Súhlas platí do",
  period: "Obdobie zaúčtovania",
  imported: "Importované",
  skipped: "Už importované",
  unavailable:
    "Bankové pripojenie nie je dostupné. Skontrolujte pripojenie a prístup k účtu.",
  consent: "Platnosť súhlasu uplynula. Pred načítaním ho obnovte v banke.",
  rateLimit: "Banka je vyťažená. Skúste to neskôr.",
  invalidResponse:
    "Banka vrátila neúplný výpis. Posledný dátum importu sa zachoval.",
  windowTooLarge:
    "Obdobie obsahuje príliš veľa pohybov. Importujte kratší výpis.",
  empty: "Žiadne pripojené bankové účty",
  noBookings: "V tomto období neboli zaúčtované žiadne pohyby.",
  newBookings: "Nové pohyby",
  through: "Posledný importovaný deň",
  viewTransactions: "Zobraziť importované transakcie",
  connectedTitle: "Banka je pripojená",
  failedTitle: "Banku sa nepodarilo pripojiť",
  connectAgain: "Pripojiť znova",
  bookedInto: "Účtuje na {{account}}",
  notInBooks: "Zatiaľ nie je v účtovníctve",
  mapHint:
    "Vyberte bankový účet v hlavnej knihe, na ktorý sa má tento účet účtovať. Import sa spustí hneď potom.",
  mapAction: "Účtovať na tento účet",
  importFirst: "Importovať históriu",
  importNew: "Importovať nové pohyby",
  importRunning: "Importujú sa pohyby zaúčtované od {{date}}…",
  importRunningNew: "Importujú sa nové pohyby…",
  importRunningHint: "Trvá to najviac minútu. Môžete zostať na tejto stránke.",
  importFailed: "Import sa zastavil",
  nextReview:
    "Ďalej: označte ako firemné alebo súkromné pohyby, ktoré pravidlá nerozpoznali ({{count}}).",
  nextMatch:
    "Ďalej: priraďte otvorené pohyby k faktúram a dokladom ({{count}}).",
  nextDone:
    "Všetky importované pohyby sú priradené. Nové prídu s ďalším importom.",
  reviewAction: "Skontrolovať teraz ({{count}})",
  matchAction: "Priradiť pohyby ({{count}})",
  balances: {
    title: "Kontrola zostatku v banke",
    titleShort: "Kontrola zostatku",
    description:
      "Porovnáva zostatok, ktorý hlási banka, s vaším účtovníctvom, deň po dni. Súkromné platby sa počítajú len ako denný súčet.",
    from: "Od",
    to: "Do",
    feeds: "Bankové účty",
    rangeInvalid:
      "Vyberte začiatočný dátum pred koncovým, najviac 400 dní od seba.",
    booksInto: "Účtuje na {{account}}",
    latest: "Zostatok v banke {{amount}} k {{date}}",
    types: {
      CLBD: "Zostatok na konci dňa",
      ITBD: "Doteraz zaúčtované v ten deň",
      XPCD: "Obsahuje ešte čakajúce platby",
    },
    noBalance:
      "Zatiaľ nie je uložený žiadny zostatok. Najbližšia synchronizácia s bankou ho načíta.",
    needTwo:
      "Kontrola sa spustí, keď budú uložené zostatky z dvoch rôznych dní. Denná synchronizácia pridá jeden každý deň.",
    mismatchSummary:
      "Dni s rozdielom: {{count}}. V ten deň chýba zaúčtovanie alebo je nesprávne.",
    allMatch: "Každý deň sedí. Banka a účtovníctvo sa zhodujú.",
    table: "Denná kontrola zostatku pre {{name}}",
    columns: {
      day: "Deň",
      balance: "Zostatok v banke",
      bankChange: "Zmena v banke",
      ledgerChange: "Zaúčtované",
      privateSum: "Súkromné",
      notBooked: "Ešte nezaúčtované",
      difference: "Výsledok",
    },
    total: "{{from}} až {{to}}",
    compact: "Banka {{bank}} · zaúčtované {{booked}} · súkromné {{private}}",
    matches: "Sedí",
    off: "Rozdiel {{amount}}",
    formula:
      "Zmena v banke = zaúčtované + súkromné + ešte nezaúčtované. Nezaúčtované sú bankové pohyby bez zaúčtovania a platby, ktoré čakajú na vaše rozhodnutie.",
    noFeeds: "Žiadne prepojenie s bankou",
    noFeedsHint:
      "Prepojte banku v časti Bankové účty. Kontrola začne prvou synchronizáciou.",
    openCheck: "Skontrolovať zostatky",
  },
  wallet: {
    title: "Načítať krypto peňaženku",
    description:
      "Vaše krypto transakcie z Revolutu pridá medzi pohyby na kontrolu. Nič sa nezaúčtuje.",
    from: "Od",
    action: "Načítať peňaženku",
    read: "Načítané transakcie",
    new: "Nové",
    known: "Už na kontrole alebo rozhodnuté",
    unpriced: "Bez hodnoty v EUR",
    notConfigured: "Toto bankové prepojenie nemá nastavenú krypto peňaženku.",
    checkInput: "Vyberte začiatočný dátum, ktorý nie je v budúcnosti.",
    refused:
      "Revolut odmietol kľúč k peňaženke. Skontrolujte, či je aktívny a môže čítať transakcie.",
    unavailable:
      "Revolut nevrátil celý zoznam. Nič sa neuložilo. Skúste to znova o pár minút.",
  },
};
