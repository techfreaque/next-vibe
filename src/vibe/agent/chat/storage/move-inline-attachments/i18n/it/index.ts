import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Sposta gli allegati incorporati nella chat",
  description: "Sposta in piccoli lotti i file incorporati nei vecchi messaggi nell’archivio della chat.",
  failed: "Non è stato possibile esaminare il lotto di allegati.",
  complete: "Elaborazione del lotto completata.",
  dryRun: "Simulazione",
  dryRunHelp: "Conta i messaggi interessati e i byte codificati senza leggere o spostare i file.",
  afterId: "Inizia dopo questo ID messaggio",
  afterIdHelp: "Incolla il punto di ripresa del lotto precedente. Lascia vuoto il campo per il primo lotto.",
  scanLimit: "Messaggi da esaminare per lotto",
  scanned: "Messaggi esaminati",
  matched: "Messaggi con file incorporati",
  encodedBytes: "Byte codificati",
  moved: "Messaggi con file spostati",
  skipped: "Messaggi saltati",
  nextCursor: "Punto di ripresa",
};
