import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Sincronizza abbonamenti da Stripe",
    titleShort: "Sincronizza Stripe",
    description:
      "Recupera stato, periodo di fatturazione e campi di disdetta da Stripe nelle nostre righe di abbonamento. Fa scadere le righe legacy senza ID Stripe e con periodo concluso. Non concede né revoca crediti. Simulazione attiva di default.",
    fields: {
      subscriptionId: {
        label: "Abbonamento",
        description:
          "Il nostro ID abbonamento (UUID) o l'ID abbonamento Stripe (sub_...). Lascia vuoto con 'Tutti' attivo.",
        placeholder: "sub_... o UUID abbonamento",
      },
      all: {
        label: "Tutti",
        description:
          "Controlla ogni abbonamento che non è già disdetto o scaduto.",
      },
      dryRun: {
        label: "Simulazione",
        description:
          "Visualizza l'anteprima delle modifiche senza scrivere nulla.",
      },
    },
    response: {
      dryRun: "Simulazione",
      scanned: "Controllati",
      changed: "Modificati",
      failed: "Non riusciti",
      items: "Abbonamenti",
      item: {
        subscriptionId: "Abbonamento",
        userEmail: "Utente",
        providerSubscriptionId: "ID Stripe",
        action: "Azione",
        statusBefore: "Stato prima",
        statusAfter: "Stato dopo",
        periodEndBefore: "Fine periodo prima",
        periodEndAfter: "Fine periodo dopo",
        note: "Nota",
      },
    },
    errors: {
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Accesso richiesto",
      },
      validation: {
        title: "Destinatario mancante",
        description: "Indica un ID abbonamento, un ID Stripe o all=true.",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Accesso amministratore richiesto",
      },
      server: {
        title: "Sincronizzazione non riuscita",
        description: "Impossibile sincronizzare gli abbonamenti da Stripe",
        detail: "Sincronizzazione dell'abbonamento non riuscita: {{error}}",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Errore imprevisto durante la sincronizzazione",
      },
      conflict: {
        title: "Conflitto",
        description: "L'abbonamento è cambiato durante la sincronizzazione",
      },
      network: {
        title: "Errore di rete",
        description: "Impossibile raggiungere Stripe",
      },
      notFound: {
        title: "Non trovato",
        description: "Nessun abbonamento corrisponde a questo ID",
        detail: "Nessun abbonamento corrisponde a {{id}}",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Esegui o scarta prima la sincronizzazione in sospeso",
      },
      notConfigured: "Stripe non è configurato su questa istanza.",
    },
    success: {
      title: "Sincronizzazione completata",
      description: "Abbonamenti verificati rispetto a Stripe",
    },
    notes: {
      keptCanceled:
        "Stripe indica {{stripeStatus}}; mantenuto disdetto (non riattiviamo mai un abbonamento disdetto).",
      missingInStripe:
        "Non trovato su Stripe; segnato come disdetto e ID Stripe rimosso.",
      expiredLegacy:
        "Nessun ID Stripe e periodo concluso il {{date}}; segnato come disdetto.",
      noStripeIdActivePeriod:
        "Nessun ID Stripe, periodo ancora attivo; lasciato invariato.",
      notStripe: "Il fornitore non è Stripe; saltato.",
      stripeError: "Errore Stripe: {{error}}",
    },
    widget: {
      submit: "Avvia sincronizzazione",
      submitting: "Sincronizzazione...",
      preview: "Anteprima: nessuna modifica salvata",
      applied: "Applicata",
      empty: "Niente da sincronizzare.",
      none: "nessuno",
    },
  },
  enums: {
    action: {
      updated: "Aggiornato",
      unchanged: "Sincronizzato",
      expired: "Scaduto",
      missingInStripe: "Mancante su Stripe",
      skipped: "Saltato",
      error: "Errore",
    },
  },
};
