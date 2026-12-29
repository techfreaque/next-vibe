import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "pagamenti",
    settings: "impostazioni",
  },
  settings: {
    stripeAccountLabelHint: "Una nota per te. I clienti non la vedono.",
    invalidBic: "Il BIC {{value}} non è corretto. Ha 8 o 11 caratteri.",
    invalidIban:
      "L’IBAN {{value}} non è corretto. Lo confronti con l’estratto conto.",
    noBankHint:
      "I clienti non vedono dove fare il bonifico. Aggiungi il nome dell'intestatario e l'IBAN.",
    noBankTitle: "Le tue fatture non riportano un conto bancario",
    title: "Impostazioni di pagamento",
    titleShort: "Impostazioni",
    description: "Dove i clienti mandano i soldi e se possono pagare online.",
    saveTitle: "Modifica impostazioni di pagamento",
    saveSuccess: "Salvato",
    loadSuccess: "Impostazioni caricate",
    bankSection: "Bonifico",
    bankAccountHolder: "Intestatario conto",
    bankIban: "IBAN",
    bankBic: "BIC / SWIFT",
    stripeSection: "Pagamento online",
    stripeEnabled: "Metti un link di pagamento su ogni fattura",
    stripeAccountLabel: "Nome del conto di pagamento",
    stripeClearingAccountId: "Conto contabile per i pagamenti online",
    autoBookStripePayments: "Registra da solo i pagamenti online",
    onlinePaymentProvider: "Fornitore di pagamenti",
    onlinePaymentsPaused:
      "Nessun fornitore di pagamenti è collegato, quindi le fatture non hanno il link. I clienti pagano con bonifico.",
    recurringSection: "Fatture ricorrenti",
    recurringInvoicesEnabled:
      "Crea da sole le fatture ricorrenti alla loro data",
    saveAction: "Salva",
    editAction: "Modifica",
    notConfigured: "Non indicato",
    enabledLabel: "Sì",
    disabledLabel: "No",
    back: "Indietro",
    openRecurring: "Mostra tutte",
    pickCompany: "Scegli un'azienda per vedere le sue impostazioni",
    retry: "Riprova",
    noBankAction: "Aggiungi conto bancario",
  },
  fields: {
    companyId: "Azienda",
  },
  errors: {
    validation: {
      title: "Controlla i dati",
      description: "Verifica date, importi e campi obbligatori.",
    },
    network: {
      title: "Errore di rete",
      description: "Controlla la connessione e riprova.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per gestire le fatture ricorrenti.",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Il tuo ruolo non consente questa azione.",
    },
    notFound: {
      title: "Non trovato",
      description: "Azienda, fattura o piano inesistente.",
    },
    server: {
      title: "Operazione fallita",
      description: "Riprova.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Riprova.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Le modifiche sono ancora nel modulo.",
    },
    conflict: {
      title: "Azione bloccata",
      description: "Controlla lo stato della fattura o delle impostazioni.",
    },
  },
};
