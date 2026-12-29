import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    purchasing: "acquisti",
    mailBindings: "fatture via e-mail",
  },
  list: {
    title: "Mittenti delle fatture",
    titleShort: "Mittenti",
    description:
      "Quali mittenti inviano le fatture di questo fornitore e su quale conto vengono registrate.",
    success: {
      title: "Mittenti caricati",
      description: "L'elenco è aggiornato.",
    },
  },
  add: {
    title: "Aggiungi mittente",
    titleShort: "Nuovo mittente",
    description:
      "Indica quali fatture via e-mail appartengono a questo fornitore e dove registrarle.",
    success: {
      title: "Mittente salvato",
      description:
        "Alla prossima lettura della casella le fatture di questo mittente vengono lette.",
    },
  },
  edit: {
    title: "Modifica mittente",
    titleShort: "Modifica",
    description:
      "Cambia mittente, conto di registrazione o modalità delle bozze.",
    success: {
      title: "Mittente aggiornato",
      description:
        "La prossima lettura della casella usa le nuove impostazioni.",
    },
  },
  remove: {
    title: "Rimuovi mittente",
    titleShort: "Rimuovi",
    description:
      "Smetti di leggere le fatture di questo mittente per questo fornitore.",
    consequence:
      "Le bozze già create restano. Le nuove e-mail di questo mittente non vengono più lette per questo fornitore.",
    success: {
      title: "Mittente rimosso",
      description:
        "Le nuove e-mail di questo mittente vengono ignorate per questo fornitore.",
    },
  },
  fields: {
    vendorId: {
      label: "Fornitore",
      description: "Il fornitore le cui fatture arrivano via e-mail.",
    },
    bindingId: {
      label: "Mittente",
      description: "Il mittente da modificare.",
    },
    sender: {
      label: "Indirizzo del mittente",
      description:
        "L'indirizzo da cui arrivano le fatture. Per le e-mail inoltrate, il tuo indirizzo di inoltro.",
      placeholder: "fatture@fornitore.example",
    },
    recipient: {
      label: "Arriva a",
      description:
        "Contano solo le e-mail inviate a questo indirizzo. Vuoto significa qualsiasi indirizzo della casella.",
      placeholder: "fatture@tuaazienda.example",
    },
    debitAccountId: {
      label: "Registra sul conto",
      description:
        "Il conto di costo di queste fatture oppure, per le ricariche, il conto del credito prepagato.",
      placeholder: "Scegli un conto",
    },
    nativeCurrency: {
      label: "Valuta della fattura",
      description:
        "Valuta del fornitore se il documento non la indica. Vuoto significa leggerla dal documento.",
      placeholder: "Dal documento",
    },
    costDocument: {
      label: "Tipo di documento",
      description:
        "Le ricevute di ricarica aumentano un credito prepagato, le spese del fornitore vanno a costo. Serve al calcolo dei costi fornitori.",
      placeholder: "Non impostato",
    },
    autoDraft: {
      label: "Crea bozze automaticamente",
      description:
        "Le esecuzioni pianificate salvano le fatture complete come bozza. Servono indirizzo di arrivo, mittente originale e inizio dell'oggetto.",
    },
    providerSender: {
      label: "Mittente originale",
      description:
        "Per le e-mail inoltrate: l'indirizzo del fornitore nel messaggio inoltrato.",
      placeholder: "ricevute@fornitore.example",
    },
    providerSubjectPrefix: {
      label: "L'oggetto inizia con",
      description:
        "Diventano bozze automatiche solo le e-mail il cui oggetto originale inizia così.",
      placeholder: "La tua ricevuta da",
    },
    allowAiReview: {
      label: "Consenti revisione assistita",
      description:
        "I documenti incompleti possono passare alla revisione assistita invece di aspettare te.",
    },
    isActive: {
      label: "Attivo",
      description: "I mittenti inattivi restano salvati ma non vengono letti.",
    },
    bindings: {
      label: "Mittenti",
    },
    binding: {
      label: "Mittente",
    },
    vendorName: {
      label: "Fornitore",
    },
    companyId: {
      label: "Azienda",
    },
    canWrite: {
      label: "Può modificare",
    },
    accounts: {
      label: "Conti su cui registrare",
    },
  },
  enums: {
    costDocument: {
      prepaidFunding: "Ricarica prepagata",
      supplierExpense: "Costo fornitore",
    },
  },
  widget: {
    matchingSection: "Riconoscimento delle email",
    bookingSection: "Contabilizzazione",
    chooseAccount: "Scegli conto",
    panelTitle: "Fatture via e-mail",
    panelHint:
      "Le e-mail di questi mittenti vengono lette dalla casella fatture e salvate come bozza per questo fornitore.",
    empty:
      "Nessun mittente. Aggiungi l'indirizzo da cui questo fornitore invia le fatture.",
    add: "Aggiungi mittente",
    edit: "Modifica",
    remove: "Rimuovi",
    active: "Attivo",
    inactive: "Inattivo",
    anyRecipient: "Qualsiasi indirizzo",
    automatic: "Bozza automatica",
    reviewFirst: "Prima verifica",
    back: "Indietro",
    cancel: "Annulla",
    save: "Salva mittente",
    saveChanges: "Salva modifiche",
    loading: "Caricamento mittenti",
    loadFailed: "Impossibile caricare i mittenti",
    retry: "Riprova",
    account: "Conto",
    arrivesAt: "Arriva a",
    mode: "Bozze",
  },
  errors: {
    validation: {
      title: "Controlla il mittente",
      description: "Manca un campo o non è valido.",
    },
    network: {
      title: "Problema di connessione",
      description: "Il server non risponde. Riprova.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per gestire i mittenti.",
    },
    forbidden: {
      title: "Nessun accesso",
      description: "Devi poter gestire i documenti di questa azienda.",
    },
    notFound: {
      title: "Mittente non trovato",
      description:
        "Questo mittente non esiste o appartiene a un'altra azienda.",
    },
    server: {
      title: "Errore del server",
      description: "Impossibile salvare il mittente. Riprova.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Qualcosa è andato storto. Riprova.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Salva o annulla prima le modifiche.",
    },
    conflict: {
      title: "Già impostato",
      description:
        "Questo fornitore ha già questo mittente con le stesse impostazioni.",
    },
    autoDraftIncomplete:
      "Le bozze automatiche richiedono indirizzo di arrivo, mittente originale e inizio dell'oggetto.",
    accountUnusable:
      "Scegli un conto di costo attivo oppure, per le ricariche, un conto del credito prepagato.",
    vendorNotFound:
      "Questo fornitore non esiste o appartiene a un'altra azienda.",
  },
};
