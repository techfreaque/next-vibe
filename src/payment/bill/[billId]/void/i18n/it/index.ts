import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Annulla fattura fornitore",
  titleShort: "Annulla fattura",
  description:
    "Ritira una fattura mai approvata, per esempio registrata due volte o sull'ordine sbagliato. Resta in archivio come annullata e non conta più come fatturata.",
  billId: "Riferimento fattura",
  reason: "Motivo",
  reasonPlaceholder: "Per esempio: registrata due volte",
  status: "Stato",
  voidedAt: "Annullata il",
  cancel: "Indietro",
  confirmTitle: "Annullare questa fattura?",
  confirm: "Annulla fattura",
  viewBill: "Torna alla fattura",
  notVoidable:
    "Si possono annullare solo bozze e fatture ricevute. Quelle approvate si correggono con una nota di credito del fornitore.",
  hasPayments:
    "A questa fattura è già abbinato un pagamento. Annulla prima l'abbinamento.",
  success: {
    title: "Fattura annullata",
    description: "Le quantità dell'ordine si possono fatturare di nuovo.",
  },
  errors: {
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per annullare le fatture",
    },
    validation: {
      title: "Controlla i dati",
      description: "Inserisci un motivo di massimo 500 caratteri",
    },
    server: {
      title: "Errore del server",
      description: "La fattura non è stata annullata. Nulla è cambiato.",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Qualcosa è andato storto. Nulla è cambiato.",
    },
    network: {
      title: "Errore di rete",
      description: "Server non raggiungibile",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Serve il ruolo contabile per annullare le fatture",
    },
    notFound: {
      title: "Non trovata",
      description: "Fattura non trovata",
    },
    conflict: {
      title: "Annullamento impossibile",
      description: "La fattura è approvata, pagata o già annullata",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Ci sono modifiche non salvate",
    },
  },
  tags: {
    payment: "pagamento",
    bill: "fattura",
  },
  enums: {
    billStatus: {
      DRAFT: "Bozza",
      RECEIVED: "Ricevuta",
      APPROVED: "Approvata",
      PAID: "Pagata",
      DISPUTED: "Contestata",
      VOIDED: "Annullata",
    },
  },
};
