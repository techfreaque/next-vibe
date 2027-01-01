import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Pokladničná kniha",
  description: "Hotovosť v pokladni s každým príjmom a výdajom.",
  company: "Spoločnosť",
  desk: "Krátky názov pokladne",
  deskHelp:
    "Použite najviac 24 písmen, číslic alebo spojovníkov. Každá pokladnica má pre každú menu vlastný číselný rad.",
  desks: "Pokladnice",
  currency: "Mena pokladnice",
  account: "Číslo účtu",
  cashAccount: "Pokladničný účet",
  counterAccount: "Zaúčtovať na",
  openedOn: "Dátum otvorenia",
  openingAmount: "Počiatočný stav",
  balance: "Stav pokladnice",
  balanceAfter: "Zostatok po zaúčtovaní",
  vouchers: "Pokladničné doklady",
  voucher: "Pokladničný doklad",
  page: "Strana",
  previous: "Predchádzajúca strana",
  next: "Ďalšia strana",
  number: "Číslo dokladu",
  date: "Dátum",
  recordedAt: "Zaúčtované (UTC)",
  amount: "Suma",
  reason: "Za čo",
  counterparty: "Od koho alebo komu",
  evidence: "Číslo dokladu",
  evidenceHelp:
    "Pri otvorení uveďte odkaz na súpis hotovosti. Pri platbe uveďte samostatný odkaz na doklad k tomuto pohybu.",
  accountant: "Overil(a)",
  acceptedOn: "Dátum overenia",
  acceptance: "Podklad, napríklad podpísaný hárok",
  acceptanceTitle: "Spočítanie overil niekto iný",
  relationship: "Zmluva alebo objednávka",
  relationshipHelp:
    "Pri každej čiastkovej platbe z tej istej zmluvy alebo záväzku použite rovnaké označenie, aj keď sa zmení pokladnica alebo mena.",
  relationshipTotal: "Dohodnutá celková suma (EUR)",
  relationshipTotalHelp:
    "Zadajte celú splatnú sumu vrátane splátok a súm evidovaných mimo tejto pokladničnej knihy.",
  statutoryAmount: "Suma započítaná do limitu (EUR)",
  statutoryRule: "Pravidlo pre platby v hotovosti",
  statutoryRateDate: "Dátum referenčného kurzu",
  statutoryQuote: "Jednotky meny pokladnice za 1 EUR",
  document: "Číslo faktúry",
  documentHelp:
    "Pri príjme uveďte číslo odberateľskej faktúry, pri výdaji číslo dodávateľskej faktúry. Pri platbe bez faktúry pole nechajte prázdne.",
  fiscalReceipt: "Identifikátor externého dokladu eKasa",
  fiscalHelp:
    "Zadajte identifikátor už vydaného dokladu eKasa. Vyžaduje sa pri úhrade odberateľskej faktúry a pri príjme na výnosový účet.",
  journal: "Účtovný zápis",
  postedBy: "Zaúčtoval",
  record: "Zaevidovať hotovosť",
  recordDescription: "Zapíšte prijatú alebo vyplatenú hotovosť.",
  openHelp:
    "Zadajte spočítanú hotovosť na začiatku dňa. Musí súhlasiť so zostatkom samostatného pokladničného účtu pred týmto dátumom. Pri prázdnej pokladnici zadajte nulu.",
  confirm: "Hotovosť je spočítaná a suma súhlasí.",
  confirmVoucher: "Doklad je k dispozícii a suma súhlasí.",
  saved: "Pokladničný záznam uložený",
  replayed: "Už zaevidované",
  emptyDesks: "Zatiaľ žiadna pokladňa",
  emptyVouchers: "Pokladnica zatiaľ nemá doklady",
  chooseAccount: "Vybrať účet",
  review: "Skontrolovať doklad",
  submit: "Potvrdiť a zaúčtovať",
  actions: {
    open: "Otvoriť pokladnicu",
    in: "Príjem hotovosti",
    out: "Výdaj hotovosti",
  },
  errors: {
    unauthorized: "Na otvorenie pokladničnej knihy sa prihláste.",
    validation: "Skontrolujte dátum, menu, sumu a povinné podklady.",
    forbidden:
      "Pokladničná kniha je prístupná aktívnemu vlastníkovi, správcovi alebo účtovníkovi tejto spoločnosti.",
    server: "Požiadavku v pokladničnej knihe sa nepodarilo dokončiť.",
    unknown: "Pokladničná kniha vrátila neočakávaný výsledok.",
    conflict: "Pokladničný záznam je v rozpore s existujúcim zápisom.",
    network:
      "Pripojenie k pokladničnej knihe zlyhalo. Skúste to znova s rovnakým odkazom na podklad.",
    notFound: "Pokladnica pre túto spoločnosť a menu sa nenašla.",
    unsaved: "Pokladničný záznam obsahuje neuložené zmeny.",
    duplicate:
      "Odkaz na podklad alebo pokladnica už boli použité s inými údajmi.",
    chronology:
      "Dátum nesmie byť skorší ako dátum posledného dokladu alebo otvorenia pokladnice.",
    period:
      "Pred zaúčtovaním otvorte účtovné obdobie, do ktorého tento dátum patrí.",
    balance: "Po výdaji by bol zostatok pokladnice záporný.",
    account:
      "Vyberte aktívny účet tejto spoločnosti príslušného typu, na ktorý sa dá účtovať.",
    accountInUse: "Účet už patrí inej pokladnici. Vyberte samostatný účet.",
    carry:
      "Spočítaná hotovosť musí súhlasiť so stavom účtu pred otvorením. Najprv vyriešte zápisy odo dňa otvorenia alebo zápisy v inej mene.",
    acceptance:
      "Uveďte, kto spočítanie overil, kedy a čím to doložíte. Alebo nechajte všetky tri polia prázdne.",
    rule: "Na tento deň chýba úradný kurz, preto sa platba nedá zaúčtovať.",
    limit:
      "Na jeden obchod je povolených najviac {{amount}} v hotovosti. Táto platba limit presahuje alebo bola pri obchode predtým iná celková suma.",
    document:
      "Táto platba nesedí s faktúrou. Vyberte schválenú dodávateľskú faktúru a zaplaťte presne otvorenú sumu, alebo otvorenú odberateľskú faktúru a prijmite najviac otvorenú sumu.",
    fiscal: "Pred zaúčtovaním uveďte identifikátor už vydaného dokladu eKasa.",
    posting:
      "Zápis sa nepodarilo zaúčtovať. Skontrolujte účty, účtovné obdobie a kurz.",
    wholeAmount:
      "Zadajte celú sumu obchodu. Podľa nej sa počíta limit hotovosti.",
  },
  emptyDesksHint:
    "Spočítajte hotovosť a otvorte s ňou pokladňu. Potom sem zapisujte každú platbu.",
  whichDesk: "Pokladňa",
  payment: "Platba",
  openingSection: "Pokladňa",
  wholeAmount: "Je to celá suma obchodu, bez splátok",
  wholeHint:
    "Na jeden obchod je povolených najviac {{amount}} v hotovosti. Počítajú sa aj časti zaplatené inak.",
  confirmFiscal:
    "Doklad je k dispozícii a suma súhlasí. Ak je potrebný doklad z eKasy, už je vydaný.",
  cashLimit: "Limit hotovosti na obchod (EUR)",
  bill: "Dodávateľská faktúra",
  invoice: "Odberateľská faktúra",
};
