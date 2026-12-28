import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Esportazione CSV del giornale",
  description:
    "Esporta le righe contabilizzate e i relativi storni per un’azienda e una valuta.",
  search: "Numero di registrazione, descrizione o riferimento",
  company: "Azienda",
  currency: "Valuta",
  currencyHint: "Inserisci un codice valuta di tre lettere, per esempio EUR.",
  otherCurrency: "Altra valuta",
  debitCount: "Righe in dare",
  creditCount: "Righe in avere",
  invalidLine: "Una riga salvata ha un’indicazione dare o avere non valida.",
  from: "Dal",
  to: "Al",
  prepare: "Prepara CSV",
  preparing: "Preparazione del CSV…",
  download: "Scarica CSV",
  copy: "Copia CSV",
  copied: "CSV copiato",
  copyFailed: "Impossibile copiare il CSV. Riprova.",
  filename: "Nome file",
  rowCount: "Righe del giornale",
  invalidDates:
    "Seleziona un intervallo valido. La data finale non può precedere quella iniziale.",
  tooLarge:
    "L’esportazione supera 10.000 righe o 5 MiB. Seleziona un intervallo più breve.",
  ready: "CSV pronto",
  back: "Indietro",
  selectCompany:
    "Seleziona un’azienda per preparare l’esportazione CSV del libro giornale.",
  readyToPrepare: "Pronto per preparare il CSV del giornale",
  readyToPrepareHint:
    "Scegli valuta e intervallo di date qui sopra, poi prepara il file per scaricare o copiare le righe registrate.",
  emptyTitle: "Nessuna riga registrata in questo periodo",
  emptyMessage:
    "Nessuna scrittura definitiva corrisponde ad azienda, valuta e date scelte. Apri il libro giornale per controllare le bozze o seleziona altre date.",
  openJournal: "Apri libro giornale",
  headerEntry: "Numero registrazione",
  headerDate: "Data contabile",
  headerPosted: "Registrato alle (UTC)",
  headerSource: "Origine",
  headerAccountCode: "Codice conto",
  headerAccountName: "Nome conto",
  headerDescription: "Descrizione registrazione",
  headerLineDescription: "Descrizione riga",
  headerCurrency: "Valuta",
  headerDebit: "Dare",
  headerCredit: "Avere",
  errors: {
    unauthorized: {
      title: "Autenticazione richiesta",
      description: "Login richiesto",
    },
    validation: {
      title: "Errore di convalida",
      description: "Controlla tutti i campi",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Autorizzazioni insufficienti",
    },
    server: {
      title: "Errore del server",
      description: "Operazione non riuscita. Riprova.",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Si è verificato un errore imprevisto",
    },
    conflict: { title: "Conflitto", description: "Conflitto di dati" },
    network: {
      title: "Errore di rete",
      description: "Impossibile raggiungere il server",
    },
    notFound: { title: "Non trovato", description: "Risorsa non trovata" },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Hai modifiche non salvate",
    },
  },
  tags: { journal: "journal", export: "export" },
};
