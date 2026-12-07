import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Import účtovných dokladov",
  description:
    "Skontrolujte prijaté faktúry z exportu POHODA XML 2.0 a vytvorte koncepty dodávateľských faktúr.",
  company: "Firma",
  currency: "Účtovná mena zdroja",
  currencyHelp:
    "Zadajte menu tuzemských súm v exporte, napríklad EUR alebo CZK.",
  file: "Súbor XML z POHODY",
  base64: "Súbor XML v kódovaní Base64",
  preview: "Zobraziť náhľad importu",
  review: "Kontrola importu",
  reviewHelp:
    "Do súm vstupujú doklady, ktorých položky súhlasia so súhrnom. Pred vytvorením konceptu skontrolujte každý doklad.",
  sourceUnit: "Registračné číslo zdrojovej firmy",
  pack: "Identifikátor exportnej dávky",
  sourceCount: "Zdrojové doklady",
  reconciledCount: "Odsúhlasené doklady",
  readyCount: "Pripravené na import",
  appliedCount: "Vytvorené koncepty",
  bookNumber: "Číslo dokladu v POHODE",
  date: "Dátum faktúry",
  dueDate: "Dátum splatnosti",
  vendor: "Priradený dodávateľ",
  kind: "Typ dokladu",
  receivedInvoice: "Prijatá faktúra",
  sourceId: "Identifikátor zdrojového dokladu",
  net: "Základ dane",
  tax: "Daň",
  gross: "Celkom",
  apply: "Vytvoriť koncept faktúry",
  applyHelp:
    "Vytvorte koncept tejto faktúry vo vybranej firme. Zaúčtovanie a úhrada prebehnú samostatne.",
  confirm: "Potvrdiť vytvorenie",
  cancel: "Zrušiť",
  applied: "Koncept vytvorený",
  appliedHelp:
    "Koncept je prepojený so zdrojovým dokladom a odsúhlasenými sumami.",
  openBill: "Otvoriť faktúru",
  token: "Token kontroly",
  buyer: "Odberateľ",
  supplierTaxId: "Daňové identifikátory dodávateľa",
  taxDate: "Daňový dátum",
  accountingDate: "Dátum zaúčtovania",
  lineItems: "Položky faktúry",
  issues: {
    fields:
      "Povinné údaje faktúry alebo identifikátory strán chýbajú alebo si odporujú.",
    kind: "Tento typ dokladu nepatrí do importu prijatých faktúr.",
    date: "Skontrolujte dátum faktúry, splatnosti, daňový dátum a dátum zaúčtovania.",
    amount: "Sumy položiek, daň alebo celkové sumy dokladu nesedia.",
    mapping:
      "Faktúra obsahuje pole, väzbu alebo daňové členenie, ktoré tento import nepodporuje.",
    duplicate: "V exporte je ďalší doklad s rovnakým identifikátorom faktúry.",
    vendor:
      "Daňové identifikátory musia zodpovedať práve jednému aktívnemu dodávateľovi tejto firmy.",
    currency: "Koncept vyžaduje podporovanú menu zhodnú s menou firmy.",
    conflict: "S faktúrou je v rozpore existujúci koncept alebo import.",
  },
  errors: {
    format:
      "Vyberte podporovaný export faktúr z POHODY 2.0 vo formáte UTF-8 alebo Windows-1250.",
    company:
      "Registračné číslo v exporte sa musí zhodovať s číslom vybranej firmy.",
    file: "Vyberte súbor XML s veľkosťou najviac 512 KiB.",
    review:
      "Znova vytvorte náhľad a potvrďte koncept podľa aktuálnej kontroly.",
    conflict:
      "Táto faktúra je v rozpore s existujúcou faktúrou alebo zdrojovým záznamom.",
    forbidden: "Vo firme potrebujete účtovné oprávnenia.",
    server: "Import účtovných dokladov sa nepodarilo dokončiť.",
  },
  band: {
    none: "Bez DPH",
    low: "Znížená sadzba",
    high: "Základná sadzba",
    third: "Tretia sadzba",
  },
};
