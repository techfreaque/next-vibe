import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  checklist: {
    nothingHint:
      "Non c’è nulla da chiudere. Scelga un altro esercizio o inserisca prima le registrazioni mancanti.",
    nothingTitle: "Nessuna registrazione in questo esercizio",
    title: "Lista di controllo per la chiusura",
    next: "Passaggio successivo",
    steps: {
      calendar: "Attendi la fine dell’esercizio",
      periods: "Controlla i periodi dell’esercizio",
      opening: "Prepara il prossimo esercizio",
      ledger: "Controlla i libri contabili",
      setup: "Controlla la configurazione contabile",
      posting: "Verifica e registra la chiusura",
    },
    status: {
      done: "Fatto",
      todo: "Da fare",
      blocked: "Bloccato",
      later: "Più avanti",
    },
    actions: {
      periods: "Apri i periodi",
      journal: "Apri il libro giornale",
      balance: "Apri il bilancio di verifica",
      accounts: "Apri il piano dei conti",
    },
  },
  title: "Chiusura dell’esercizio",
  description:
    "Quadra l’esercizio e controlla le scritture di chiusura e di apertura.",
  tag: "Chiusura contabile",
  company: "Impresa",
  year: "Anno di inizio dell’esercizio",
  yearHelp: "Indica l’anno solare in cui è iniziato l’esercizio dell’impresa.",
  summary: "Quadratura prima della chiusura",
  range: "Esercizio",
  nextFrom: "Inizio del prossimo esercizio",
  currency: "Valuta funzionale",
  debit: "Dare",
  credit: "Avere",
  difference: "Differenza nel bilancio di verifica",
  beforeTax: "Risultato prima delle imposte",
  currentTax: "Imposta corrente contabilizzata",
  result: "Risultato dopo le imposte",
  retained: "Conti utili e perdite portati a nuovo",
  accounts: "Saldi dei conti prima della chiusura",
  account: "Conto",
  opening: "Saldo iniziale",
  closing: "Saldo prima della chiusura",
  plan: "Scritture di chiusura e di apertura",
  entry: "Scrittura",
  amount: "Importo",
  blocked: "Da risolvere prima della registrazione",
  token: "Riferimento dell’anteprima",
  missingAccounts: "Conto mancante",
  missingAccountsList:
    "Nel piano dei conti mancano: {{codes}}. Aggiungi questi conti dal piano del paese o riattivali, poi aggiorna l’anteprima.",
  pendingReview: {
    title: "In attesa della verifica del commercialista",
    message:
      "Nessun commercialista ha ancora verificato l’abbinamento dei conti per questo paese. Fai controllare ogni scrittura al tuo commercialista prima di registrare. Non è una chiusura certificata.",
  },
  receipt: "Registro delle scritture",
  postedAt: "Data di registrazione (UTC)",
  unavailable: "Non disponibile",
  preview: "Mostra anteprima",
  review: "Controlla e conferma",
  back: "Indietro",
  confirmTitle: "Registra chiusura e apertura",
  confirmDescription:
    "Registra le scritture verificate, blocca l’esercizio concluso e apri il successivo.",
  evidenceTitle: "Documenti contabili",
  evidenceDescription:
    "Indica un riferimento per ogni verifica. Registra le rettifiche necessarie prima di confermare.",
  assessedTax: "Imposta corrente calcolata",
  assessedTaxHelp:
    "Indica l’importo in valuta funzionale con il punto decimale. Inserisci zero solo se risulta dal calcolo.",
  confirm:
    "Ho verificato i documenti e le condizioni per chiudere i libri. Autorizzo le scritture e il blocco dell’esercizio.",
  posted: "Chiusura registrata",
  postedHelp:
    "L’esercizio è bloccato. I saldi da riportare risultano nelle scritture di apertura.",
  replayed: "Le scritture risultano già registrate",
  stage: {
    nominal: "Chiudi i conti di costi e ricavi",
    balance: "Chiudi i conti patrimoniali",
    result: "Trasferisci il risultato dell’esercizio",
    opening: "Apri il prossimo esercizio",
  },
  evidence: {
    eligibility: "Forma giuridica e condizioni di chiusura",
    reconciliation: "Riconciliazione dei partitari",
    fx: "Valutazione in valuta estera",
    depreciation: "Ammortamenti e svalutazioni",
    provisions: "Accantonamenti, ratei e risconti",
    stocktake: "Inventario e conferme dei saldi",
    tax: "Calcolo delle imposte sul reddito",
  },
  evidenceHelp: {
    eligibility:
      "Indica il documento che attesta la procedura in partita doppia supportata e l’assenza di approvazioni o depositi definitivi o rettificati.",
    reconciliation:
      "Indica la riconciliazione di clienti, fornitori, banca, cassa e altri partitari con il libro mastro.",
    fx: "Indica la valutazione di fine esercizio e le scritture o la verifica che esclude rettifiche.",
    depreciation:
      "Indica il controllo delle immobilizzazioni e le scritture di ammortamento o svalutazione.",
    provisions:
      "Indica i documenti per accantonamenti, ratei e risconti con le scritture di rettifica.",
    stocktake:
      "Indica i conteggi firmati, le conferme dei saldi e la risoluzione delle differenze.",
    tax: "Indica il calcolo dell’imposta corrente, l’esame della fiscalità differita e le scritture o la prova dell’importo zero.",
  },
  blockers: {
    profile:
      "Il profilo paese o l’esercizio non dispone di una procedura contabile verificata.",
    currency:
      "Manca la valuta funzionale o è diversa dalla valuta del profilo.",
    periods:
      "Servono periodi consecutivi, un ultimo periodo aperto e periodi precedenti idonei.",
    priorPeriods:
      "Un periodo precedente è ancora modificabile. Chiudilo definitivamente prima di riportarne i saldi.",
    openingPeriod:
      "Serve un periodo aperto e idoneo dal primo giorno del prossimo esercizio.",
    future: "Attendi la fine dell’esercizio.",
    amended:
      "È stato riaperto un periodo di chiusura o apertura. Esamina la modifica con il contabile.",
    drafts: "Registra o risolvi le bozze contabili dell’esercizio.",
    openingActivity:
      "Il periodo di apertura contiene scritture o un esercizio successivo è definitivo. Riconcilia l’apertura separatamente.",
    existingClose:
      "Il libro mastro contiene già scritture di chiusura o movimenti inattesi sui conti tecnici.",
    empty: "L’ambito selezionato non contiene scritture registrate.",
    valuations:
      "Una o più righe hanno una valutazione incoerente in valuta funzionale.",
    integrity:
      "Una scrittura è incompleta, sbilanciata o riferita a un’altra impresa o periodo.",
    unbalanced: "Il bilancio di verifica in valuta funzionale non quadra.",
    mapping:
      "Controlla i conti ordinari e di chiusura secondo il profilo paese.",
    priorNominal:
      "Sistema i saldi di apertura dei costi o ricavi di esercizi precedenti.",
    priorResult:
      "Sistema il saldo del risultato precedente in attesa di destinazione.",
    foreignOpening:
      "Per riportare i saldi aperti in valuta estera occorre conservare entrambe le valute.",
    precision: "Una riga supera la precisione o il limite del libro mastro.",
    taxPosting:
      "Riconcilia l’imposta corrente con il debito tributario prima della chiusura.",
  },
  errors: {
    unauthorized: "Accedi per verificare l’esercizio.",
    validation:
      "Completa tutti i riferimenti e conferma esplicitamente la registrazione.",
    forbidden:
      "Serve un ruolo attivo di titolare, amministratore o contabile dell’impresa.",
    server: "Impossibile completare l’operazione di chiusura.",
    unknown: "Si è verificato un errore imprevisto durante la chiusura.",
    conflict: "L’anteprima è cambiata. Aggiornala prima di confermare.",
    network: "Controlla la connessione e riprova.",
    notFound: "Esercizio non trovato.",
    unsaved: "Le modifiche ai riferimenti non sono ancora salvate.",
    blocked: "Risolvi le anomalie indicate nell’anteprima prima di registrare.",
    taxMismatch:
      "L’imposta calcolata è diversa da quella contabilizzata. Riconciliala e aggiorna l’anteprima.",
    final: "L’esercizio ha già un registro di chiusura immutabile.",
  },
};
