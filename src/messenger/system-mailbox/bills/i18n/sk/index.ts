import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  search: "Hľadať podľa dodávateľa, e-mailu, čísla alebo sumy",
  page: "Strana",
  noMatches: "Vyhľadávaniu nezodpovedajú žiadne doklady.",
  taxPending:
    "Daň účtovaná dodávateľom zatiaľ nie je známa. Pred prijatím alebo zaúčtovaním faktúry potvrďte sumu podľa dokladu.",
  confirmTax: "Potvrdiť daň dodávateľa",
  confirmTaxHint:
    "Nulu zadajte, iba ak doklad dodávateľa potvrdzuje nulovú daň.",
  title: "Dodávateľské faktúry z e-mailu",
  description:
    "Skontrolujte faktúry a doklady a otvorte priradené dodávateľské faktúry.",
  tag: "Faktúry z e-mailu",
  company: "Firma",
  selectCompany: "Vyberte firmu",
  empty: "Nie sú k dispozícii žiadne doklady na kontrolu.",
  vendor: "Dodávateľ",
  reference: "Číslo dokladu",
  date: "Dátum dokladu",
  currency: "Mena",
  gross: "Suma s DPH",
  tax: "Suma dane",
  ready: "Pripravené na evidenciu",
  review: "Vyžaduje kontrolu",
  posted: "Faktúra je priradená",
  missingFields: "Chýbajú povinné údaje",
  conflictingDocuments: "Údaje sa nezhodujú s iným dokladom alebo faktúrou.",
  unsupportedContent: "Príloha nie je podporovaná alebo je neúplná",
  aiReviewRequested: "Vyžaduje sa asistovaná kontrola",
  evidence: "Zobraziť doklad",
  file: "Súbor",
  approve: "Uložiť návrh faktúry",
  approveTitle: "Skontrolovať doklad",
  manual: "Zadajte číslo, dátum, menu a sumy dokladu podľa prílohy.",
  openBill: "Otvoriť faktúru",
  createBill: "Zaevidovať faktúru",
  back: "Späť",
  syncTitle: "Načítať faktúry z pošty",
  syncDescription:
    "Prehľadajte nastavený priečinok a vytvorte návrhy faktúr z dôveryhodných a úplných dokladov.",
  previewScan: "Skontrolovať schránku bez uloženia",
  applyScan: "Skontrolovať schránku a uložiť návrhy",
  newDraftCount: "Nové doklady vhodné na návrh",
  existingCount: "Už priradené alebo zaevidované",
  dryRun: "Iba náhľad",
  limit: "Najvyšší počet správ",
  scanned: "Skontrolované",
  readyCount: "Doklady vhodné na návrh",
  linkedCount: "Priradené faktúry",
  reviewCount: "Na kontrolu",
  persisted: "Uložené",
  skipped: "Preskočené",
  flagged: "Označené",
  attachmentDescription:
    "Stiahnite pôvodnú dodávateľskú faktúru alebo doklad z prílohy skontrolovaného e-mailu.",
  attachmentTitle: "Stiahnuť doklad",
  download: "Stiahnuť",
  errors: {
    disabled: "Príjem faktúr z pošty je pre túto reláciu vypnutý.",
    configuration: "Skontrolujte poštovú schránku a priradenie dodávateľov.",
    read: "Požiadavku na poštovú schránku sa nepodarilo dokončiť.",
    forbidden: "Nemáte prístup k dokladom tejto firmy.",
    fields: "Zadajte chýbajúce údaje dokladu.",
    conflict: "Doklad sa zmenil alebo nezodpovedá dodávateľskej faktúre.",
    conflictReasons: {
      billDeleted: "Faktúra vytvorená z tohto dokladu bola zmazaná.",
      taxMismatch: "Potvrdená daň sa líši od dane na zaúčtovanej faktúre.",
      noBillYet:
        "Tento doklad ešte nemá faktúru. Najprv ho schváľte, potom potvrďte daň.",
      needsReview:
        "Tento doklad treba skontrolovať, kým sa z neho stane faktúra.",
    },
  },
  success: {
    title: "Požiadavka na poštovú schránku je dokončená",
    description: "Výsledok je pripravený na kontrolu.",
  },
  billDescription: "Dodávateľská faktúra prijatá e-mailom",
  fileIndex: "Číslo súboru",
  reasonsTitle: "Prečo sa pošta nenačítala",
  noticesTitle: "Treba skontrolovať",
  blocked: "Načítanie faktúr z pošty je zablokované. {{reasons}}",
  reasons: {
    notProduction: "Schránka sa číta len na produkčnom serveri.",
    intakeDisabled:
      "Načítanie faktúr z pošty je na tomto serveri vypnuté (THEA_MAIL_BILLS_ENABLED).",
    mailboxMissing:
      "Chýbajú prihlasovacie údaje do schránky (THEA_MAIL_ADDRESS, THEA_MAIL_HOST, THEA_MAIL_PASSWORD).",
    actorMissing:
      "Nie je určený používateľ, ktorý poštu načítava (THEA_MAIL_BILLS_ACTOR).",
    actorMismatch: "Načítanie beží pod určeným používateľom, a to nie ste vy.",
    noBindings:
      "Žiadny dodávateľ zatiaľ nemá odosielateľa pošty. Pridajte ho na stránke dodávateľa.",
    noCostBindings:
      "Žiadny poskytovateľ služieb nemá odosielateľa s typom nákladového dokladu.",
    noAutoDraft:
      "Plánované behy čítajú len odosielateľov s automatickými konceptmi faktúr. Žiadny tak nastavený nie je.",
    invalidBindings:
      "Niektorí odosielatelia boli preskočení: neaktívny dodávateľ, nevhodný účet alebo neúplné nastavenie automatických konceptov.",
    loginFailed: "Prihlásenie do schránky zlyhalo.",
    folderMissing:
      "Priečinok s faktúrami v schránke neexistuje (THEA_MAIL_BILLS_FOLDER).",
    searchFailed: "Vyhľadávanie v schránke zlyhalo.",
    readFailed: "Čítanie schránky zastavila chyba.",
    previewOnly:
      "Plánované behy ukazujú len náhľad, kým nie je zapnuté ukladanie bez dozoru (THEA_MAIL_BILLS_UNATTENDED_APPLY).",
  },
};
