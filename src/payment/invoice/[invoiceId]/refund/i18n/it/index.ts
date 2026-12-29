import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { payment: "pagamento", invoice: "fattura" },
  title: "Salda il credito del cliente",
  description:
    "Restituisci al cliente quanto ha pagato in più su una fattura, per esempio dopo una nota di credito, oppure tienilo per la prossima fattura.",
  invoiceId: {
    label: "Fattura",
    description: "La fattura pagata su cui il cliente ha un credito",
  },
  use: {
    label: "Cosa fai con questi soldi?",
    description: "Restituirli o tenerli per la prossima fattura del cliente",
  },
  enums: {
    use: {
      payBack: "Restituiscili",
      nextInvoice: "Tienili per la prossima fattura",
    },
  },
  amount: {
    label: "Importo",
    description: "Lascia vuoto per saldare tutto il credito",
  },
  date: {
    label: "Restituito il",
    description: "Il giorno in cui i soldi escono dal tuo conto",
  },
  accountNodeId: {
    label: "Dal conto",
    description: "Lascia vuoto per usare il tuo conto bancario principale",
  },
  response: {
    settledAmount: "Importo saldato",
    remainingCredit: "Credito rimasto",
    currency: "Valuta",
  },
  success: {
    title: "Credito saldato",
    description: "Il credito del cliente è saldato nei libri.",
  },
  widget: {
    owed: "Il cliente ha pagato {{amount}} in più.",
    back: "Torna alla fattura",
    payBack: "Registra il rimborso",
    keep: "Tieni il credito",
    paidBack:
      "{{amount}} registrati come restituiti. Se non l'hai ancora fatto, invia i soldi dalla tua banca.",
    kept: "{{amount}} restano a credito. Puoi scalarli dalla prossima fattura aperta del cliente.",
  },
  problems: {
    amount: "Inserisci un importo tra un centesimo e il credito del cliente.",
    date: "La data del rimborso non può essere nel futuro.",
    bankAccount:
      "Scegli un conto bancario o di cassa attivo di questa azienda.",
    advanceAccount:
      "Questa azienda non ha un conto per gli acconti ricevuti. Crealo nel piano dei conti o restituisci i soldi.",
    noCustomer:
      "Questa fattura non indica un cliente, quindi il credito non può aspettare la prossima. Restituiscilo.",
    missingRate:
      "Manca il cambio per questo giorno. Aggiungilo nei tassi di cambio.",
    posting:
      "Controlla la data, il periodo contabile aperto e i conti della fattura.",
  },
  errors: {
    validation: {
      title: "Controlla i dati",
      description: "Alcuni campi non sono validi",
    },
    network: {
      title: "Errore di rete",
      description: "Controlla la connessione",
    },
    unauthorized: {
      title: "Accesso non effettuato",
      description: "Accedi per gestire le fatture",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Ti serve il permesso di gestire questa fattura",
    },
    notFound: {
      title: "Fattura non trovata",
      description: "Questa fattura non esiste",
    },
    server: {
      title: "Errore del server",
      description: "Non è stato possibile saldare il credito",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "È successo qualcosa di imprevisto",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Non hai ancora salvato le modifiche",
    },
    conflict: {
      title: "Su questa fattura il cliente non ha credito",
      description: "Si può saldare solo quanto pagato oltre la fattura",
    },
  },
};
