import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Inviti",
  tags: {
    referral: "inviti",
    admin: "admin",
  },
  post: {
    title: "Assegna a un codice le iscrizioni di una pagina",
    titleShort: "Assegna iscrizioni",
    description:
      "Assegna al codice di un partner tutte le persone arrivate dalla sua pagina, con la commissione su quanto hanno già pagato. Chi è già stato invitato da qualcuno resta dov'è. Di default è una simulazione.",
    fields: {
      code: {
        label: "Codice di invito",
        description: "Il codice del partner, creato nel suo account.",
        placeholder: "PARTNER",
      },
      hosts: {
        label: "Indirizzi delle pagine",
        description: "Nomi host delle pagine del partner, separati da virgole",
        placeholder: "my-ai-list.example.com",
      },
      from: {
        label: "Prima visita dal",
        description:
          "Solo chi è arrivato per la prima volta quel giorno o dopo",
      },
      to: {
        label: "Prima visita fino al",
        description:
          "Solo chi è arrivato per la prima volta quel giorno o prima",
      },
      undoMovedAt: {
        label: "Annulla un'assegnazione",
        description:
          "L'orario mostrato dopo l'assegnazione. Lascia vuoti gli indirizzi.",
        placeholder: "2026-12-31T12:00:00.000Z",
      },
      dryRun: {
        label: "Simulazione",
        description: "Mostra i totali senza modificare nulla",
      },
    },
    response: {
      dryRunApplied: "Simulazione",
      undone: "Annullata",
      transferCode: "Codice di invito",
      ownerEmail: "Titolare del codice",
      accounts: "Account da queste pagine",
      alreadyReferred: "Già invitati da altri",
      ownAccounts: "Account del partner",
      moved: "Account per il codice",
      takenBack: "Account ritirati",
      payers: "Clienti paganti",
      payments: "Pagamenti con commissione",
      paymentsLeftOut: "Pagamenti esclusi",
      revenueUsdCents: "Pagato",
      commissionUsdCents: "Commissione",
      keptConfirmed: "Restano, commissione già confermata",
      movedAt: "Orario dell'assegnazione",
    },
    widget: {
      hint: "Controlla che le pagine siano del titolare del codice. Fai prima una simulazione, poi disattivala per assegnare gli account.",
      submit: "Assegna iscrizioni",
      preview: "Simulazione. Non è cambiato nulla.",
      nothing: "Nessun account da assegnare. Non è cambiato nulla.",
      done: "Account assegnati.",
      undone: "Assegnazione annullata.",
      movedAt: "Orario dell'assegnazione: {{at}}",
    },
    note: "Account da {{hosts}} assegnati al codice {{code}}: {{people}}. Pagamenti con commissione: {{payments}}. Orario: {{at}}.",
    noteUndo:
      "Assegnazione del {{at}} al codice {{code}} annullata. Account ritirati: {{people}}. Commissioni rimosse: {{payments}}.",
  },
  errors: {
    validation: {
      title: "Input non valido",
      description: "Controlla il codice, gli indirizzi e le date",
    },
    unauthorized: {
      title: "Accesso non effettuato",
      description: "Accedi come amministratore per assegnare le iscrizioni",
    },
    forbidden: {
      title: "Solo amministratori",
      description:
        "Solo gli amministratori possono assegnare iscrizioni a un codice",
    },
    notFound: {
      title: "Non trovato",
      description: "Il codice o l'assegnazione non esiste",
    },
    conflict: {
      title: "Conflitto",
      description:
        "Nel frattempo qualcuno è stato assegnato a un altro invito. Non è cambiato nulla. Riprova.",
    },
    server: {
      title: "Errore del server",
      description: "Impossibile assegnare le iscrizioni. Non è cambiato nulla.",
    },
    network: {
      title: "Errore di rete",
      description: "Richiesta non ha raggiunto il server",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Qualcosa di imprevisto è fallito",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Salvare o scartare le modifiche prima",
    },
    codeNotFound: "Codice di riferimento {{code}} non esiste",
    hostsOrUndo:
      "Inserisci gli indirizzi delle pagine oppure l'orario dell'assegnazione da annullare",
    transferNotFound: "Il codice {{code}} non ha assegnazioni a quell'orario",
  },
  success: {
    title: "Fatto",
    description: "Fatto",
  },
};
