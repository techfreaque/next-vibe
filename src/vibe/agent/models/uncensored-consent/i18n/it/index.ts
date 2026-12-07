import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    consent: "Consenso",
  },

  get: {
    title: "Consenso per i modelli senza censura",
    titleShort: "Consenso per l’uso senza censura",
    description:
      "Mostra se l’utente o l’ospite ha confermato di avere almeno 18 anni e di accettare risposte senza censura. I modelli senza censura restano bloccati fino alla conferma.",
    response: {
      underage: "Minore di 18 anni",
      consented: "Confermato",
      consentedAt: "Data di conferma",
      version: "Versione del consenso",
    },
    success: {
      title: "Stato del consenso caricato",
      description: "Stato attuale del consenso per i modelli senza censura",
    },
  },

  post: {
    title: "Sblocca i modelli senza censura",
    titleShort: "Sblocca i modelli",
    description:
      "Conferma una sola volta che hai almeno 18 anni e accetti che i modelli senza censura possano produrre contenuti offensivi, falsi, pericolosi, illegali o dannosi. La conferma spetta alla persona, mai all’IA per suo conto.",
    fields: {
      confirm: {
        label: "Ho almeno 18 anni e accetto",
        description:
          "Se hai almeno 18 anni e accetti le condizioni, scegli «true». Se hai meno di 18 anni, scegli «false».",
      },
    },
    success: {
      title: "Modelli senza censura sbloccati",
      description: "Conferma salvata. Non te la chiederemo di nuovo.",
    },
  },

  delete: {
    title: "Revoca il consenso per i modelli senza censura",
    titleShort: "Revoca il consenso",
    description:
      "Revoca il consenso per i modelli senza censura. I modelli restano bloccati fino a quando non confermi di nuovo.",
    success: {
      title: "Consenso revocato",
      description: "I modelli senza censura sono di nuovo bloccati.",
    },
  },

  errors: {
    validation: {
      title: "Conferma mancante",
      description:
        "Per proseguire, conferma di avere almeno 18 anni e accetta le condizioni.",
    },
    unauthorized: {
      title: "Operazione non consentita",
      description: "Non puoi modificare questo consenso.",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Questa azione non è disponibile qui.",
    },
    notFound: {
      title: "Account o sessione non trovati",
      description: "Nessun account o sessione ospite trovati.",
    },
    server: {
      title: "Errore del server",
      description: "Impossibile salvare la scelta. Riprova.",
    },
    network: {
      title: "Errore di rete",
      description: "Server irraggiungibile. Controlla la connessione.",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Qualcosa è andato storto. Riprova.",
    },
    conflict: {
      title: "Conflitto",
      description:
        "Hai modificato il consenso in un’altra scheda. Ricarica la pagina.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Prima conferma o annulla.",
    },
    noIdentity:
      "Nessun account o sessione ospite. Ricarica la pagina e riprova.",
    saveFailed: "Impossibile salvare la scelta. Riprova.",
  },

  gate: {
    required:
      "{{model}} è senza censura. Conferma una sola volta che hai almeno 18 anni e accetti che i modelli senza censura possano produrre contenuti offensivi, falsi, pericolosi, illegali o dannosi. La conferma spetta alla persona, in chat o tramite il comando: vibe uncensored-consent-agree --confirm=true",
    apiRequired:
      "{{model}} è senza censura. L’account deve ancora confermare che l’utente ha almeno 18 anni e accetta risposte senza censura. Seleziona la casella dei modelli senza censura nella pagina delle chiavi API e riprova.",
  },

  dialog: {
    eyebrow: "Modelli senza censura",
    title: "Solo per adulti. Senza censura.",
    stance:
      "Decidi tu cosa leggere, non un'azienda. Per questo te lo chiediamo una volta sola invece di censurare ogni risposta.",
    modelLine: "Questa chat usa {{model}}.",
    pointAge: "Ho almeno 18 anni.",
    pointContent:
      "I modelli senza censura possono produrre contenuti offensivi, falsi, pericolosi, illegali o dannosi.",
    pointNoFilter: "Niente lo censura: né il modello né noi.",
    pointResponsible: "Mi assumo la responsabilità di come uso le risposte.",
    agree: "Ho almeno 18 anni e accetto",
    agreeing: "Salvataggio…",
    underage: "Ho meno di 18 anni",
    pickAnother: "Scegli un altro modello",
    close: "Chiudi",
    footnote:
      "Ti chiediamo la conferma una volta sola. Puoi revocarla dalle impostazioni quando vuoi.",
    saveFailed: "Impossibile salvare. Riprova.",
  },

  widget: {
    title: "Modelli senza censura",
    statusOn: "Sbloccati",
    statusOff: "Bloccati",
    since: "Confermato il {{date}}",
    onBody:
      "Hai confermato di avere almeno 18 anni e di accettare risposte senza censura. I modelli senza censura rispondono senza rifiuti.",
    offBody:
      "Per sbloccare i modelli senza censura, conferma di avere almeno 18 anni e accetta le risposte senza censura.",
    underageBody:
      "I modelli senza censura restano bloccati perché hai indicato di avere meno di 18 anni.",
    outdatedBody:
      "Il testo del consenso è cambiato. Conferma di nuovo per continuare a usare i modelli senza censura.",
    withdraw: "Revoca il consenso",
    withdrawing: "Revoca in corso…",
    unlock: "Sblocca i modelli senza censura",
    guestNote:
      "Salviamo la scelta in questo browser. Se ti registri, la associamo al tuo account.",
    loading: "Caricamento del consenso…",
    back: "Indietro",
    menuLabel: "Modelli senza censura",
    menuOn: "Attivi",
    menuOff: "Disattivati",
  },
};
