import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Registro di cassa",
  description: "Il contante in cassa, con ogni entrata e uscita.",
  company: "Azienda",
  desk: "Nome breve della cassa",
  deskHelp:
    "Usa fino a 24 lettere, cifre o trattini. Ogni cassa ha una numerazione distinta per valuta.",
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
  evidenceHelp:
    "Per aprire la cassa, indica il riferimento della conta. Per ogni pagamento, indica un riferimento univoco al relativo giustificativo.",
  accountant: "Commercialista esterno che ha approvato l’apertura",
  acceptedOn: "Data di approvazione",
  acceptance: "Riferimento dell’approvazione esterna",
  acceptanceTitle: "Approvazione del commercialista esterno",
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
    "Inserisci il contante contato all’inizio della data scelta. Deve corrispondere al saldo precedente del conto dedicato. Per una cassa vuota inserisci zero.",
  confirm:
    "Ho verificato la conta di cassa e registrato l’approvazione del commercialista esterno.",
  confirmVoucher:
    "Ho verificato i giustificativi e l’intero importo pattuito. Il pagamento e l’operazione sottostante sono avvenuti in Slovacchia. L’eventuale ricevuta fiscale obbligatoria è già stata emessa.",
  saved: "Movimento di cassa salvato",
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
    balance: "Il pagamento porterebbe il saldo della cassa sotto zero.",
    account:
      "Scegli un conto attivo e movimentabile del tipo richiesto per questa azienda.",
    accountInUse:
      "Il conto è già assegnato a un’altra cassa. Scegli un conto dedicato.",
    carry:
      "La conta deve coincidere con il saldo precedente all’apertura. Risolvi prima le scritture dalla data di apertura in poi e quelle in altra valuta.",
    acceptance:
      "Registra il nome del commercialista esterno, la data e il riferimento all’approvazione.",
    rule: "Mancano una norma verificata o un tasso di cambio ufficiale per questo pagamento. La contabilizzazione è bloccata.",
    limit:
      "Il totale dell’accordo o dei pagamenti supera il limite, oppure l’importo totale dichiarato è cambiato.",
    document:
      "Controlla fattura, valuta, saldo e conto clienti o fornitori. In valuta funzionale sono consentiti gli incassi parziali e i pagamenti integrali ai fornitori.",
    fiscal:
      "Prima di contabilizzare, inserisci l’identificativo della ricevuta fiscale emessa per il pagamento.",
    posting:
      "Non è stato possibile contabilizzare. Controlla conti, periodo e tasso di cambio.",
  },
  emptyDesksHint:
    "Conta il contante e apri la cassa con quell'importo. Poi registra qui ogni pagamento.",
  whichDesk: "Cassa",
  payment: "Pagamento",
  openingSection: "Cassa",
  moreSection: "Riguarda una fattura",
  wholeAmount: "È l'intero importo dell'operazione, senza rate",
  wholeHint:
    "Il limite al contante conta tutto ciò che è concordato con la stessa parte, anche se pagato in altro modo.",
};
