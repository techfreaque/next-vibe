import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    errors: {
      validation: {
        title: "Errore di convalida",
        description: "Parametri della richiesta non validi",
      },
      network: {
        title: "Errore di rete",
        description: "Impossibile connettersi al server",
      },
      unauthorized: {
        title: "Autenticazione richiesta",
        description:
          "Devi essere connesso per accedere alle competenze personalizzate",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Non hai il permesso di accedere a questa risorsa",
      },
      notFound: {
        title: "Non trovato",
        description: "La risorsa richiesta non è stata trovata",
      },
      server: {
        title: "Errore del server",
        description:
          "Si è verificato un errore durante il recupero delle competenze",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
      conflict: {
        title: "Conflitto",
        description: "Un conflitto si è verificato con lo stato attuale",
      },
    },
  },
  title: "Panoramica IA",
  description: "Scopri cosa c’è da fare, chi usa l’IA e quanto costa.",
  models: "Modelli utilizzabili",
  providers: "Fornitori collegati",
  skills: "Competenze della community pubblicate",
  conversations: "Nuove conversazioni",
  reported: "Competenze segnalate",
  clear: "Nessuna competenza segnalata.",
  unavailable: "Stato della moderazione non disponibile.",
  failed: "Impossibile caricare l’attività IA.",
  moderation: "Moderazione",
  reportedTotal: "Competenze segnalate: {{count}}",
  reviewSkills: "Esamina le competenze segnalate",
  reviewChats: "Apri la moderazione delle chat",
  conversationActivity: "Attività delle conversazioni",
  needsYou: "Da fare",
  nothingToDo: "Tutto funziona. Non c’è niente da fare.",
  noProvider: "Nessun fornitore di IA collegato",
  noProviderHint: "Collegane uno, così tutti possono iniziare.",
  openProviders: "Apri i fornitori",
  providerHint: {
    key: "Inserisci una nuova chiave.",
    balance: "Ricarica il saldo.",
    account: "Controlla lì il saldo e i limiti del tuo account.",
  },
  failedAnswers: "Risposte non riuscite",
  failedAccount:
    "Risposte interrotte perché un fornitore rifiuta il tuo account: {{count}}",
  failedError: "Risposte terminate con un errore: {{count}}",
  failedErrorHint:
    "Il motivo è nel registro errori. Se continua, offri un altro modello.",
  otherModels: "Altri modelli",
  openErrorLog: "Apri il registro errori",
  failedRefused: "Richieste rifiutate dalle regole di un fornitore: {{count}}",
  failedRefusedHint: "Offri un altro modello per queste richieste.",
  openModels: "Apri i modelli",
};
