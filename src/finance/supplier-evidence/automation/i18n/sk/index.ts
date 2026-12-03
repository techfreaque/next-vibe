import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Automatické účtovanie nákladov na dodávateľov",
  description:
    "Skontrolujte doklady a zaúčtujte prijaté faktúry s overeným daňovým režimom.",
  company: "Firma",
  preview: "Len náhľad",
  from: "Dátum od (RRRR-MM-DD)",
  through: "Dátum do (RRRR-MM-DD)",
  scanMailbox: "Skontrolovať schránku faktúr",
  mailLimit: "Limit správ",
  reviewedBills: "Overené faktúry na schválenie",
  result: "Výsledok spracovania",
  providerBindings: "Priradení dodávatelia",
  monitoringReadings: "Vylúčené údaje z monitorovania",
  providerDocuments: "Evidované doklady dodávateľov",
  prepaidFunding: "Evidované dobitia kreditu",
  processorFeeSources: "Overené poplatky za platby",
  processorFeesWithoutBill: "Poplatky za platby bez dokladu",
  processorFeesWithAmbiguousOwner:
    "Poplatky za platby bez jednoznačného priradenia k firme",
  mailbox: "Schránka",
  scanned: "Skontrolované správy",
  newDrafts: "Nové koncepty",
  existing: "Existujúce koncepty",
  review: "Doklady na kontrolu",
  skipped: "Preskočené správy",
  limitReached: "Dosiahnutý limit správ",
  eligible: "Schválenia pripravené na zaúčtovanie",
  posted: "Zaúčtované faktúry",
  replayed: "Už zaúčtované",
  blocked: "Zablokované",
  disabled: "Vypnuté",
  errors: {
    fields:
      "Vyberte firmu a platné dátumy. Pri účtovaní minulého obdobia uveďte overené faktúry a vypnite kontrolu schránky.",
    forbidden: "Túto úlohu môže spustiť iba vlastník firmy.",
    read: "Spracovanie nákladov na dodávateľov sa nepodarilo dokončiť.",
    conflict: "Účtovný doklad je v rozpore s existujúcim dokumentom.",
  },
};
