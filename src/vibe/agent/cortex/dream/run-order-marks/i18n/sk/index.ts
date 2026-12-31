import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Opraviť označenia správ",
  description:
    "Pamäť preskakuje správy, ktoré napísal automatický beh. Tento nástroj odstráni označenie zo správ, ktoré napísal človek, za obdobie, v ktorom sa pridalo omylom.",
  failed: "Označenia sa nepodarilo skontrolovať.",
  complete: "Označenia skontrolované.",
  dryRun: "Iba spočítať",
  dryRunHelp: "Počíta a nič nemení.",
  from: "Od",
  fromHelp: "Začiatok obdobia, napríklad 2026-01-01T00:00:00Z.",
  to: "Do",
  toHelp:
    "Koniec obdobia. Zadajte chvíľu, od ktorej boli označenia znova správne.",
  marked: "Označené správy",
  typed: "Napísal človek",
  people: "Ľudia",
  byRun: "Napísal automatický beh, označenie zostáva",
  unclear: "Nejasné, označenie zostáva",
  cleared: "Odstránené označenia",
};
