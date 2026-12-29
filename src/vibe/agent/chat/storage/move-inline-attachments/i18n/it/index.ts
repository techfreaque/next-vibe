import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Sposta gli allegati incorporati nella chat",
  description:
    "Sposta in piccoli lotti i file incorporati nei vecchi messaggi nell’archivio della chat.",
  failed: "Non è stato possibile esaminare il lotto di allegati.",
  complete: "Elaborazione del lotto completata.",
  dryRun: "Simulazione",
  dryRunHelp: "Legge e controlla ogni file, senza salvare né cambiare nulla.",
  afterId: "Inizia dopo questo ID messaggio",
  afterIdHelp:
    "Incolla il punto di ripresa del lotto precedente. Lascia vuoto il campo per il primo lotto.",
  scanLimit: "Messaggi da esaminare per lotto",
  scanned: "Messaggi esaminati",
  matched: "Messaggi con file incorporati",
  encodedBytes: "Byte codificati",
  moved: "Messaggi con file spostati",
  files: "File che si possono spostare",
  fileBytes: "Dimensione di questi file in byte",
  undecodable: "Non toccati: illeggibili",
  wrongType: "Non toccati: il contenuto non corrisponde al tipo",
  changedMeanwhile: "Messaggi modificati o eliminati nel frattempo",
  failedMessages: "Messaggi non riusciti",
  walBytes: "Log del database scritto, in byte",
  stopped: "Fermato in anticipo per",
  nextCursor: "Punto di ripresa",
};
