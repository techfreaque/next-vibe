import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Vyčistiť uložené záznamy",
  description:
    "Odstráni napísaný text, tokeny a prihlasovacie údaje z chybových riadkov a odkazov leadov uložených skôr, než ich filter poznal. Ukazuje iba počty.",
  failed: "Uložené riadky sa nepodarilo vyčistiť.",
  complete: "Dávka je hotová.",
  part: "Čo vyčistiť",
  errorRows: "Chybové riadky",
  leadLinks: "Odkazy leadov",
  dryRun: "Skúšobný režim",
  dryRunHelp: "Spočíta, čo by sa zmenilo, no nič nezmení.",
  cursor: "Pokračovať od",
  cursorHelp:
    "Vložte bod pokračovania z poslednej dávky. Pri prvej nechajte pole prázdne.",
  scanLimit: "Riadky v dávke",
  checked: "Skontrolované riadky",
  typedValues: "Riadky s textom, ktorý cituje chyba",
  links: "Riadky so súkromným odkazom alebo prihlasovacími údajmi",
  changed: "Vyčistené riadky",
  changedMeanwhile: "Medzičasom zmenené alebo zmazané riadky",
  failedRows: "Riadky s chybou",
  stopped: "Predčasne zastavené, dôvod",
  nextCursor: "Bod pokračovania",
};
