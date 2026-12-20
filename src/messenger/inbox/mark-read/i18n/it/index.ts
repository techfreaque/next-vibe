import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Segna come letto",
  titleShort: "Segna letto",
  description: "Segna un messaggio come letto o non letto",
  tag: "Posta in arrivo",

  container: {
    title: "Segna messaggio",
    description: "Aggiorna lo stato di lettura di un messaggio",
  },

  accountId: {
    label: "Account",
    description: "Account di messaggistica",
    placeholder: "UUID account",
  },
  uid: {
    label: "UID messaggio",
    description: "UID del messaggio",
    placeholder: "12345",
  },
  folderPath: {
    label: "Cartella",
    description: "Percorso della cartella che contiene il messaggio",
    placeholder: "INBOX",
  },
  isRead: {
    label: "Segna come letto",
    description:
      "Imposta su vero per segnare come letto, falso per segnare come non letto",
  },

  updated: { label: "Aggiornato" },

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
      detail: "Impossibile aggiornare lo stato di lettura: {{error}}",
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
    title: "Messaggio aggiornato",
    description: "Stato di lettura aggiornato con successo",
  },
};
