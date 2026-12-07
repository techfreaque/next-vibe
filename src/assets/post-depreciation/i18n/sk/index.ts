import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Účtovné odpisy",
  description:
    "Skontrolujte majetok a mesiac. Potvrdením zaúčtujete odpis do hlavnej knihy. Daňové odpisy a odhady sa vedú osobitne.",
  company: "Spoločnosť",
  asset: "Dlhodobý majetok",
  month: "Mesiac odpisu",
  monthHelp: "Zadajte mesiac vo formáte RRRR-MM.",
  from: "Odpis od",
  through: "Odpis do",
  bookingDate: "Dátum zaúčtovania",
  amount: "Účtovný odpis",
  receiptAmount: "Pôvodná suma odpisu",
  currency: "Funkčná mena",
  debit: "Má dať · Náklady na odpisy",
  credit: "Dal · Oprávky k majetku",
  approvalReference: "Referencia schválenia účtovníkom",
  preview: "Skontrolovať zápis",
  post: "Zaúčtovať odpis",
  confirmHelp: "Pred zaúčtovaním skontrolujte sumu, účty a dátum.",
  confirm: "Schvaľujem tieto položky na zaúčtovanie do hlavnej knihy.",
  token: "Referencia kontroly",
  blocked: "Účtovanie zablokované",
  receipt: "História účtovných zápisov",
  status: "Stav",
  posted: "Zaúčtované",
  reversed: "Stornované",
  journal: "Pôvodný účtovný zápis",
  reversal: "Storno zápis",
  blockers: {
    currency:
      "Majetok aj jeho schválenie musia používať funkčnú menu nastavenú pre spoločnosť.",
    precision:
      "Obstarávacia cena a zostatková hodnota musia byť vyjadrené v celých najmenších jednotkách funkčnej meny.",
    unsupported:
      "Na tento mesiac nie je k dispozícii podporovaný účtovný odpisový plán pre zaradený majetok.",
    zero: "Odpis za tento mesiac po zaokrúhlení vychádza na nulu.",
    future: "Účtovať za tento mesiac môžete od jeho posledného dňa.",
    period:
      "Dátum zaúčtovania musí patriť do otvoreného obdobia. Prekrývajúce sa uzavreté alebo zamknuté obdobie zápis blokuje.",
    year: "Účtovná uzávierka pokrýva tento alebo neskorší dátum. Úpravu preberte s účtovníkom.",
    approval:
      "Účtovník musí pre tento majetok, spoločnosť, krajinu a mesiac schváliť platnú dvojicu účtov.",
    accounts:
      "Schválené účty v rozvrhu spoločnosti musia byť aktívne, určené na účtovanie a správne zaradené.",
  },
  errors: {
    validation: "Skontrolujte mesiac, majetok a potvrdenie.",
    signIn: "Na kontrolu účtovných odpisov sa prihláste.",
    forbidden:
      "V tejto spoločnosti musíte mať rolu účtovníka, správcu alebo vlastníka.",
    notFound: "Dlhodobý majetok sa v tejto spoločnosti nenašiel.",
    stale: "Pred zaúčtovaním otvorte nový náhľad.",
    posted:
      "Za tento majetok a mesiac už existuje zápis. Jeho históriu nájdete v náhľade.",
    history:
      "Väzby v histórii zápisov nesedia. Požiadajte účtovníka o ich odsúhlasenie.",
    server: "Operáciu s odpisom sa nepodarilo dokončiť.",
    network: "Účtovná služba je nedostupná.",
    unsaved: "Potvrdenie ešte nebolo odoslané.",
  },
};
