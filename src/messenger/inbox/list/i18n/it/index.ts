import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Elenco posta in arrivo",
  titleShort: "Posta in arrivo",
  description:
    "Elenca i messaggi dalla posta in arrivo o da una cartella specifica",
  tag: "Posta in arrivo",

  container: {
    title: "Messaggi in arrivo",
    description: "Messaggi dell'account e della cartella selezionati",
  },

  accountId: {
    label: "Account",
    description: "Account di messaggistica da cui leggere la posta",
    placeholder: "UUID account",
  },
  folderPath: {
    label: "Cartella",
    description: "Percorso della cartella da elencare (predefinito INBOX)",
    placeholder: "INBOX",
  },

  widget: {
    linkSuggested: "Collega {{name}}",
    findOtherCustomer: "Cerca un altro cliente",
    linkedCustomerName: "Cliente collegato: {{name}}",
    allMessages: "Tutti i messaggi",
    onlyUnread: "Solo non letti",
    writeReply: "Scrivi una risposta",
    sendReply: "Invia risposta",
    shortReply: "Scrivi almeno due caratteri.",
    replyStored: "La risposta è salvata qui. Non è stata inviata alcuna email.",
    findAgain: "Ritrova la conversazione cercando il cliente o l’oggetto.",
    linkNext: "Scegli il cliente per ritrovare facilmente la conversazione.",
    linkCustomer: "Collega un cliente",
    customerLinked: "Cliente collegato",
    customerUnlinked: "Collegamento al cliente rimosso",
    readSaved: "Segnato come letto",
    unreadSaved: "Segnato come non letto",
    moved: "Messaggio spostato",
    noUnread: "Nessun messaggio non letto",
    page: "Pagina",
    allAccounts: "Tutti gli account",
    search: "Cerca nella posta",
    back: "Torna alla posta in arrivo",
    previousMessage: "Messaggio precedente",
    nextMessage: "Messaggio successivo",
    previousPage: "Messaggi più recenti",
    nextPage: "Messaggi meno recenti",
    selectMessage: "Seleziona un messaggio da leggere",
    reply: "Rispondi",
    replyPlaceholder: "Scrivi una risposta",
    replySent: "Risposta inviata",
    download: "Scarica",
    attachments: "Allegati",
    noMatches: "Nessun messaggio corrispondente",
    allFolders: "Tutte le cartelle",
    empty: "Questa cartella non contiene messaggi",
    noSubject: "Senza oggetto",
    unread: "Da leggere",
    markRead: "Segna come letto",
    markUnread: "Segna come da leggere",
    moveTo: "Sposta in una cartella",
  },

  messages: {
    label: "Messaggi",
    uid: { label: "UID" },
    messageId: { label: "ID messaggio" },
    subject: { label: "Oggetto" },
    from: { label: "Da" },
    to: { label: "A" },
    date: { label: "Data" },
    isRead: { label: "Letto" },
    isFlagged: { label: "Contrassegnato" },
    folderPath: { label: "Cartella" },
    bodyText: { label: "Testo" },
  },

  errors: {
    validation: {
      title: "Errore di validazione",
      description: "Controlla i dati inseriti",
    },
    unauthorized: {
      title: "Non autorizzato",
      description: "Accesso richiesto",
    },
    server: {
      linkCustomer: "Impossibile collegare il cliente. Riprova.",
      title: "Errore del server",
      description: "Errore interno del server",
      detail: "Impossibile caricare la posta in arrivo: {{error}}",
    },
    unknown: { title: "Errore sconosciuto", description: "Errore imprevisto" },
    forbidden: { title: "Accesso negato", description: "Accesso negato" },
    network: { title: "Errore di rete", description: "Errore di rete" },
    notFound: {
      customer: "Questo cliente non è disponibile. Scegline un altro.",
      message:
        "Questo messaggio non è disponibile. Riaprilo dalla posta in arrivo.",
      title: "Account non trovato",
      description: "Account di messaggistica non trovato",
    },
    conflict: {
      title: "Conflitto",
      description: "La richiesta è in conflitto con i dati esistenti",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Hai modifiche non salvate",
    },
  },

  success: {
    title: "Posta in arrivo caricata",
    description: "Messaggi recuperati con successo",
  },
};
