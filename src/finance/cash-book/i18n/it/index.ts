import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Registro di cassa",
  description: "Il contante in cassa, con ogni entrata e uscita.",
  tillDutyTitle: "Per aziende senza cassa elettronica",
  tillDuty:
    "Dal {{date}} ti serve una cassa elettronica con dispositivo di sicurezza certificato (TSE) se fatturi più di {{turnover}} l'anno e ne incassi almeno {{cash}} in contanti. Questo libro cassa non la sostituisce.",
  company: "Azienda",
  desk: "Nome della cassa",
  deskHelp: "Per esempio NEGOZIO. Il nome compare su ogni ricevuta di cassa.",
  deskFormat:
    "Solo lettere senza accenti, cifre e trattini, al massimo 24 caratteri e senza spazi.",
  desks: "Casse",
  currency: "Valuta della cassa",
  account: "Codice del conto contabile",
  cashAccount: "Conto cassa",
  counterAccount: "Registrato su",
  openedOn: "Data di apertura",
  openingAmount: "Saldo iniziale",
  balance: "Contante in cassa",
  balanceAfter: "Saldo dopo la registrazione",
  vouchers: "Giustificativi",
  voucher: "Giustificativo di cassa",
  page: "Pagina",
  previous: "Pagina precedente",
  next: "Pagina successiva",
  number: "Numero del giustificativo",
  date: "Data",
  recordedAt: "Registrato il (UTC)",
  amount: "Importo",
  reason: "Per cosa",
  counterparty: "Da chi o a chi",
  evidence: "Numero della ricevuta",
  evidenceHelp: "Il numero sulla ricevuta. Ogni ricevuta vale una volta sola.",
  countEvidence: "Ricevuta del conteggio",
  accountant: "Controllato da",
  acceptedOn: "Controllato il",
  acceptance: "Prova, per esempio un foglio firmato",
  acceptanceTitle: "Un’altra persona ha controllato la conta",
  relationship: "Contratto o ordine",
  relationshipHelp:
    "Usa lo stesso riferimento per tutti i pagamenti parziali relativi allo stesso contratto o obbligazione, anche se cambiano cassa e valuta.",
  relationshipTotal: "Importo totale concordato (EUR)",
  relationshipTotalHelp:
    "Indica l’intero importo dovuto, comprese le rate e gli importi gestiti fuori da questo registro.",
  statutoryAmount: "Importo considerato per il limite (EUR)",
  statutoryRule: "Norma sul limite al contante",
  statutoryRateDate: "Data del tasso di cambio ufficiale",
  statutoryQuote: "Unità di valuta della cassa per EUR",
  document: "Numero della fattura",
  documentHelp:
    "Indica la fattura del cliente per un incasso o quella del fornitore per un’uscita. Per operazioni senza fattura, lascia il campo vuoto.",
  fiscalReceipt: "Identificativo della ricevuta fiscale esterna",
  fiscalHelp:
    "Indica l’identificativo della ricevuta già emessa. È obbligatorio per incassi su fatture e accrediti a un conto di ricavo.",
  journal: "Registrazione contabile",
  postedBy: "Registrato da",
  record: "Registra un movimento di cassa",
  recordDescription: "Annoti il contante ricevuto o pagato.",
  openHelp:
    "Conta i contanti e scrivi quanto c’è in cassa. È ancora vuota? Scrivi 0.",
  confirm: "Ho contato il contante e l’importo è giusto.",
  confirmVoucher: "Ho il giustificativo e l’importo è giusto.",
  saved: "Movimento di cassa salvato",
  opened: "La cassa {{desk}} è aperta",
  replayed: "Già registrato",
  emptyDesks: "Nessuna cassa",
  emptyVouchers: "Nessun giustificativo per questa cassa",
  chooseAccount: "Scegli un conto",
  review: "Controlla il giustificativo",
  submit: "Conferma e contabilizza",
  actions: {
    open: "Apri cassa",
    in: "Entrata di cassa",
    out: "Uscita di cassa",
  },
  errors: {
    unauthorized: "Accedi per aprire il registro di cassa.",
    validation: "Controlla data, valuta, importo e documenti richiesti.",
    forbidden:
      "Il registro è riservato ai titolari, agli amministratori e ai contabili attivi di questa azienda.",
    server: "Non è stato possibile completare l’operazione di cassa.",
    unknown: "Il registro di cassa ha restituito un risultato imprevisto.",
    conflict: "Il movimento è incompatibile con una scrittura esistente.",
    network:
      "Connessione non riuscita. Riprova con lo stesso riferimento del giustificativo.",
    notFound: "Nessuna cassa trovata per questa azienda e valuta.",
    unsaved: "Il movimento contiene modifiche non salvate.",
    duplicate:
      "Il riferimento o la cassa è già stato registrato con dati diversi.",
    chronology:
      "Usa la data dell’ultimo giustificativo, quella di apertura o una data successiva.",
    period:
      "Apri il periodo contabile della data scelta prima di registrare il movimento.",
    balance: "In cassa ci sono solo {{amount}}.",
    account:
      "Scegli un conto attivo e movimentabile del tipo richiesto per questa azienda.",
    accountInUse:
      "Il conto è già assegnato a un’altra cassa. Scegli un conto dedicato.",
    carry:
      "Nei tuoi libri risultano {{books}} in contanti fino a quel giorno, tu hai contato {{counted}}. Riconta oppure registra prima i pagamenti che mancano.",
    carryLater:
      "Questo conto cassa ha già registrazioni da quel giorno in poi o in un’altra valuta. Scegli un giorno successivo o un altro conto cassa.",
    acceptance:
      "Indica chi ha controllato la conta, in che giorno e con quale prova. Oppure lascia vuoti i tre campi.",
    rule: "Manca il cambio ufficiale di questo giorno, quindi il pagamento non si può registrare.",
    limit:
      "Per ogni operazione sono ammessi al massimo {{amount}} in contanti. Questo pagamento li supera, oppure prima era indicato un altro totale.",
    document:
      "Questo pagamento non corrisponde alla fattura. Scegli una fattura fornitore approvata e paga esattamente il residuo, oppure una fattura cliente aperta e incassa al massimo il residuo.",
    fiscal:
      "Prima di contabilizzare, inserisci l’identificativo della ricevuta fiscale emessa per il pagamento.",
    posting:
      "Non è stato possibile contabilizzare. Controlla conti, periodo e tasso di cambio.",
    wholeAmount:
      "Indica l’importo totale dell’operazione. Il limite al contante dipende da questo.",
  },
  emptyDesksHint:
    "Conta il contante e apri la cassa con quell'importo. Poi registra qui ogni pagamento.",
  actionQuestion: "Che cosa vuoi registrare?",
  noCashAccount:
    "Ogni cassa ha bisogno di un proprio conto cassa nei libri, e i tuoi sono già occupati.",
  addCashAccount: "Crea un conto cassa",
  whichDesk: "Cassa",
  chooseDesk: "Scegli una cassa",
  payment: "Pagamento",
  openingSection: "Cassa",
  wholeAmount: "È l'intero importo dell'operazione, senza rate",
  wholeHint:
    "Per ogni operazione sono ammessi al massimo {{amount}} in contanti. Contano anche le parti pagate in altro modo.",
  confirmFiscal:
    "Ho il giustificativo e l’importo è giusto. Se serve una ricevuta eKasa, è già stata emessa.",
  cashLimit: "Limite di contante per operazione (EUR)",
  bill: "Fattura fornitore",
  invoice: "Fattura cliente",
};
