import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Note spese",
  tags: {
    expenses: "Note spese",
  },
  enums: {
    reportStatus: {
      draft: "Bozza",
      submitted: "Inviata",
      approved: "Approvata",
      refused: "Rifiutata",
      posted: "Registrata",
      paid: "Rimborsata",
      cancelled: "Annullata",
    },
    paidBy: {
      employee: "Dipendente (da rimborsare)",
      company: "Azienda",
    },
    reportScope: {
      all: "Tutte le note",
      mine: "Le mie note",
      toApprove: "Da approvare",
      toPost: "Da registrare",
      toReimburse: "Da rimborsare",
    },
  },
  fields: {
    companyId: {
      label: "Azienda",
      description: "L'azienda a cui appartengono le note spese.",
    },
    reportId: {
      label: "Nota spese",
      description: "La nota spese da aprire.",
    },
    lineId: {
      label: "Voce di spesa",
      description: "La voce da eliminare.",
    },
    employeeId: {
      label: "Dipendente",
      description:
        "Chi ha sostenuto la spesa. Lasciare vuoto per intestare la nota a sé stessi.",
      placeholder: "Selezionare un dipendente",
    },
    employeeFilter: {
      description: "Solo le note di questo dipendente.",
    },
    title: {
      label: "Titolo",
      description: "Motivo delle spese, ad esempio una trasferta o un mese.",
      placeholder: "Fiera di Milano, marzo",
    },
    currency: {
      label: "Valuta",
      description:
        "Valuta dei giustificativi. Se non indicata, si usa quella dell'azienda.",
      placeholder: "Valuta dell'azienda",
    },
    expenseDate: {
      label: "Data",
      description: "Data riportata sul giustificativo.",
    },
    description: {
      label: "Descrizione",
      description:
        "Cosa è stato acquistato, ad esempio il biglietto del treno Roma-Milano.",
      placeholder: "Biglietto treno Roma-Milano",
    },
    merchant: {
      label: "Esercente",
      description: "Chi è stato pagato: negozio, compagnia aerea o ristorante.",
      placeholder: "Trenitalia",
    },
    accountId: {
      label: "Conto di costo",
      description:
        "Conto su cui imputare il costo (viaggi, vitto, ufficio). Vuoto = spese generali.",
      placeholder: "Selezionare un conto di costo",
    },
    amount: {
      label: "Importo (lordo)",
      description: "Totale del giustificativo, IVA inclusa.",
    },
    taxRate: {
      label: "Aliquota IVA %",
      description:
        "Aliquota IVA indicata sul giustificativo, ad esempio 22 o 10. 0 se assente.",
    },
    paidBy: {
      label: "Pagato da",
      description:
        "Dipendente = anticipato di tasca propria e poi rimborsato. Azienda = pagato con la carta aziendale o in contanti.",
    },
    dimensionId: {
      label: "Centro di costo o progetto",
      description: "Dimensione analitica a cui attribuire il costo.",
      placeholder: "Selezionare una dimensione",
    },
    projectId: {
      label: "Progetto",
      description: "Progetto a cui addebitare il costo.",
    },
    refusedReason: {
      label: "Motivo",
      description: "Perché la nota torna al dipendente.",
      placeholder: "Manca la ricevuta dell'hotel.",
    },
    postingDate: {
      label: "Data di registrazione",
      description: "Data della scrittura contabile. Se non indicata, oggi.",
    },
    companyPaidAccountId: {
      label: "Conto di pagamento",
      description:
        "Conto della carta aziendale, banca o cassa da cui sono state pagate le voci a carico dell'azienda.",
      placeholder: "Selezionare la carta o il conto bancario",
    },
    bankAccountId: {
      label: "Paga da",
      description:
        "Conto bancario o cassa da cui escono i soldi. Vuoto = banca principale.",
      placeholder: "Selezionare un conto bancario",
    },
    paidAt: {
      label: "Data di pagamento",
      description: "Data del rimborso al dipendente. Se non indicata, oggi.",
    },
    scope: {
      label: "Vista",
      description: "Quali note mostrare.",
    },
    status: {
      label: "Stato",
      description: "Solo le note in questo stato.",
    },
    search: {
      label: "Cerca",
      description: "Numero, titolo o dipendente.",
      placeholder: "Cerca per numero, titolo o dipendente",
    },
    page: {
      label: "Pagina",
      description: "Pagina dell'elenco.",
    },
    pageSize: {
      label: "Per pagina",
      description: "Note per pagina.",
    },
  },
  response: {
    id: "ID",
    count: "Note",
    currentPage: "Pagina",
    pageSizeApplied: "Per pagina",
    pageCount: "Pagine",
    selectedCompanyId: "Azienda",
    canCreate: "Può creare una nota spese",
    canRecordBills: "Può registrare fatture fornitori",
    canManageEmployees: "Può gestire i dipendenti",
    canWrite: "Può modificare",
    reportNumber: "Numero",
    title: "Titolo",
    employeeName: "Dipendente",
    status: "Stato",
    currency: "Valuta",
    total: "Totale",
    taxAmount: "IVA",
    netAmount: "Imponibile",
    reimbursableTotal: "Da rimborsare",
    companyPaidTotal: "Pagato dall'azienda",
    firstExpenseDate: "Data",
    lineCount: "Voci",
    submittedAt: "Inviata il",
    approvedAt: "Approvata il",
    refusedReason: "Motivo del rifiuto",
    journalEntryNumber: "Scrittura contabile",
    postedAt: "Registrata il",
    paymentJournalEntryNumber: "Scrittura di pagamento",
    paidAt: "Rimborsata il",
    createdAt: "Creata il",
    receiptCount: "Giustificativi",
    receiptsRequired: "Giustificativi obbligatori",
    lines: "Voci di spesa",
    report: "Nota spese",
    canEdit: "Può modificare",
    canSubmit: "Può inviare",
    canDecide: "Può decidere",
    canPost: "Può registrare",
    canReimburse: "Può rimborsare",
    canCancel: "Può annullare",
  },
  create: {
    title: "Nuova nota spese",
    titleShort: "Nuova nota",
    description:
      "Aprire una nota spese per sé o, come titolare, amministratore o contabile, per un dipendente.",
    success: {
      title: "Nota creata",
      description: "Ora aggiungere le spese e allegare i giustificativi.",
    },
    widget: {
      submit: "Crea nota",
      selfHint:
        "Lasciare vuoto il dipendente per intestare la nota a sé stessi. L'account deve essere collegato a un dipendente.",
    },
  },
  list: {
    title: "Note spese",
    titleShort: "Note spese",
    description:
      "Note spese per stato: le proprie, quelle in attesa di approvazione e quelle da registrare o rimborsare.",
    success: {
      title: "Note caricate",
      description: "Le note spese sono visualizzate.",
    },
  },
  get: {
    title: "Nota spese",
    titleShort: "Nota",
    description:
      "Una nota spese con voci, giustificativi, approvazione e scritture contabili.",
    success: {
      title: "Nota caricata",
      description: "La nota spese è visualizzata.",
    },
  },
  update: {
    title: "Modifica nota spese",
    titleShort: "Modifica",
    description: "Modificare titolo o valuta finché la nota è in bozza.",
    success: {
      title: "Nota salvata",
      description: "Le modifiche sono state salvate.",
    },
    widget: {
      submit: "Salva",
    },
  },
  lineAdd: {
    title: "Aggiungi spesa",
    titleShort: "Aggiungi spesa",
    description:
      "Aggiungere un giustificativo alla nota: data, descrizione, importo lordo, aliquota IVA e chi ha pagato.",
    success: {
      title: "Spesa aggiunta",
      description: "I totali della nota sono aggiornati.",
    },
    widget: {
      submit: "Aggiungi spesa",
    },
  },
  lineRemove: {
    title: "Elimina spesa",
    titleShort: "Elimina",
    description: "Eliminare una voce da una nota in bozza o rifiutata.",
    success: {
      title: "Spesa eliminata",
      description: "I totali della nota sono aggiornati.",
    },
    widget: {
      chooseExpense: "Apri la nota spese e scegli la voce da rimuovere.",
      consequence: "La voce viene eliminata e i totali ricalcolati.",
      submit: "Elimina voce",
    },
  },
  submit: {
    title: "Invia per approvazione",
    titleShort: "Invia",
    description:
      "Inviare la nota al responsabile. Le voci restano bloccate fino all'approvazione o al rifiuto.",
    success: {
      title: "Nota inviata",
      description: "Il responsabile la trova in Da approvare.",
    },
    widget: {
      consequence:
        "La nota passa al responsabile. Le voci non sono modificabili finché non viene rifiutata.",
      submit: "Invia",
    },
  },
  approve: {
    title: "Approva nota",
    titleShort: "Approva",
    description:
      "Approvare una nota inviata. Può farlo solo il responsabile del dipendente, un titolare o un amministratore, mai il dipendente stesso.",
    success: {
      title: "Nota approvata",
      description: "Ora la contabilità può registrarla.",
    },
    widget: {
      consequence:
        "Gli importi sono confermati. Il passo successivo è la registrazione in contabilità.",
      submit: "Approva",
    },
  },
  refuse: {
    title: "Rifiuta nota",
    titleShort: "Rifiuta",
    description:
      "Restituire una nota inviata al dipendente con un motivo. Il dipendente può correggerla e inviarla di nuovo.",
    success: {
      title: "Nota rifiutata",
      description: "Il dipendente vede il motivo e può correggere la nota.",
    },
    widget: {
      consequence: "La nota torna al dipendente con il motivo indicato.",
      submit: "Rifiuta",
    },
  },
  post: {
    title: "Registra in contabilità",
    titleShort: "Registra",
    description:
      "Contabilizzare una nota approvata: costi e IVA detraibile in dare, dipendente e carta aziendale in avere.",
    success: {
      title: "Nota registrata",
      description: "La scrittura contabile è stata registrata.",
    },
    widget: {
      consequence:
        "Viene registrata una scrittura in pareggio. Le voci pagate dal dipendente diventano un debito verso di lui.",
      companyPaidHint:
        "Alcune voci sono state pagate dall'azienda. Selezionare il conto della carta, della banca o della cassa.",
      submit: "Registra",
    },
  },
  reimburse: {
    title: "Rimborsa dipendente",
    titleShort: "Rimborsa",
    description:
      "Rimborsare il dipendente: il debito verso di lui viene chiuso con la banca.",
    success: {
      title: "Dipendente rimborsato",
      description: "La nota è chiusa.",
    },
    widget: {
      consequence:
        "Registra debito verso dipendente a banca per l'importo da rimborsare e chiude la nota.",
      submit: "Rimborsa",
    },
  },
  cancel: {
    title: "Annulla nota",
    titleShort: "Annulla",
    description:
      "Annullare una nota non ancora registrata. Una nota registrata si corregge con uno storno.",
    success: {
      title: "Nota annullata",
      description: "La nota resta nell'elenco come annullata.",
    },
    widget: {
      consequence: "La nota viene chiusa senza alcuna registrazione.",
      submit: "Annulla nota",
    },
  },
  widget: {
    back: "Indietro",
    loading: "Caricamento note spese…",
    retry: "Riprova",
    noCompany: "Prima creare un'azienda o unirsi a una.",
    newReport: "Nuova nota",
    allReports: "Tutte le note",
    openReport: "Apri nota",
    empty: "Ancora nessuna nota spese.",
    reimbursementTitle: "Rimborsi ai dipendenti",
    useBillsHint:
      "Registra ricevute e fatture degli acquisti aziendali in Fatture fornitori.",
    addEmployeeHint:
      "Aggiungi un dipendente attivo prima di presentare una richiesta di rimborso.",
    linkEmployeeHint:
      "Chiedi all’amministratore dell’azienda di collegare il tuo account a un dipendente attivo per poter presentare una richiesta.",
    recordBill: "Registra una fattura fornitore",
    openEmployees: "Apri Dipendenti",
    emptyHint: "Aprire una nota, aggiungere i giustificativi e inviarla.",
    nothingToApprove: "Nessuna nota in attesa di approvazione.",
    nothingToPost: "Nessuna nota approvata da registrare.",
    nothingToReimburse: "Nessun rimborso in sospeso.",
    select: "Apri nota",
    edit: "Modifica",
    addLine: "Aggiungi spesa",
    removeLine: "Elimina",
    submit: "Invia",
    approve: "Approva",
    refuse: "Rifiuta",
    post: "Registra",
    reimburse: "Rimborsa",
    cancel: "Annulla nota",
    openJournal: "Scrittura contabile",
    openPayment: "Scrittura di pagamento",
    openEmployee: "Dipendente",
    details: "Nota",
    amounts: "Importi",
    accounting: "Contabilità",
    noLines: "Ancora nessuna spesa. Aggiungere il primo giustificativo.",
    noValue: "Non impostato",
    colDate: "Data",
    colDescription: "Descrizione",
    colAccount: "Conto",
    colPaidBy: "Pagato da",
    colTax: "IVA",
    colAmount: "Importo",
    refusedTitle: "Rifiutata",
    receiptsMissing: "Allegare almeno un giustificativo prima dell'invio.",
    blocked: "Questo passaggio al momento non è possibile per questa nota.",
  },
  errors: {
    validation: {
      title: "Controllare i dati",
      description: "Alcuni campi mancano o non sono validi.",
    },
    network: {
      title: "Problema di connessione",
      description: "Impossibile raggiungere il server. Riprovare.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedere per lavorare con le note spese.",
    },
    forbidden: {
      title: "Operazione non consentita",
      description: "Il ruolo in azienda non lo consente.",
    },
    notFound: {
      title: "Non trovata",
      description:
        "Questa nota spese non esiste o non è visibile con questo account.",
    },
    server: {
      title: "Errore del server",
      description: "Si è verificato un problema da parte nostra. Riprovare.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Si è verificato un errore imprevisto. Riprovare.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Prima salvare o annullare le modifiche.",
    },
    conflict: {
      title: "Al momento non possibile",
      description:
        "La nota è stata modificata nel frattempo. Ricaricare e riprovare.",
    },
    notSelfService: "È possibile gestire solo le proprie note spese.",
    selfApproval:
      "Non è possibile approvare o rifiutare la propria nota spese.",
    notApprover:
      "Solo il responsabile del dipendente, un titolare o un amministratore può decidere su questa nota.",
    notFinance: "Operazione riservata a titolari, amministratori e contabili.",
    wrongStatus:
      "La nota è nello stato {{status}}. Questo passaggio al momento non è possibile.",
    notEditable:
      "Le voci sono modificabili solo se la nota è in bozza o rifiutata.",
    noLines: "Prima aggiungere almeno una spesa.",
    receiptMissing: "Allegare almeno un giustificativo prima dell'invio.",
    refuseReason: "Indicare il motivo del rifiuto.",
    noEmployee:
      "Scegliere il dipendente che ha sostenuto la spesa. Per le proprie spese, un amministratore deve collegare l'accesso in Dipendenti.",
    employeeInvalid: "Questo dipendente non lavora per l'azienda.",
    accountInvalid: "Selezionare un conto di costo attivo di questa azienda.",
    dimensionInvalid: "Selezionare una dimensione attiva di questa azienda.",
    projectInvalid: "Selezionare un progetto di questa azienda.",
    lineNotFound: "Questa voce non fa parte della nota.",
    companyPaidAccountRequired:
      "Alcune voci sono state pagate dall'azienda. Selezionare il conto della carta, della banca o della cassa usato per il pagamento.",
    companyPaidAccountInvalid:
      "Selezionare un conto bancario, di cassa o di debito a breve termine di questa azienda.",
    employeePayableMissing:
      'Manca il conto dei debiti verso dipendenti. Creare un conto di passività con il sottotipo "Debiti verso dipendenti per note spese" (EMPLOYEE_PAYABLE) o assegnarlo a un conto esistente.',
    postingReversed:
      "La registrazione di questa nota spese è stata stornata. Registrala di nuovo prima di pagarla.",
    paidBeforePosting:
      "La data di pagamento è precedente alla data di registrazione {{date}}. Scegli il {{date}} o una data successiva.",
    periodClosed:
      "Nessun periodo contabile aperto per il {{date}}. Aprire il periodo o scegliere un'altra data.",
    posting:
      "Impossibile registrare la scrittura contabile. Verificare i conti e, per la valuta estera, il tasso di cambio.",
    nothingToReimburse:
      "Niente da rimborsare: l'azienda ha pagato tutte le voci.",
    bankAccountInvalid:
      "Selezionare un conto bancario o di cassa attivo di questa azienda.",
  },
};
