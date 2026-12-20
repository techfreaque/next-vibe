import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Sposta messaggio",
  titleShort: "Sposta messaggio",
  description: "Sposta un messaggio in un'altra cartella",
  tag: "Posta in arrivo",

  container: {
    title: "Sposta messaggio",
    description: "Sposta un messaggio da una cartella a un'altra",
  },

  accountId: {
    label: "Account",
    description: "Account di messaggistica",
    placeholder: "UUID account",
  },
  uid: {
    label: "UID messaggio",
    description: "UID del messaggio da spostare",
    placeholder: "12345",
  },
  fromFolder: {
    label: "Cartella di origine",
    description: "Percorso della cartella attuale",
    placeholder: "INBOX",
  },
  toFolder: {
    label: "Cartella di destinazione",
    description: "Percorso della cartella di destinazione",
    placeholder: "Archivio",
  },

  moved: { label: "Spostato" },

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
      title: "Errore del server",
      description: "Errore interno del server",
      detail: "Spostamento non riuscito: {{error}}",
    },
    unknown: { title: "Errore sconosciuto", description: "Errore imprevisto" },
    forbidden: { title: "Accesso negato", description: "Accesso negato" },
    network: { title: "Errore di rete", description: "Errore di rete" },
    notFound: {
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
    title: "Messaggio spostato",
    description: "Il messaggio è stato spostato con successo",
  },
};
