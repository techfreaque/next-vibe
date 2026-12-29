import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  checklist: {
    nothingHint:
      "Nie je čo uzavrieť. Vyberte iný rok alebo najprv doplňte chýbajúce zápisy.",
    nothingTitle: "V tomto roku nie sú žiadne zápisy",
    title: "Kontrolný zoznam k uzávierke",
    next: "Ďalší krok",
    steps: {
      calendar: "Počkajte na koniec účtovného roka",
      periods: "Skontrolujte obdobia tohto roka",
      opening: "Pripravte ďalší rok",
      ledger: "Skontrolujte účtovné knihy",
      setup: "Skontrolujte nastavenia účtovníctva",
      posting: "Skontrolujte a zaúčtujte uzávierku",
    },
    status: {
      done: "Hotovo",
      todo: "Na vybavenie",
      blocked: "Zablokované",
      later: "Neskôr",
    },
    actions: {
      periods: "Otvoriť obdobia",
      journal: "Otvoriť účtovný denník",
      balance: "Otvoriť predvahu",
      accounts: "Otvoriť účtový rozvrh",
    },
  },
  title: "Ročná uzávierka",
  description:
    "Odsúhlaste účtovné obdobie a skontrolujte zápisy na uzavretie a otvorenie účtovných kníh.",
  tag: "Ročná účtovná uzávierka",
  company: "Spoločnosť",
  year: "Rok začiatku účtovného obdobia",
  yearHelp:
    "Zadajte kalendárny rok, v ktorom sa začalo účtovné obdobie spoločnosti.",
  summary: "Kontrola pred uzávierkou",
  range: "Účtovné obdobie",
  nextFrom: "Začiatok nasledujúceho účtovného obdobia",
  currency: "Funkčná mena",
  debit: "Má dať",
  credit: "Dal",
  difference: "Rozdiel predvahy",
  beforeTax: "Výsledok hospodárenia pred zdanením",
  currentTax: "Zaúčtovaná splatná daň z príjmov",
  result: "Výsledok hospodárenia po zdanení",
  retained: "Účty nerozdeleného zisku a neuhradenej straty",
  accounts: "Zostatky účtov pred uzávierkou",
  account: "Účet",
  opening: "Začiatočný zostatok",
  closing: "Zostatok pred uzávierkou",
  plan: "Uzávierkové a otváracie zápisy",
  entry: "Účtovný zápis",
  amount: "Suma",
  blocked: "Doriešte pred zaúčtovaním",
  token: "Identifikátor náhľadu",
  missingAccounts: "Chýbajúci účet",
  missingAccountsList:
    "V účtovom rozvrhu chýbajú: {{codes}}. Doplňte tieto účty zo vzorového rozvrhu krajiny alebo ich znova aktivujte a obnovte náhľad.",
  pendingReview: {
    title: "Čaká na kontrolu účtovníkom",
    message:
      "Priradenie účtov pre túto krajinu ešte neskontroloval žiadny účtovník. Pred zaúčtovaním prejdite každý zápis so svojím daňovým poradcom. Nejde o overenú účtovnú závierku.",
  },
  receipt: "Záznam o zaúčtovaní",
  postedAt: "Čas zaúčtovania (UTC)",
  unavailable: "Nedostupné",
  preview: "Zobraziť náhľad uzávierky",
  review: "Skontrolovať a potvrdiť",
  back: "Späť",
  confirmTitle: "Zaúčtovať uzávierku a otvorenie",
  confirmDescription:
    "Zaúčtujte skontrolované zápisy, zamknite skončené obdobie a otvorte nasledujúce.",
  evidenceTitle: "Podklady účtovníka",
  evidenceDescription:
    "Ku každej kontrole uveďte odkaz na podklad. Prípadné úpravy zaúčtujte pred potvrdením.",
  assessedTax: "Vyčíslená splatná daň z príjmov",
  assessedTaxHelp:
    "Zadajte vyčíslenú sumu vo funkčnej mene s desatinnou bodkou. Nulu uveďte len vtedy, ak ju preukazuje výpočet.",
  confirm:
    "Skontroloval som podklady a podmienky uzavretia kníh a schvaľujem zaúčtovanie a zamknutie obdobia.",
  posted: "Uzávierka zaúčtovaná",
  postedHelp:
    "Obdobie je zamknuté. Zostatky určené na prevod sú zaúčtované ako začiatočné stavy.",
  replayed: "Zápisy už boli zaúčtované",
  stage: {
    nominal: "Uzavrieť nákladové a výnosové účty",
    balance: "Uzavrieť súvahové účty",
    result: "Previesť výsledok hospodárenia",
    opening: "Otvoriť nasledujúce účtovné obdobie",
  },
  evidence: {
    eligibility: "Právna forma a podmienky uzavretia",
    reconciliation: "Odsúhlasenie analytickej evidencie",
    fx: "Ocenenie v cudzej mene",
    depreciation: "Odpisy a zníženie hodnoty",
    provisions: "Rezervy a časové rozlíšenie",
    stocktake: "Inventarizácia a potvrdenia zostatkov",
    tax: "Výpočet dane z príjmov",
  },
  evidenceHelp: {
    eligibility:
      "Uveďte podklad, že spoločnosť účtuje podľa podporovaného postupu podvojného účtovníctva a obdobie nemá konečné ani zmenené schválenie či podanie.",
    reconciliation:
      "Uveďte odsúhlasenie pohľadávok, záväzkov, banky, pokladnice a ďalšej analytickej evidencie s hlavnou knihou.",
    fx: "Uveďte podklad k oceneniu ku dňu uzávierky a súvisiace zápisy alebo doklad, že úprava nevznikla.",
    depreciation:
      "Uveďte kontrolu dlhodobého majetku a zaúčtované odpisy alebo zníženia hodnoty.",
    provisions:
      "Uveďte podklady k rezervám, časovému rozlíšeniu a súvisiace opravné zápisy.",
    stocktake:
      "Uveďte podpísané inventúrne súpisy, potvrdenia zostatkov a vysporiadanie rozdielov.",
    tax: "Uveďte výpočet splatnej dane a posúdenie odloženej dane vrátane súvisiacich zápisov alebo podkladu k nulovej dani.",
  },
  blockers: {
    profile:
      "Pre tento profil krajiny alebo účtovné obdobie chýba overený postup účtovania.",
    currency: "Funkčná mena chýba alebo sa líši od meny profilu.",
    periods:
      "Vyžadujú sa súvislé čiastkové obdobia, otvorené záverečné obdobie a spôsobilé predchádzajúce obdobia.",
    priorPeriods:
      "Skoršie obdobie ešte možno meniť. Pred prevodom zostatkov ho definitívne uzavrite.",
    openingPeriod:
      "Na prvý deň nasledujúceho účtovného obdobia musí nadväzovať spôsobilé otvorené obdobie.",
    future: "Počkajte, kým sa účtovné obdobie skončí.",
    amended:
      "Uzavierané alebo otvárané obdobie sa už opätovne otvorilo. Zmenu doriešte s účtovníkom.",
    drafts: "Rozpracované účtovné zápisy zaúčtujte alebo doriešte.",
    openingActivity:
      "V otváracom období už sú zápisy alebo je neskoršie obdobie konečné. Otvorenie odsúhlaste osobitne.",
    existingClose:
      "Hlavná kniha už obsahuje uzávierkový zápis alebo nečakaný pohyb na technickom účte.",
    empty: "Vo vybranom rozsahu nie sú žiadne zaúčtované zápisy.",
    valuations:
      "Prinajmenšom jeden riadok nemá správne ocenenie vo funkčnej mene.",
    integrity:
      "Aspoň jeden zápis je neúplný, nevyrovnaný alebo patrí inej spoločnosti či obdobiu.",
    unbalanced: "Predvaha vo funkčnej mene vykazuje rozdiel.",
    mapping: "Overte bežné aj uzávierkové účty podľa profilu krajiny.",
    priorNominal:
      "Vysporiadajte začiatočné zostatky nákladových alebo výnosových účtov z minulých období.",
    priorResult:
      "Vysporiadajte zostatok z minulého obdobia na účte výsledku hospodárenia v schvaľovaní.",
    foreignOpening:
      "Otvorené zostatky v cudzej mene treba previesť v oboch menách.",
    precision:
      "Navrhnutý riadok prekračuje presnosť alebo limit sumy hlavnej knihy.",
    taxPosting:
      "Pred uzávierkou odsúhlaste zaúčtovanú splatnú daň so záväzkom z dane.",
  },
  errors: {
    unauthorized: "Ak chcete skontrolovať účtovné obdobie, prihláste sa.",
    validation: "Vyplňte odkazy na podklady a výslovne potvrďte zaúčtovanie.",
    forbidden:
      "Operáciu môže vykonať aktívny vlastník, správca alebo účtovník spoločnosti.",
    server: "Operáciu ročnej uzávierky sa nepodarilo dokončiť.",
    unknown: "Pri uzávierke nastala neočakávaná chyba.",
    conflict: "Náhľad sa zmenil. Pred potvrdením ho obnovte.",
    network: "Skontrolujte pripojenie a skúste znova.",
    notFound: "Účtovné obdobie sa nenašlo.",
    unsaved: "Zmeny podkladov ešte nie sú uložené.",
    blocked: "Pred zaúčtovaním doriešte položky uvedené v náhľade uzávierky.",
    taxMismatch:
      "Vyčíslená splatná daň sa líši od zaúčtovanej. Odsúhlaste daň a obnovte náhľad.",
    final: "Za toto účtovné obdobie už existuje nemenný záznam o zaúčtovaní.",
  },
};
