import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Presunúť vložené prílohy z chatu",
  description:
    "Presuňte súbory vložené do starších správ do úložiska chatu po menších dávkach.",
  failed: "Dávku príloh sa nepodarilo skontrolovať.",
  complete: "Spracovanie dávky príloh sa skončilo.",
  dryRun: "Skúšobný režim",
  dryRunHelp: "Prečíta a skontroluje každý súbor, no nič neuloží ani nezmení.",
  afterId: "Začať za týmto ID správy",
  afterIdHelp:
    "Skopírujte bod pokračovania z predošlej dávky. Pri prvej dávke nechajte pole prázdne.",
  scanLimit: "Počet správ na kontrolu v dávke",
  scanned: "Skontrolované správy",
  matched: "Správy s vloženými súbormi",
  encodedBytes: "Zakódované bajty",
  moved: "Správy s presunutými súbormi",
  files: "Súbory, ktoré možno presunúť",
  fileBytes: "Veľkosť týchto súborov v bajtoch",
  undecodable: "Ponechané: nečitateľné",
  wrongType: "Ponechané: obsah nezodpovedá typu",
  changedMeanwhile: "Medzičasom zmenené alebo zmazané správy",
  failedMessages: "Správy s chybou",
  walBytes: "Zapísaný denník databázy v bajtoch",
  stopped: "Predčasne zastavené, dôvod",
  nextCursor: "Bod pokračovania",
};
