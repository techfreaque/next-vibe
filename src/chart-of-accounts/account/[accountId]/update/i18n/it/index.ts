import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  patch: {
    title: "Modifica conto",
    titleShort: "Modifica conto",
    description:
      "Aggiorna il nome dell'account, la descrizione o l'ordine ordinario. Il tipo e il sottotipo non possono essere modificati sui conti di sistema.",
    accountId: {
      label: "Conto",
      description: "Conto che vuoi modificare",
      placeholder: "UUID del conto",
    },
    code: {
      label: "Codice",
      description: "Codice del conto",
    },
    type: {
      label: "Tipologia",
      description: "Tipo di conto",
    },
    subtype: {
      label: "Sottotitoli",
      description: "Sottotipo di conto",
    },
    isSystem: {
      label: "Conto di sistema",
      description: "Indica se è un conto di sistema",
    },
    isActive: {
      label: "Attivo",
      description: "Indica se il conto è attivo",
    },
    name: {
      label: "Nome del conto",
      description: "Nome con cui vedrai il conto nei report",
      placeholder: "ad es. Conti crediti",
    },
    accountDescription: {
      label: "Descrizione",
      description: "Note facoltative sull’uso del conto",
      placeholder: "ad es. Tracce importi dovuti da parte dei clienti",
    },
    sortOrder: {
      label: "Ordine",
      description:
        "Ordine di visualizzazione all'interno del gruppo genitore. i numeri più bassi appaiono prima",
      placeholder: "ad esempio 10",
    },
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
        description:
          "Non è possibile modificare i campi dell'account di sistema",
      },
      server: {
        title: "Errore del server",
        description: "Impossibile aggiornare il conto",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      conflict: { title: "Conflitto", description: "Conflitto tra i dati" },
      network: {
        title: "Errore di rete",
        description: "Non è possibile raggiungere il server",
      },
      notFound: { title: "Non trovato", description: "Conto non trovato" },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
    },
    success: {
      title: "Conto aggiornato",
      description: "Modifiche salvate",
    },
    widget: {
      savedLabel: "Salvataggio",
      failedLabel: "Non riuscito",
      back: "Indietro",
      submit: "Salva le modifiche",
      sectionDetails: "Dettagli",
      viewAccount: "Visualizza Account",
      successTitle: "Modifiche salvate",
      successDesc: "L'account è stato aggiornato.",
      systemNotice: "Conto di sistema: tipo e sottotipo sono bloccati.",
      inactiveNotice: "Questo account è inattivo.",
      selectPrompt: "Scegli un account per modificare",
    },
  },
  title: "Modifica conto",
  description: "Modifica i dati di un conto.",
  category: "Piano dei conti",
  tag: "Conto",
};
