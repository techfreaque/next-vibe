import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Presunúť vložené prílohy z chatu",
  description: "Presuňte súbory vložené do starších správ do úložiska chatu po menších dávkach.",
  failed: "Dávku príloh sa nepodarilo skontrolovať.",
  complete: "Spracovanie dávky príloh sa skončilo.",
  dryRun: "Skúšobný režim",
  dryRunHelp: "Spočítajte dotknuté správy a zakódované bajty bez čítania či presúvania súborov.",
  afterId: "Začať za týmto ID správy",
  afterIdHelp: "Skopírujte bod pokračovania z predošlej dávky. Pri prvej dávke nechajte pole prázdne.",
  scanLimit: "Počet správ na kontrolu v dávke",
  scanned: "Skontrolované správy",
  matched: "Správy s vloženými súbormi",
  encodedBytes: "Zakódované bajty",
  moved: "Správy s presunutými súbormi",
  skipped: "Preskočené správy",
  nextCursor: "Bod pokračovania",
};
