import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Fatturazione",
  tags: {
    payment: "pagamento",
    invoice: "fattura",
    ar: "contabilizzazione",
  },
  post: {
    title: "Nuova fattura",
    titleShort: "Nuova fattura",
    description: "Prepara una fattura per il tuo cliente.",
    form: {
      title: "Nuova fattura",
      description: "Compila i dettagli della fattura",
    },
    response: {
      success: "Fattura creata",
      message: "Messaggio di stato",
      invoice: {
        title: "Fattura",
        subtitle: "Fattura creata",
        id: "ID fattura",
        companyId: "ID azienda",
        customerId: "ID cliente",
        invoiceSequenceNumber: "Numero fattura",
        currency: "Valuta",
        status: "Stato",
        dueDate: "Data di scadenza",
        notes: "Osservazioni",
        amount: "Importo",
        createdAt: "Creata il",
        updatedAt: "Aggiornata il",
      },
    },
    errors: {
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Accedi per continuare",
      },
      validation: {
        title: "Errore di convalida",
        description: "Parametri della fattura non validi",
      },
      server: {
        title: "Errore del server",
        description: "Si è verificato un errore interno del server",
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
        description: "Devi essere amministratore o contabile di questa azienda",
      },
      notFound: {
        title: "Non trovato",
        description: "Azienda non trovata",
      },
      conflict: {
        title: "Conflitto",
        description: "Si è verificato un conflitto",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Ci sono modifiche non salvate",
      },
    },
    success: {
      title: "Fattura creata",
      description: "Fattura salvata come bozza",
    },
    widget: {
      issueOnly: "Emetti senza inviare email",
      issuedNumber: "Fattura {{number}} emessa",
      issuedWithoutEmail:
        "Restano {{amount}} da pagare. Non è stata inviata alcuna email.",
      taxHelp: "Inserisci i prezzi senza IVA. Il totale include l’imposta.",
      sendNow: "Emetti la fattura",
      customerMissing: "Scegli chi riceve questa fattura.",
      closeDefaults: "Fatto",
      changeDefaults: "Modifica",
      suppliedOn: "consegnato il {{date}}",
      suppliedToday: "consegnato oggi",
      ownDate: "Data a scelta",
      termsCustomerNamed: "Concordato con il cliente: {{name}}",
      termsCustomer: "Concordato con il cliente: {{days}} giorni",
      termsStandard: "{{days}} giorni",
      draftNext:
        "Il totale è di {{amount}}. Ora puoi controllare, emettere o inviare la fattura.",
      draftSaved: "Bozza della fattura salvata",
      draftSavedNumber: "Bozza della fattura n. {{number}} salvata",
      draftHint: "Salva una bozza da rivedere prima dell’emissione.",
      items: "Righe",
      itemsDescription:
        "Righe di bozza facoltative. Usa un’aliquota IVA decimale tra 0 e 1.",
      itemsTotalError: "Il totale è troppo alto per una sola fattura.",
      customerSelected: "Cliente selezionato",
      clearCustomer: "Rimuovi cliente",
      back: "Indietro",
      submit: "Salva bozza",
      saving: "Salvataggio della bozza…",
      retrySave: "Salva di nuovo la bozza",
      saveFailed: "Impossibile salvare la bozza della fattura",
      saveFailedHint:
        "I dati sono ancora nel modulo. Controllali e salva di nuovo la bozza.",
      viewButton: "Visualizza Fattura",
    },
  },
  update: {
    title: "Modifica bozza",
    titleShort: "Modifica",
    description:
      "Cambia cliente, date, righe o note prima di inviare la fattura.",
    submit: "Salva modifiche",
    notFound: "Questa fattura non esiste.",
    onlyDrafts:
      "Questa fattura è già emessa. Annullala o crea una nota di credito per correggerla.",
    invoiceId: { label: "Fattura", description: "La bozza da modificare" },
    linesDescription:
      "L'elenco completo delle righe. Una riga con id viene modificata, senza id viene aggiunta, una mancante viene eliminata.",
    success: {
      title: "Bozza salvata",
      description: "La fattura mostra le tue modifiche.",
    },
  },
  companyId: {
    label: "Azienda",
    description: "Azienda che emette la fattura",
    placeholder: "Inserisci l’ID azienda",
  },
  partnerId: {
    label: "Cliente",
    description:
      "Scegli il cliente dai tuoi contatti. Verranno copiati il nome, l'indirizzo email e i termini di pagamento.",
  },
  paymentTermsId: {
    label: "Termini di pagamento",
    description:
      "Rate e sconto per pagamento anticipato. Lasci vuoto per usare i termini del cliente.",
  },
  customerId: {
    label: "Account cliente (registrato online)",
    description: "Cerca un cliente per nome.",
    placeholder: "Inserisci l’ID cliente",
  },
  dueDate: {
    label: "Data di scadenza",
    description:
      "Lascia vuoto per usare i termini di pagamento del cliente, oppure 30 giorni se non ne ha.",
    placeholder: "Scegli la data di scadenza",
  },
  currency: {
    code: "{{code}}",
    label: "Valuta",
    description: "Moneta di fatturazione",
    placeholder: "Valuta aziendale",
  },
  notes: {
    label: "Osservazioni",
    description: "Note opzionali visibili sulla fattura",
    placeholder: "ad es. Termini di pagamento: 30 giorni",
  },
  supplyDate: {
    label: "Data di consegna",
    description:
      "Giorno di consegna dei beni o di esecuzione del servizio. Di default la data di emissione.",
  },
  vatTreatment: {
    label: "Trattamento IVA",
    description:
      "IVA nazionale, inversione contabile o esenzione. Inversione contabile e cessioni UE richiedono la partita IVA del cliente.",
    options: {
      DOMESTIC: "Vendita nazionale con IVA",
      REVERSE_CHARGE_DOMESTIC: "Inversione contabile nazionale",
      EU_SERVICES_REVERSE_CHARGE:
        "Servizi a un’impresa UE (inversione contabile)",
      EU_GOODS_EXEMPT: "Beni a un’impresa UE (esente)",
      EU_TRIANGULAR: "Operazione triangolare intra-UE (operatore intermedio)",
      EXPORT_EXEMPT: "Esportazione fuori UE (esente)",
      SERVICES_OUTSIDE_EU:
        "Servizi a clienti fuori UE (senza IVA del venditore)",
      EXEMPT: "Operazione esente IVA",
    },
  },
};
