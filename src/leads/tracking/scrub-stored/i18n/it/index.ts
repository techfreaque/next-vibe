import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Pulisci i log salvati",
  description:
    "Toglie testi digitati, token e credenziali dalle righe di errore e dai link dei lead salvati prima che il filtro li riconoscesse. Mostra solo i conteggi.",
  failed: "Non è stato possibile pulire le righe salvate.",
  complete: "Lotto completato.",
  part: "Cosa pulire",
  errorRows: "Righe di errore",
  leadLinks: "Link dei lead",
  dryRun: "Simulazione",
  dryRunHelp: "Conta cosa cambierebbe, senza cambiare nulla.",
  cursor: "Riprendi da",
  cursorHelp:
    "Incolla il punto di ripresa dell’ultimo lotto. Lascia vuoto per il primo.",
  scanLimit: "Righe per lotto",
  checked: "Righe controllate",
  typedValues: "Righe con testo riportato da un errore",
  links: "Righe con un link privato o credenziali",
  changed: "Righe pulite",
  changedMeanwhile: "Righe modificate o eliminate nel frattempo",
  failedRows: "Righe non riuscite",
  stopped: "Fermato in anticipo per",
  nextCursor: "Punto di ripresa",
};
