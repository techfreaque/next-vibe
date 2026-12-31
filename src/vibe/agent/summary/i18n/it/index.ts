import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  modelsNote:
    "{{total}} con tutti i fornitori. Le voci di un motore contano una volta.",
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
  conversations: "Nuove chat",
  reported: "Competenze segnalate",
  clear: "Nessuna competenza segnalata.",
  unavailable: "Stato della moderazione non disponibile.",
  failed: "Impossibile caricare l’attività IA.",
  moderation: "Moderazione",
  reportedTotal: "Competenze segnalate: {{count}}",
  reviewSkills: "Esamina le competenze segnalate",
  reviewChats: "Apri la moderazione delle chat",
  conversationActivity: "Attività nelle chat",
  needsYou: "Da fare, ultime 24 ore",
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
    "Un fornitore rifiuta il tuo account. Risposte non riuscite: {{count}}",
  failedAccountOf:
    "{{provider}} rifiuta il tuo account. Risposte non riuscite: {{count}}",
  failedProviderUnknown:
    "Non è stato salvato quale fornitore fosse. Controlla il saldo di ciascuno.",
  failedAgentAccount:
    "Un account di programmazione non può usare un modello. Risposte non riuscite: {{count}}",
  failedNotSaved: "Risposte non salvate: {{count}}",
  openErrors: "Apri le segnalazioni di errore",
  failedError: "Risposte terminate con un errore: {{count}}",
  failedRefused: "Richieste rifiutate dalle regole di un fornitore: {{count}}",
  failedMostly: "Soprattutto {{models}}.",
  failedLast: "Ultima volta: {{when}}.",
  moreToDo: "Altri punti: {{count}}",
  openFailed: "Mostra le risposte",
  openModels: "Apri i modelli",
  failures: {
    days: "I giorni vanno da mezzanotte a mezzanotte UTC, gli orari sono nel tuo fuso orario.",
    title: "Risposte non riuscite",
    description:
      "Quali risposte non sono riuscite, quando, con quale modello e perché.",
    all: "Tutte",
    kind: "Che cosa è successo",
    kindHint: "Mostra solo le risposte non riuscite in questo modo.",
    at: "Ora",
    model: "Modello",
    provider: "Fornitore",
    reason: "Motivo",
    total: "Non riuscite",
    last: "Ultima volta",
    byModel: "Per modello",
    answers: "Le risposte",
    reasonsList: "Cosa non è riuscito e perché",
    next: "Prossimo passo",
    shown: "Messaggio mostrato: “{{text}}”",
    advice: {
      agentAccount:
        "Accedi con un account il cui abbonamento include questo modello.",
      errorLog: "Guarda le segnalazioni di errore di questa installazione.",
      passed: "Passa da solo.",
      account: "Controlla saldo e limiti presso il fornitore.",
      otherModel: "Offri un altro modello.",
      wait: "Passa da solo. Se resta, offri un altro modello.",
    },
    notRecorded: "Non salvato",
    none: "In questo periodo tutte le risposte sono riuscite.",
    said: "Il fornitore ha scritto: “{{text}}”",
    kinds: {
      account: "Account rifiutato",
      error: "Errore",
      refused: "Richiesta rifiutata",
    },
    reasons: {
      agentStopped:
        "L’agente di programmazione è stato fermato a metà risposta.",
      planLimit:
        "L'abbonamento dell'agente di programmazione ha raggiunto il limite.",
      notInPlan:
        "L'account dell'agente di programmazione non può usare questo modello.",
      account:
        "Il fornitore ha rifiutato il tuo account, di solito per il saldo o per un limite.",
      paused:
        "Il fornitore ha sospeso questo gruppo di modelli per il tuo account.",
      modelDown: "Il fornitore non è riuscito a eseguire questo modello.",
      busy: "Il fornitore era sovraccarico.",
      connection: "La connessione al fornitore si è interrotta.",
      empty: "Il modello si è fermato senza scrivere nulla.",
      outputLimit:
        "Il modello ha esaurito la lunghezza prima di scrivere una risposta.",
      invalid: "Il fornitore ha respinto la richiesta come non valida.",
      refused:
        "Il fornitore ha rifiutato la richiesta secondo le proprie regole.",
      notSaved: "Non è stato possibile salvare la risposta nel database.",
      timeout: "Il fornitore ha impiegato troppo tempo a rispondere.",
      restart: "Il server si è fermato o riavviato durante la risposta.",
      unknown: "Il fornitore non ha indicato un motivo.",
    },
  },
};
