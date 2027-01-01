import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Ochranné vrátenie platby",
  description:
    "Vráťte všetky platby účtu alebo vybrané platby. Ukončite dotknuté predplatné a odoberte zvyšné kredity z týchto nákupov.",
  account: "ID účtu",
  payments: "ID platieb",
  reason: "Dôvod",
  reasonHint: "Prečo sa peniaze vracajú. Dôvod zostane uložený pri prípade.",
  reasonMissing: "Napíšte, prečo sa peniaze vracajú.",
  reasons: {
    threeCountries:
      "Karta, fakturačná adresa a IP boli z troch krajín, bez 3D Secure.",
    newBuyerAccounts:
      "Po tomto nákupe niekto skúsil inú kartu cez iný profil Whop.",
    cardTesting:
      "Po tomto nákupe účet skúšal viacero ďalších kariet pod rôznymi menami.",
    unusedPlanPack:
      "K novému, takmer nepoužitému predplatnému bol kúpený balík kreditov.",
    blockedCard: "Karta patrí účtu, ktorý má zablokované platby kartou.",
    issuerFlag: "Banka alebo držiteľ karty nahlásil platbu z tohto účtu.",
  },
  resume: "ID prípadu na pokračovanie",
  validation:
    "Zadajte účet, zoznam platieb alebo prípad, v ktorom chcete pokračovať.",
  confirm: "Potvrdiť vrátenie platby",
  case: "Prípad vrátenia platby",
  complete: "Vrátenie platby dokončené",
  pending: "Niektoré kroky ešte čakajú na vybavenie",
  mailSent: "E-mail zákazníkovi bol odoslaný",
  mailPending: "E-mail zákazníkovi čaká na odoslanie",
  mailUnconfirmed: "Doručenie e-mailu zákazníkovi nie je potvrdené",
  byHand: {
    title: "Vrátené ručne",
    description:
      "Zapíš vrátenie v kryptomene, ktoré už odišlo z peňaženky. Zaúčtuje sa, kredity sa odoberú a prípad sa uzavrie. Odtiaľto sa neposielajú žiadne peniaze.",
    payment: "ID platby",
    amount: "Vrátená suma",
    amountHint: "V mene platby.",
    reference: "ID transakcie",
    referenceHint: "ID prevodu v blockchaine.",
    submit: "Zapísať vrátenie",
    saved: "Vrátenie je zapísané",
    recordedBy: "Kto zápis urobil",
    errorTitle: "Vrátenie sa nezapísalo",
    notOpen:
      "Pod týmto ID nie je žiadna platba kryptomenou, ktorá čaká na preventívne vrátenie.",
    tooMuch: "Suma je vyššia než platba.",
    referenceUsed: "Toto ID transakcie už patrí k inému vráteniu.",
    notSaved:
      "Vrátenie sa nepodarilo zapísať. Skús to znova s rovnakým ID transakcie.",
  },
  email: {
    paymentSubject: "Vrátili sme ti platbu",
    paymentRefunded: "Poslali sme ti späť {{amount}}.",
    paymentRefundedAndEnded:
      "Poslali sme ti späť {{amount}} a ukončili predplatné, ktoré bolo touto platbou uhradené.",
    subject: "Vrátili sme ti peniaze za platbu kartou",
    refunded:
      "Každú platbu kartou overujeme, aby sme držiteľov kariet chránili pred podvodmi. Pri tejto platbe sa nám nepodarilo potvrdiť, že ju vykonal držiteľ karty. Preto sme ti vrátili celú sumu {{amount}}.",
    refundedAndEnded:
      "Každú platbu kartou overujeme, aby sme držiteľov kariet chránili pred podvodmi. Pri tejto platbe sa nám nepodarilo potvrdiť, že ju vykonal držiteľ karty. Preto sme ti vrátili celú sumu {{amount}} a ukončili predplatné uhradené touto kartou.",
    options:
      "Z ničoho ťa neobviňujeme. Ak je karta tvoja, v účte môžeš požiadať o prehodnotenie a preukázať svoju totožnosť. Kryptomenou môžeš zaplatiť hneď a bezplatný plán môžeš používať ďalej.",
    crypto: "Zaplatiť kryptomenou",
    appeal: "Požiadať o prehodnotenie s dokladom",
  },
};
