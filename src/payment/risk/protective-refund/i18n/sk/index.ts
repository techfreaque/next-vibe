import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Ochranné vrátenie platby",
  description:
    "Vráťte všetky platby účtu alebo vybrané platby. Ukončite dotknuté predplatné a odoberte zvyšné kredity z týchto nákupov.",
  account: "ID účtu",
  payments: "ID platieb",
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
  email: {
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
