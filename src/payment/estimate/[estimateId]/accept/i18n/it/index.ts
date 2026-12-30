import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Preventivi",
  tags: { payment: "pagamento", estimate: "preventivo" },
  post: {
    title: "Registra l’accettazione del preventivo",
    titleShort: "Registra accettazione",
    description: "Indica che il cliente ha accettato il preventivo.",
    form: {
      title: "Registra l’accettazione del preventivo",
      description: "Indica che il cliente ha accettato il preventivo.",
    },
    response: {
      success: "Preventivo accettato",
      message: "Messaggio di stato",
      orderId: "ID ordine",
      orderNumber: "Ordine di vendita",
    },
    errors: {
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Accedi per continuare",
      },
      validation: {
        title: "Errore di convalida",
        description: "Parametri non validi",
      },
      server: {
        title: "Errore del server",
        description: "Errore del server interno",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore sconosciuto",
      },
      network: {
        title: "Errore di rete",
        description: "Si è verificato un errore di rete",
      },
      forbidden: { title: "Accesso negato", description: "Accesso negato" },
      notFound: { title: "Non trovato", description: "Stima non trovata" },
      partner:
        "Il contatto del cliente è archiviato o appartiene a un’altra azienda, oppure un prodotto non è nel catalogo dell’azienda. Correggi il preventivo prima di continuare.",
      conflict: {
        title: "Conflitto",
        description: "L'azione non è disponibile nello stato attuale",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Ci sono modifiche non salvate",
      },
    },
    success: {
      title: "Preventivo accettato",
      description: "L’accettazione del cliente è stata registrata.",
    },
  },
  estimateId: {
    label: "ID del preventivo",
    description: "Preventivo di cui vuoi registrare l’accettazione.",
  },
  widget: {
    cancel: "Annulla",
    loading: "Caricamento del preventivo",
    unavailable: "Al momento non puoi creare un ordine da questo preventivo.",
    total: "Totale",
    back: "Indietro",
    submit: "Registra accettazione",
    accepted: "Preventivo contrassegnato come accettato.",
    orderCreated: "Ordine {{orderNumber}} creato e confermato.",
    openOrder: "Apri ordine",
    confirmOrder: "Registra il sì del cliente e crea l’ordine confermato.",
    createOrder: "Crea l’ordine",
    confirmMessage: "Il preventivo risulterà accettato dal cliente.",
  },
};
