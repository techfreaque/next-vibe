import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    openRepaymentsByEmployee: "Da rimborsare per dipendente",
    openRepaymentsTotal: "Da rimborsare ai dipendenti",
  },
  category: "Spese e trasferte",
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
      openRepayments: "Da rimborsare",
      all: "Tutte le note",
      mine: "Le mie note",
      toApprove: "In attesa di te",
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
        "Chi ha anticipato il denaro? Lascia vuoto il campo se la nota è a tuo nome.",
      placeholder: "Scegli un dipendente",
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
    openAmount: "Rimborso dovuto",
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
      "Apri una nota spese a tuo nome. Se sei titolare, amministratore o contabile, puoi aprirla per un dipendente.",
    success: {
      title: "Nota creata",
      description: "Aggiungi le spese e allega i giustificativi.",
    },
    widget: {
      send: "Invia per approvazione",
      receiptRequired: "Aggiungi una foto o un PDF della ricevuta.",
      forWhom: "Chi ha pagato?",
      forMe: "Io",
      receipt: "Ricevuta",
      more: "Altro",
      titleHelp: "Scrivi per cosa hai pagato.",
      amountHelp: "Inserisci un importo di almeno 0,01.",
      taxHelp: "Inserisci un’aliquota tra 0 e 100%.",
      receiptTooLarge: "Scegli un file più piccolo.",
      receiptUnreadable: "Scegli una foto leggibile o un PDF.",
      savedAmount: "Bozza da {{amount}} salvata",
      trip: "Trasferta",
      saveReceipt: "Salva la ricevuta",
      savedForTrip:
        "La ricevuta è salvata con la trasferta. Viene rimborsata insieme alla diaria quando liquidi la trasferta.",
      savedReady:
        "La ricevuta è allegata. Ora puoi inviare la spesa per l’approvazione.",
      savedNeedsAmount:
        "La ricevuta è allegata. Aggiungi l’importo prima di inviare la spesa.",
      savedNeedsReceipt: "Allega la ricevuta prima di inviare la spesa.",
      submit: "Salva bozza",
      tripTitle: "Aggiungi una ricevuta alla trasferta",
    },
  },
  list: {
    title: "Note spese",
    titleShort: "Note spese",
    description:
      "Consulta le tue note spese, quelle da approvare e quelle da registrare o rimborsare.",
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
    description: "Modifica il titolo o la valuta finché la nota è in bozza.",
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
      "Aggiungi un giustificativo e indica la data, la descrizione, l’importo lordo, l’aliquota IVA e chi ha pagato.",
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
    description: "Elimina una voce da una nota in bozza o respinta.",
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
      "Invia la nota al tuo responsabile. Le voci restano bloccate fino all’approvazione o al rifiuto.",
    success: {
      title: "Nota inviata",
      description: "La tua spesa attende l’approvazione.",
    },
    widget: {
      consequence:
        "Invia la spesa per la verifica. Se ti viene restituita, potrai modificarla.",
      submit: "Invia",
    },
  },
  approve: {
    title: "Approva nota",
    titleShort: "Approva",
    description:
      "Approva una nota inviata se sei il responsabile del dipendente, titolare o amministratore. Nessuno può approvare la propria nota.",
    success: {
      title: "Nota approvata",
      description: "Ora la contabilità può registrarla.",
    },
    widget: {
      approvedFor: "Approvati {{amount}} per {{name}}.",
      consequence:
        "Gli importi sono confermati. Il passo successivo è la registrazione in contabilità.",
      submit: "Approva",
    },
  },
  refuse: {
    title: "Rifiuta nota",
    titleShort: "Rifiuta",
    description:
      "Restituisci la nota al dipendente e indica il motivo. Potrà correggerla e inviarla di nuovo.",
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
      "Contabilizza una nota approvata. Registra costi e IVA detraibile in dare, debito verso il dipendente e carta aziendale in avere.",
    success: {
      title: "Nota registrata",
      description: "La scrittura contabile è stata registrata.",
    },
    widget: {
      consequence:
        "Viene registrata una scrittura in pareggio. Le voci pagate dal dipendente diventano un debito verso di lui.",
      companyPaidHint:
        "L’azienda ha pagato alcune spese. Seleziona il conto della carta, della banca o della cassa.",
      submit: "Registra",
    },
  },
  reimburse: {
    title: "Rimborsa dipendente",
    titleShort: "Rimborsa",
    description:
      "Rimborsa il dipendente e salda il debito con un pagamento dal conto bancario.",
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
      "Annulla una nota che non hai ancora registrato. Se è già registrata, correggila con uno storno.",
    success: {
      title: "Nota annullata",
      description: "La nota resta nell'elenco come annullata.",
    },
    widget: {
      consequence: "La nota viene chiusa senza alcuna registrazione.",
      submit: "Annulla nota",
    },
  },
  repayment: {
    mark: "Segna come pagato",
    explain:
      "Segna l’importo dopo averlo pagato. Verrà salvata la data. Puoi registrare il pagamento nei libri contabili a parte.",
    marked: "Segnato come pagato",
    markedDescription: "Il pagamento è stato annotato.",
    markedAmount: "Il pagamento di {{amount}} a {{name}} è stato annotato.",
    changed:
      "L’importo da rimborsare è cambiato. Riapri l’elenco e controlla il nuovo importo.",
    book: "Registra il pagamento nei libri contabili",
  },
  widget: {
    unnamedApprover:
      "Una persona autorizzata può verificare questa spesa. Chiedi in azienda chi approva le spese.",
    approvers: "Chi può approvare la spesa?",
    approverNames: "Possono approvarla: {{names}}.",
    noApprover:
      "Nessun’altra persona può ancora approvare questa spesa. Chiedi all’azienda di autorizzare qualcun altro.",
    manageApprovers: "Gestisci gli accessi aziendali",
    approvalQueue:
      "Qui trovi le spese che puoi approvare. Le tue sono in «{{mine}}».",
    back: "Indietro",
    loading: "Caricamento note spese…",
    retry: "Riprova",
    noCompany: "Prima crea un’azienda o unisciti a una.",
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
    emptyHint: "Apri una nota, allega i giustificativi e inviala.",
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
    noLines: "Ancora nessuna spesa. Aggiungi il primo giustificativo.",
    noValue: "Non impostato",
    colDate: "Data",
    colDescription: "Descrizione",
    colAccount: "Conto",
    colPaidBy: "Pagato da",
    colTax: "IVA",
    colAmount: "Importo",
    refusedTitle: "Rifiutata",
    receiptsMissing:
      "Allega almeno un giustificativo prima di inviare la nota.",
    blocked: "Questo passaggio al momento non è possibile per questa nota.",
  },
  errors: {
    validation: {
      title: "Controlla i dati",
      description: "Alcuni campi mancano o non sono validi.",
    },
    network: {
      title: "Problema di connessione",
      description: "Impossibile raggiungere il server. Riprova.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per gestire le note spese.",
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
      description: "Si è verificato un problema da parte nostra. Riprova.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Si è verificato un errore imprevisto. Riprova.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Salva o annulla prima le modifiche.",
    },
    conflict: {
      title: "Al momento non possibile",
      description:
        "La nota è cambiata nel frattempo. Ricarica la pagina e riprova.",
    },
    notSelfService: "Puoi gestire solo le tue note spese.",
    selfApproval: "Non puoi approvare o respingere la tua nota spese.",
    notApprover:
      "Solo il responsabile del dipendente, un titolare o un amministratore può decidere su questa nota.",
    notFinance: "Operazione riservata a titolari, amministratori e contabili.",
    wrongStatus:
      "La nota è nello stato {{status}}. Questo passaggio al momento non è possibile.",
    notEditable:
      "Le voci sono modificabili solo se la nota è in bozza o rifiutata.",
    noLines: "Aggiungi prima almeno una spesa.",
    receiptMissing: "Allega almeno un giustificativo prima di inviare la nota.",
    refuseReason: "Indica perché respingi la nota.",
    noEmployee:
      "Scegli il dipendente che ha anticipato il denaro. Per le tue spese, un amministratore deve collegare il tuo account in «Dipendenti».",
    employeeInvalid: "Questo dipendente non lavora per l'azienda.",
    accountInvalid: "Scegli un conto di costo attivo di questa azienda.",
    dimensionInvalid: "Scegli una dimensione attiva di questa azienda.",
    projectInvalid: "Scegli un progetto di questa azienda.",
    lineNotFound: "Questa voce non fa parte della nota.",
    companyPaidAccountRequired:
      "L’azienda ha pagato alcune spese. Scegli il conto della carta, della banca o della cassa usato per pagarle.",
    companyPaidAccountInvalid:
      "Scegli un conto bancario, di cassa o di debito a breve termine di questa azienda.",
    employeePayableMissing:
      'Manca il conto dei debiti verso dipendenti. Creare un conto di passività con il sottotipo "Manca il conto per i debiti verso i dipendenti. Crea un conto passivo con il sottotipo «Debiti verso dipendenti per note spese» (EMPLOYEE_PAYABLE) o assegna il sottotipo a un conto esistente." (EMPLOYEE_PAYABLE) o assegnarlo a un conto esistente.',
    postingReversed:
      "La registrazione di questa nota spese è stata stornata. Registrala di nuovo prima di pagarla.",
    paidBeforePosting:
      "La data di pagamento è precedente alla data di registrazione {{date}}. Scegli il {{date}} o una data successiva.",
    periodClosed:
      "Non c’è un periodo contabile aperto per il {{date}}. Apri il periodo o scegli un’altra data.",
    posting:
      "Impossibile registrare la scrittura. Controlla i conti e, se usi una valuta estera, il tasso di cambio.",
    nothingToReimburse:
      "Niente da rimborsare: l'azienda ha pagato tutte le voci.",
    bankAccountInvalid:
      "Scegli un conto bancario o di cassa attivo di questa azienda.",
    tripCurrency:
      "Le ricevute di questa trasferta sono in {{currency}}. Inserisci l’importo addebitato in {{currency}}.",
  },
  trip: {
    belongs: "Ricevute della trasferta a {{destination}}",
    sentTogether:
      "Restano qui finché la trasferta non è liquidata. Poi si aggiunge la diaria e parte tutto insieme.",
    open: "Apri la trasferta",
    back: "Torna alla trasferta",
    perDiem: "Diaria della trasferta",
    mileage: "Rimborso chilometrico per l’auto propria",
  },
};
