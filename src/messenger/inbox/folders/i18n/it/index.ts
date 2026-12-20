import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Elenco cartelle",
  titleShort: "Cartelle",
  description: "Elenca le cartelle disponibili per un account di messaggistica",
  tag: "Posta in arrivo",

  container: {
    title: "Cartelle",
    description: "Cartelle disponibili per l'account selezionato",
  },

  accountId: {
    label: "Account",
    description: "Account di messaggistica di cui elencare le cartelle",
    placeholder: "UUID account",
  },

  folders: {
    label: "Cartelle",
    path: { label: "Percorso" },
    name: { label: "Nome" },
    displayName: { label: "Nome visualizzato" },
    specialUseType: { label: "Tipo" },
    messageCount: { label: "Messaggi" },
    unseenCount: { label: "Non letti" },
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
      title: "Errore del server",
      description: "Errore interno del server",
      detail: "Impossibile caricare le cartelle: {{error}}",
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
    title: "Cartelle caricate",
    description: "Cartelle recuperate con successo",
  },
};
