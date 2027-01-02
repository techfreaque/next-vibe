import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  lineShape: {
    positionNumber: "Posizione",
    section: "Sezione",
    unit: "Unità",
  },
  category: "Pagamenti",
  tags: { payment: "pagamento", invoice: "fattura" },
  get: {
    title: "Visualizza fattura",
    titleShort: "Visualizza fattura",
    description: "Visualizzazione pubblica della fattura tramite link sicuro",
    form: {
      title: "Fattura",
      description: "Visualizza i dettagli della fattura",
    },
    response: {
      id: "ID fattura",
      invoiceNumber: "Numero fattura",
      currency: "Valuta",
      status: "Stato",
      amount: "Importo",
      dueDate: "Data di scadenza",
      notes: "Note",
      createdAt: "Data di emissione",
      companyName: "Azienda",
      companyEmail: "Email aziendale",
      paymentUrl: "Link di pagamento online",
      bankIban: "IBAN",
      bankBic: "BIC",
      qrKind: "Standard QR di pagamento",
      qrSvg: "Codice QR di pagamento",
      lineId: "ID riga",
      lineDescription: "Descrizione",
      productId: "Prodotto",
      quantity: "Quantità",
      unitPrice: "Prezzo unitario",
      taxRate: "Aliquota fiscale",
      taxAmount: "Imposte",
      lineTotal: "Totale",
      sortOrder: "Ordine",
      lineCreatedAt: "Creato",
      lineUpdatedAt: "Aggiornato",
    },
    errors: {
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Accedi per continuare",
      },
      validation: {
        title: "Link non valido",
        description: "Il link della fattura non è valido o non è corretto",
      },
      server: {
        title: "Errore del server",
        description: "Errore interno del server",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore sconosciuto",
      },
      network: {
        title: "Errore di rete",
        description: "Si è verificato un errore di rete",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Link della fattura non valido o scaduto",
      },
      notFound: { title: "Non trovato", description: "Fattura non trovata" },
      conflict: {
        title: "Conflitto",
        description: "Conflitto di stato della fattura",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Ci sono modifiche non salvate",
      },
    },
    success: { title: "Fattura", description: "I dettagli della tua fattura" },
  },
  invoiceId: {
    label: "ID fattura",
    description: "La fattura da visualizzare",
  },
  token: {
    label: "Token di accesso",
    description: "Token di accesso sicuro ricevuto nell'email della fattura",
  },
  widget: {
    submit: "Visualizza fattura",
    payOnline: "Paga online",
    noLongerValid: "Questa fattura non è più valida",
    noLongerValidHint:
      "Il mittente l’ha annullata. Non pagarla. Domande? Contatta l’azienda che l’ha inviata.",
    bankTransfer: "Bonifico bancario",
    scanToPay: "Scansiona con la tua app bancaria",
    epcQr: "SEPA GiroCode (EPC)",
    payBySquareQr: "PAY by square",
  },
};
