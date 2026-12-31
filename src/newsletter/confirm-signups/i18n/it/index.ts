import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Conferma la newsletter della registrazione",
  description:
    "Conferma la newsletter a chi l’ha scelta alla registrazione e ha confermato l’indirizzo, ma non ha mai aperto il link nell’email. Non invia nulla.",
  failed:
    "L’esecuzione si è fermata per un errore. Ripetila: ciò che è fatto resta fatto.",
  otherRun: "Un’altra esecuzione è ancora in corso. Attendi che finisca.",
  complete: "Fatto.",
  dryRun: "Solo anteprima",
  dryRunHelp: "Conta le persone senza cambiare nulla.",
  undoRun: "Annulla un’esecuzione",
  undoRunHelp:
    "Incolla il nome di un’esecuzione per riportare le sue persone a non confermate.",
  limit: "Al massimo",
  limitHelp: "Quante persone conferma questa esecuzione.",
  run: "Esecuzione",
  found: "Persone trovate",
  changed: "Persone modificate",
  heldWave: "Esclusi: registrazioni automatiche",
  heldBanned: "Esclusi: account bloccati",
  heldSuppressed: "Esclusi: disiscritti, reclami o blocchi",
  heldUndeliverable: "Esclusi: indirizzo non raggiungibile",
  heldOtherAddress: "Esclusi: indirizzo diverso da quello dell’account",
};
