import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "účtovníctvo",
  title: "Daňová kontrola",
  titleShort: "Daňová kontrola",
  description:
    "Všetko, čo daňový úrad žiada pri kontrole účtovného roka: údaje pre jeho program, návrh dokumentácie postupov a čo treba vyjasniť vopred.",
  company: "Firma",
  year: "Začiatok účtovného roka",
  from: "Od",
  to: "Do",
  checksTitle: "Vyjasni pred kontrolou",
  checksHint:
    "Tieto body prídu na rad pri každej kontrole. 0 znamená: skontrolované a v poriadku.",
  notesTitle: "Dobré vedieť",
  none: "Nič sa nenašlo",
  show: "Zobraziť",
  back: "Späť",
  invoiceGaps: "Chýbajúce čísla faktúr",
  invoiceGapsHint: "Zisti, čo sa s každým číslom stalo, a zapíš to.",
  invoiceRepeats: "Opakované čísla faktúr",
  invoiceRepeatsHint:
    "Každé číslo môže existovať len raz. Stornuj jednu z dvoch faktúr.",
  entryGaps: "Chýbajúce čísla zápisov",
  entryGapsHint: "Zapíš, prečo k číslu neexistuje zápis.",
  unbalanced: "Zápisy, ktoré nesedia",
  unbalancedHint: "Má dať a Dal sa líšia. Stornuj zápis a zaúčtuj ho znova.",
  billsWithoutOriginal: "Zaúčtované prijaté faktúry bez súboru",
  billsWithoutOriginalHint: "Nahraj prijatú faktúru k dokladu.",
  drafts: "Zatiaľ nezaúčtované zápisy",
  draftsHint: "Zaúčtuj ich alebo vymaž. V údajoch na kontrolu nie sú.",
  openPeriods: "Mesiace, ktoré sú ešte otvorené",
  openPeriodsHint: "Uzavri ich, aby do nich nikto omylom neúčtoval.",
  lateEntries: "Neskoro zaúčtované",
  lateEntriesHint:
    "Zaúčtované až po konci nasledujúceho mesiaca. Kontrolór sa môže spýtať prečo.",
  corrections: "Stornované zápisy",
  correctionsHint: "Oba zápisy ostávajú v knihách a odkazujú na seba.",
  reopened: "Znova otvorené mesiace",
  reopenedHint: "V údajoch je, kto to urobil, kedy a prečo.",
  tillSales: "Zápisy z pokladnice",
  tillSalesHint:
    "Táto pokladnica nemá certifikované bezpečnostné zariadenie (TSE) ani export DSFinV-K. Kontrolór potrebuje aj údaje z tvojej certifikovanej pokladnice.",
  dataTitle: "Údaje na kontrolu",
  dataHint:
    "ZIP s účtami, zápismi, faktúrami, nákupmi, obdobiami a pokladničnou knihou účtovného roka. Súbor index.xml opisuje každý súbor pre program úradu. Odovzdáš ho sám.",
  dataButton: "Stiahnuť údaje",
  documentationTitle: "Dokumentácia postupov",
  documentationHint:
    "Návrh v nemčine s nastaveniami tvojej firmy. Žlté miesta doplníš ty. Daj ho prečítať daňovému poradcovi.",
  documentationButton: "Stiahnuť návrh",
  preparing: "Pripravuje sa …",
  ready: "Súbor je v stiahnutých.",
  download: "Stiahnuť znova",
  filename: "Súbor",
  part: "Čo vytvoriť",
  exportTitle: "Vytvoriť súbory na daňovú kontrolu",
  exportDescription:
    "Vytvorí údaje účtovného roka pre nemeckú daňovú kontrolu alebo návrh dokumentácie postupov.",
  unsupported:
    "Daňové úrady v tejto krajine nemecký formát nepoužívajú. Odovzdaj namiesto toho denník ako súbor.",
  openJournalExport: "Otvoriť export denníka",
  tooMany:
    "Tento rok má priveľa zápisov na jeden súbor. Napíš podpore, vyexportujeme ho po častiach.",
  errorInvalid: "Skontroluj zadané údaje.",
  errorForbidden: "V tejto firme potrebuješ rolu účtovníka.",
  errorNotFound: "Táto firma neexistuje.",
  errorServer: "Nepodarilo sa. Skús to znova.",
  errorUnsaved: "Máš neuložené zmeny.",
};
