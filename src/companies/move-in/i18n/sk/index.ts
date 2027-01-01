import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Sťahovanie: preneste údaje",
  titleShort: "Sťahovanie",
  description:
    "Preneste zákazníkov, dodávateľov a produkty z lexoffice, sevdesk alebo zoznamu v Exceli. Každý riadok uvidíte skôr, než sa niečo uloží.",
  company: "Firma",
  kind: "Čo je v súbore?",
  file: "Vybrať súbor",
  fileHint: "CSV alebo Excel do 2 MB. V prvom riadku sú názvy stĺpcov.",
  check: "Skontrolovať súbor",
  apply: "Uložiť teraz",
  saved: "Uložené: {{count}}",
  found: "Riadky pripravené na uloženie: {{count}}",
  summary: "Už existujú: {{exists}}. S chybami: {{errors}}.",
  ignored: "Neprevzaté: {{columns}}",
  history: "Skoršie importy",
  historyDescription: "Každý import a spôsob, ako ho vrátiť.",
  noHistory: "Zatiaľ nič naimportované.",
  undo: "Vrátiť",
  undoDescription:
    "Vymaže, čo tento import vytvoril. Záznamy použité na doklade sa archivujú.",
  undone: "Vrátené",
  undoResult:
    "Vymazané: {{removed}}. Archivované, lebo sa používajú: {{kept}}.",
  removed: "Vymazané",
  kept: "Archivované",
  kinds: {
    customers: "Zákazníci",
    suppliers: "Dodávatelia",
    products: "Produkty",
  },
  statuses: {
    ready: "pripravené",
    created: "uložené",
    exists: "už existuje",
    error: "chyba",
  },
  rows: {
    noName: "V tomto riadku chýba názov.",
    country: "Neznáma krajina „{{value}}“. Použite kód, napríklad DE.",
    price: "„{{value}}“ nie je cena.",
    taxRate: "„{{value}}“ nie je sadzba dane.",
    tooLong: "Názov má viac ako 255 znakov.",
  },
  errors: {
    file: "Súbor sa nedá prečítať. Vyberte CSV alebo Excel do 2 MB s názvami stĺpcov v prvom riadku, napríklad Firma alebo Name.",
    rows: "Súbor musí mať 1 až {{max}} riadkov.",
    forbidden: "Pre túto firmu nemôžete importovať.",
    notFound: "Tento import už neexistuje.",
    conflict: "Tento import už bol vrátený.",
    server: "Import zlyhal. Nič ďalšie sa neuložilo.",
  },
};
