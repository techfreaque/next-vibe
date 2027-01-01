import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Riziko platby",
  whopScore: "Skóre rizika Whop: {{score}}",
  threeDsUnverified: "3D Secure neoverené",
  countryMismatch: "Odlišná krajina fakturácie",
  crossContinent: "Fakturačná adresa a kupujúci sú na rôznych kontinentoch",
  avsFailed: "Spracovateľ platby nedokázal overiť PSČ fakturačnej adresy",
  avsStreetFailed:
    "Ulica sa nezhoduje s fakturačnou adresou (často len iný zápis)",
  addressMismatch: "Nesúlad vo fakturačnej adrese v USA",
  rapidLadder: "Nákupy v rýchlom slede po registrácii",
  lowUsage:
    "Nízka spotreba pred prechodom na vyšší plán ({{credits}} kreditov)",
  assessmentScore: "Riziko platby {{score}}/100",
  attemptActivity: {
    attemptWindow:
      "Blokovania a zamietnutia za predchádzajúcich {{minutes}} min",
    identityWindow: "Karty a účty za {{days}} dní",
    processorBlockedAttempts: "Transakcie zablokované spracovateľom platieb",
    hardFraudDeclines: "Definitívne zamietnutia pre podozrenie z podvodu",
    softDeclines: "Dočasné zamietnutia",
    cardProblemDeclines: "Zamietnutia pre problémy s kartou",
    otherDeclines: "Ostatné zamietnutia",
    recentCardCount: "Rôzne karty",
    recentWhopAccountCount: "Súvisiace profily na Whop",
    differentCardholderNames: "Odlišné mená držiteľov na rôznych kartách",
    yes: "Áno",
    no: "Nie",
  },
  level: {
    low: "Nízke riziko",
    highUnclear: "Vysoké riziko, nejasný prípad",
    clear: "Jednoznačné riziko",
  },
  action: {
    none: "Bez opatrenia",
    identityReview: "Vyžaduje sa overenie totožnosti",
    refundReview: "Vrátenie platby na posúdenie",
    refunded: "Platba preventívne vrátená",
    refundFailed: "Preventívne vrátenie platby sa nepodarilo",
  },
  signal: {
    scriptSignup: "Registrácia vykazuje znaky automatizácie",
    scriptCardAbuse:
      "Automatizovaná registrácia z hostingovej siete s viacerými kartami a zvýšeným rizikom podľa Whop",
    cardholderNameMismatch: "Meno držiteľa karty treba overiť",
    sameAmountAfterInsufficientFunds:
      "Po zamietnutí pre nedostatok prostriedkov bola zaplatená rovnaká suma: znižuje riziko",
    lowerAfterInsufficientFunds:
      "Nižšia suma po zamietnutí pre nedostatok prostriedkov: zvyšuje riziko",
    rapidCards: "Použitie viacerých rôznych kariet v krátkom čase",
    purchaseCluster:
      "Viacerí držitelia kariet pri pokusoch o platbu drahého predplatného v krátkom čase",
    processor: "Riziko podľa spracovateľa platby",
    threeDs: "3D Secure neoverené",
    paymentCountry: "Odlišná krajina platby",
    disposableEmail: "Jednorazový e-mail",
    newEmailDomain: "E-mailová doména sa v službe objavila nedávno",
    emailCountry: "E-mail a karta uvádzajú rôzne krajiny",
    address: "Problém s overením fakturačnej adresy",
    addressStreet: "Ulica fakturačnej adresy sa nezhoduje",
    billingName: "Nezvyčajné meno vo fakturačných údajoch",
    ladder: "Nákupy v rýchlom slede po registrácii",
    lowUsage: "Nízka spotreba kreditov pred nákupom",
    fastPayment: "Platba krátko po registrácii",
    earlyUpsell: "Upgrade alebo balík v prvý deň, overenie karty zlyhalo",
    repeatedPayments: "Viac platieb za krátky čas",
    sameCardRecovered: "Platba tou istou kartou po dočasnom zamietnutí",
    paymentIdentities: "Viac kariet alebo účtov u spracovateľa",
    cardNameChurn: "Rovnaká karta použitá pod rôznymi menami",
    cardTesting: "Testovanie kariet: neúspešné pokusy pod viacerými menami",
    sharedCardRing:
      "Jedna karta s viacerými zadanými menami alebo fakturačnými krajinami na prepojených účtoch",
    changingBuyer:
      "Jeden účet zadal v priebehu minút viac adries s rôznymi menami alebo krajinami",
    stolenCardRun:
      "Viac kariet v priebehu pár minút po zamietnutí pre podvod, z inej krajiny a bez 3D Secure",
    whopProfileNames: "Rôzne mená na účtoch Whop kupujúceho",
    processorBlocks: "Platby zablokované spracovateľom",
    relatedAccounts: "Prepojené účty",
    priorRefunds: "Predchádzajúce vrátené platby",
    priorDisputes: "Predchádzajúce spory",
    confirmedFraud: "Predchádzajúce spätné zúčtovania pre podvod",
    packUnusedSubscription:
      "Balík kreditov k novému plánu, ktorý sa takmer nepoužil",
    stolenCard: "Karta, fakturačná adresa a IP z troch krajín, bez 3D Secure",
    foreignCardNewAccount:
      "Karta z inej krajiny ako fakturačná adresa, nový účet, bez 3D Secure",
    missingEvidence: "Chýbajú údaje na posúdenie rizika platby",
  },
};
