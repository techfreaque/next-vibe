import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Zapísať výdavok",
  description: "Napíšte, za čo a koľko ste zaplatili. Zaúčtuje sa samo.",
  fields: {
    company: "Firma",
    amount: "Koľko?",
    amountHelp: "Celá zaplatená suma s DPH.",
    purpose: "Za čo to bolo?",
    purposePlaceholder: "Napríklad parkovanie, známky, káva",
    account: "Druh nákladu",
    accountHelp: "Bez výberu rozhodne text výdavku.",
    paidFrom: "Zaplatené z",
    paidFromHelp: "Pokladnica alebo bankový účet. Bez výberu pokladnica.",
    date: "Kedy?",
    dateHelp: "Bez výberu dnes.",
    taxRate: "DPH na bločku",
    taxRateHelp: "Sadzba z bločku, 0,23 pre 23 %. Ak tam nie je, nechajte 0.",
    taxOther: "Iná sadzba",
    receipt: "Doklad (nepovinné)",
    receiptHelp: "Fotka alebo PDF dokladu.",
    receiptName: "Názov súboru dokladu",
    receiptType: "Typ súboru dokladu",
    corrects: "Opravuje zápis",
    correctsHelp: "Chybný zápis. Stornuje sa a nahradí ho tento.",
  },
  account: {
    fits: "Hodí sa k „{{purpose}}“.",
    general: "Nie ste si istí? Toto sedí na väčšinu drobných výdavkov.",
  },
  paidFrom: {
    cash: "Pokladnica",
    bank: "Banka",
    bankTitle: "Bude táto platba aj na výpise z účtu?",
    bankHint: "Priraďte ju v časti Banka. Inak sa započíta dvakrát.",
    openBank: "Otvoriť Banku",
  },
  booking: {
    title: "Takto sa to zaúčtuje",
    tax: "DPH, ktorú dostanete späť",
    full: "Viac nákladov alebo účtov naraz? Otvoriť úplný zápis",
  },
  submit: "Zaúčtovať výdavok",
  saved: "Výdavok zaúčtovaný",
  savedMessage: "{{amount}} za: {{purpose}}. Zaplatené z: {{account}}.",
  view: "Zobraziť zápis",
  another: "Zapísať ďalší",
  correct: {
    title: "Opraviť {{number}}",
    description:
      "Zmeňte, čo je zle, a uložte. Starý zápis sa stornuje a ostane viditeľný.",
    submit: "Uložiť opravu",
    saved: "Opravené",
    savedMessage:
      "{{entry}} teraz nahrádza {{corrected}}. Oba zápisy ostávajú prepojené.",
    oldReceipt: "Doklad ostáva pri starom zápise. Sem pridajte len nový.",
  },
  result: {
    entryNumber: "Číslo zápisu",
    currency: "Mena",
    receiptProblem: "Doklad sa neuložil",
  },
  receipt: {
    tooLarge: "Súbor je príliš veľký. Limit je {{size}}.",
    unreadable: "Súbor sa nepodarilo prečítať. Vyberte ho znova.",
  },
  errors: {
    amount: "Zadajte, koľko ste zaplatili, napríklad 12,50.",
    purpose: "Napíšte jedným-dvoma slovami, za čo to bolo.",
    account: "Vyberte druh nákladu.",
    paidFrom: "Vyberte pokladnicu alebo banku.",
    period:
      "Účtovníctvo za tento deň je uzavreté. Vyberte deň v otvorenom mesiaci.",
    cashBook:
      "Pokladnica {{desk}} má vlastnú pokladničnú knihu. Zapíšte platbu tam.",
    noTaxAccount:
      "Vo vašich knihách chýba účet pre DPH na vstupe. Nastavte DPH na 0 % alebo účet pridajte.",
    noCash: "Vo vašich knihách ešte nie je pokladnica ani bankový účet.",
    unauthorized: "Ak chcete zapísať výdavok, prihláste sa.",
    validation: "Skontrolujte označené polia.",
    forbidden: "Výdavky môže zapisovať len majiteľ, správca alebo účtovník.",
    server: "Nepodarilo sa to. Nič sa nezaúčtovalo.",
    conflict: "Tento zápis sa tu nedá opraviť.",
    network: "Bez pripojenia. Nič sa nezaúčtovalo.",
    notFound: "Nenašlo sa.",
    unsaved: "Máte neuložené zmeny.",
  },
};
