import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Invia messaggio",
  titleShort: "Invia messaggio",
  description:
    "Invia un messaggio tramite qualsiasi canale (Email, SMS, WhatsApp, Telegram)",
  category: "Messaggistica",
  tag: "Invia",

  container: {
    title: "Invia messaggio",
    description: "Invia tramite un account di messaggistica configurato",
  },

  accountId: {
    label: "Account di messaggistica",
    description: "Account da usare per l'invio",
    placeholder: "Seleziona UUID account",
  },
  to: {
    label: "Destinatario",
    description: "Indirizzo email, numero di telefono o ID chat",
    placeholder: "user@example.com o +12025551234",
  },
  toName: {
    label: "Nome destinatario",
    description: "Nome visualizzato del destinatario (facoltativo)",
    placeholder: "Mario Rossi",
  },
  subject: {
    label: "Oggetto",
    description:
      "Oggetto del messaggio (solo email, facoltativo per altri canali)",
    placeholder: "Inserisci l'oggetto...",
  },
  text: {
    label: "Messaggio",
    description:
      "Testo semplice: usato per SMS/WhatsApp/Telegram e come fallback per le email",
    placeholder: "Scrivi il tuo messaggio...",
  },
  html: {
    label: "Contenuto HTML",
    description:
      "Corpo HTML (solo email, facoltativo: usa il testo semplice se omesso)",
    placeholder: "<p>Inserisci il contenuto HTML dell'email...</p>",
  },
  senderName: {
    label: "Nome mittente",
    description: "Nome visualizzato del mittente (solo email, facoltativo)",
    placeholder: "La tua azienda",
  },
  replyTo: {
    label: "Rispondi a",
    description: "Indirizzo di risposta (solo email, facoltativo)",
    placeholder: "support@example.com",
  },
  leadId: {
    label: "ID lead",
    description: "Lead associato per il tracciamento (facoltativo)",
    placeholder: "UUID",
  },
  campaignId: {
    label: "ID campagna",
    description: "Campagna associata per il tracciamento (facoltativo)",
    placeholder: "UUID",
  },

  response: {
    title: "Risultato invio",
    description: "Esito dell'operazione di invio",
    messageId: { label: "ID messaggio" },
    accountName: { label: "Account" },
    channel: { label: "Canale" },
    provider: { label: "Provider" },
    sentAt: { label: "Inviato il" },
  },

  errors: {
    validation: {
      title: "Errore di validazione",
      description: "Controlla i dati inseriti e riprova",
    },
    unauthorized: {
      title: "Non autorizzato",
      description: "Non hai i permessi per inviare messaggi",
    },
    server: {
      title: "Errore del server",
      description: "Si è verificato un errore interno durante l'invio",
      detail: "Invio non riuscito: {{error}}",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Si è verificato un errore imprevisto",
    },
    forbidden: {
      title: "Accesso negato",
      description: "L'accesso a questa risorsa non è consentito",
    },
    network: {
      title: "Errore di rete",
      description: "Si è verificato un errore di rete durante l'invio",
    },
    notFound: {
      title: "Account non trovato",
      description: "L'account di messaggistica specificato non è stato trovato",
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
    title: "Messaggio inviato",
    description: "Il tuo messaggio è stato inviato con successo",
  },
};
