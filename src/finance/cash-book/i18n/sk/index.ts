import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Pokladničná kniha",
  description: "Hotovosť v pokladni s každým príjmom a výdajom.",
  tillDutyTitle: "Pre firmy bez elektronickej pokladnice",
  tillDuty:
    "Od {{date}} potrebuješ elektronickú pokladnicu s certifikovaným bezpečnostným zariadením (TSE), ak tvoj ročný obrat presiahne {{turnover}} a aspoň {{cash}} z toho prijmeš v hotovosti. Táto pokladničná kniha ju nenahrádza.",
  company: "Spoločnosť",
  desk: "Názov pokladnice",
  deskHelp: "Napríklad OBCHOD. Názov je na každom pokladničnom doklade.",
  deskFormat:
    "Len písmená bez diakritiky, číslice a spojovníky, najviac 24 znakov, bez medzier.",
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
  evidenceHelp: "Číslo na doklade. Každý doklad sa dá použiť len raz.",
  countEvidence: "Doklad o spočítaní",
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
    "Spočítajte hotovosť a zadajte, koľko je v pokladnici. Ešte je prázdna? Zadajte 0.",
  confirm: "Hotovosť je spočítaná a suma súhlasí.",
  confirmVoucher: "Doklad je k dispozícii a suma súhlasí.",
  saved: "Pokladničný záznam uložený",
  opened: "Pokladnica {{desk}} je otvorená",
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
    balance: "V pokladnici je len {{amount}}.",
    account:
      "Vyberte aktívny účet tejto spoločnosti príslušného typu, na ktorý sa dá účtovať.",
    accountInUse: "Účet už patrí inej pokladnici. Vyberte samostatný účet.",
    carry:
      "V účtovníctve je do tohto dňa {{books}} v hotovosti, napočítali ste {{counted}}. Spočítajte ju znova alebo najprv zapíšte chýbajúce platby.",
    carryLater:
      "Na tomto pokladničnom účte už sú zápisy od tohto dňa alebo v inej mene. Vyberte neskorší deň alebo iný pokladničný účet.",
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
  actionQuestion: "Čo chcete zapísať?",
  noCashAccount:
    "Každá pokladnica potrebuje v účtovníctve vlastný pokladničný účet a tie vaše sú už obsadené.",
  addCashAccount: "Pridať pokladničný účet",
  whichDesk: "Pokladňa",
  chooseDesk: "Vyberte pokladnicu",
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
