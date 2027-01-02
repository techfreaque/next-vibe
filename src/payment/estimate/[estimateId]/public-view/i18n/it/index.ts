import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  lineShape: {
    positionNumber: "Posizione",
    section: "Sezione",
    unit: "Unità",
  },
  category: "Preventivi",
  tags: {
    payment: "pagamento",
    estimate: "preventivo",
  },
  get: {
    title: "Il tuo preventivo",
    titleShort: "Preventivo",
    description: "Leggi il preventivo e accettalo o rifiutalo online",
    response: {
      id: "ID preventivo",
      estimateNumber: "N. preventivo",
      status: "Stato",
      canRespond: "In attesa di risposta",
      companyName: "Da",
      companyEmail: "E-mail di contatto",
      customerName: "Intestato a",
      title: "Oggetto",
      currency: "Valuta",
      validUntil: "Valido fino al",
      sentAt: "Inviato il",
      notes: "Note",
      terms: "Condizioni",
      subtotal: "Imponibile",
      taxAmount: "IVA",
      total: "Totale",
      acceptedName: "Accettato da",
      acceptedAt: "Accettato il",
      declineReason: "Motivo del rifiuto",
      declinedAt: "Rifiutato il",
      lineId: "ID riga",
      lineDescription: "Descrizione",
      quantity: "Q.tà",
      unitPrice: "Prezzo unitario",
      taxRate: "Aliquota IVA",
      lineTotal: "Importo",
    },
    errors: {
      unauthorized: {
        title: "Accesso richiesto",
        description: "Per questa azione serve un accesso",
      },
      validation: {
        title: "Controlla i dati",
        description: "Alcuni campi mancano o non sono validi",
      },
      server: {
        title: "Errore del server",
        description:
          "Qualcosa non ha funzionato da parte nostra. Riprova tra un minuto",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "È successo qualcosa di imprevisto",
      },
      network: {
        title: "Problema di connessione",
        description: "Controlla la connessione internet e riprova",
      },
      forbidden: {
        title: "Link non valido",
        description:
          "Questo link al preventivo è errato o incompleto. Usa il link ricevuto via e-mail",
      },
      notFound: {
        title: "Preventivo non trovato",
        description:
          "Questo preventivo non esiste o non è ancora stato inviato",
      },
      conflict: {
        title: "Preventivo già gestito",
        description: "Questo preventivo non si può più modificare",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Ci sono modifiche non ancora salvate",
      },
    },
    success: {
      title: "Preventivo",
      description: "Il tuo preventivo",
    },
  },
  estimateId: {
    label: "Preventivo",
    description: "Il preventivo aperto da questo link",
  },
  token: {
    label: "Codice di accesso",
    description: "Il codice del link nell'e-mail del preventivo",
  },
  widget: {
    submit: "Apri preventivo",
    quote: "Preventivo",
    preparedFor: "Intestato a",
    respondHint:
      "Accetta il preventivo per confermare l'ordine, oppure rifiutalo e spiegaci il motivo.",
    accept: "Accetta preventivo",
    decline: "Rifiuta",
    accepted: "Hai accettato questo preventivo.",
    acceptedBy: "Accettato da {{name}} il {{date}}.",
    declined: "Hai rifiutato questo preventivo.",
    declinedOn: "Rifiutato il {{date}}.",
    expired: "Questo preventivo è scaduto.",
    expiredContact: "Ti serve un nuovo preventivo? Scrivi a {{email}}.",
  },
};
