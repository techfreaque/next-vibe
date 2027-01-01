import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    travel: "trasferte",
    fleet: "auto aziendali",
    tax: "fisco",
  },
  enums: {
    status: {
      withdrawn: "Ritirata",
      requested: "In attesa di approvazione",
      approved: "Approvata",
      rejected: "Respinta",
      settled: "Rimborsata",
    },
    transport: {
      companyVehicle: "Auto aziendale",
      privateCar: "Auto propria",
      publicTransport: "Treno, autobus o aereo",
      other: "Altro",
    },
    decision: {
      approve: "Approva la trasferta",
      reject: "Respingi la trasferta",
    },
    tripPurpose: {
      business: "Lavoro",
      private: "Privato",
    },
    fuel: {
      petrol: "Benzina",
      diesel: "Diesel",
      hybrid: "Ibrida",
      plugInHybrid: "Ibrida plug-in",
      electric: "Elettrica",
      gas: "Gas (GPL, metano)",
    },
    issue: {
      gap: "Km mancanti tra due viaggi",
      overlap: "Due viaggi riportano gli stessi km",
      order: "Due viaggi sono nell'ordine sbagliato",
    },
    tripChange: {
      corrected: "Corretto",
      cancelled: "Annullato",
    },
    ownership: {
      bought: "Comprata",
      leased: "In leasing",
      rented: "A noleggio",
      private: "Privata",
    },
    distanceWay: {
      both: "Andata e ritorno",
      oneWay: "Solo andata, conta doppio",
    },
  },
  fields: {
    companyId: "Azienda",
    employeeId: "Dipendente in trasferta",
    employeeIdHelp: "Lascia vuoto per registrare la trasferta a tuo nome.",
    status: "Stato",
    purpose: "Motivo della trasferta",
    destination: "Destinazione",
    destinationCountry: "Paese di destinazione",
    destinationCountryHelp: "Codice di due lettere, ad esempio DE o SK.",
    departAt: "Partenza",
    returnAt: "Rientro",
    transport: "Mezzo di trasporto",
    vehicleId: "Auto",
    distanceKm: "Chilometri percorsi",
    breakfasts: "Colazioni offerte",
    lunches: "Pranzi offerti",
    dinners: "Cene offerte",
    mealsHelp: "I pasti pagati dall'azienda o dall'ospite riducono la diaria.",
    foreignDailyRate: "Diaria estera",
    foreignDailyRateHelp:
      "Importo per una giornata intera nel paese di destinazione secondo la tabella ufficiale. Obbligatorio per le trasferte all'estero.",
    advance: "Anticipo erogato",
    decision: "Decisione",
    note: "Nota",
    perDiemAccountId: "Conto per le diarie",
    mileageAccountId: "Conto per i rimborsi chilometrici",
    accountHelp:
      "Lascia vuoto e il conto lo sceglie il contabile in fase di registrazione.",
    orderNumber: "Trasferta",
    perDiem: "Diaria",
    mileage: "Rimborso chilometrico (auto privata)",
    total: "Totale",
    netDue: "Ancora da rimborsare al dipendente",
    expenseReport: "Nota spese",
    days: "Giorni",
    day: "Giorno",
    hours: "Ore",
    allowance: "Diaria",
    mealCut: "Riduzione per pasti",
    amount: "Importo",
    profileId: "Regole del paese",
    legalBasis: "Base normativa",
    currency: "Valuta",
    orders: "Trasferte",
    assetId: "Cespite in contabilità",
    plate: "Targa",
    fuel: "Alimentazione",
    powerKw: "Potenza (kW)",
    engineCc: "Cilindrata (cm³)",
    firstRegistration: "Prima immatricolazione",
    annualTaxBase: "Bollo annuo da tabella",
    annualTaxBaseHelp:
      "Importo annuo per questo motore secondo la tabella ufficiale, prima delle correzioni per età e alimentazione.",
    businessUseFrom: "Uso aziendale dal",
    businessUseTo: "Uso aziendale fino al",
    from: "Da",
    to: "A",
    driverEmployeeId: "Conducente",
    travelOrderId: "Trasferta",
    tripDate: "Data",
    odometerStart: "Km iniziali",
    odometerEnd: "Km finali",
    tripPurpose: "Tipo di viaggio",
    route: "Percorso",
    fuelLitres: "Carburante (litri)",
    fuelCost: "Costo carburante",
    km: "Km",
    trips: "Viaggi",
    businessKm: "Km di lavoro",
    privateKm: "Km privati",
    businessShare: "Quota aziendale",
    consumption: "Litri per 100 km",
    findings: "Controllo contachilometri",
    vehicleName: "Auto",
    taxYear: "Anno d'imposta",
    advancesPaid: "Acconti già versati",
    months: "Mesi di utilizzo",
    agePercent: "Correzione per età (%)",
    fuelPercent: "Correzione per alimentazione (%)",
    exempt: "Esente",
    missingBase: "Importo annuo mancante",
    tax: "Imposta",
    totalTax: "Imposta dell'anno",
    balance: "Da pagare",
    dueDate: "Scadenza",
    frequency: "Acconti l'anno prossimo",
    instalments: "Rate di acconto",
    number: "N.",
    savedAt: "Salvato",
    odometer: "Contachilometri",
    occasion: "Cliente o motivo",
    name: "Marca e modello",
    ownership: "Titolo",
    firstOdometer: "Contachilometri",
    firstOdometerHelp: "Il libro di bordo parte da qui.",
    firstOdometerOn: "Letto il",
    assetIdHelp: "Solo per un’auto comprata. Puoi collegarla anche dopo.",
    distanceWay: "I chilometri sono per",
  },
  frequency: {
    NONE: "Nessun acconto",
    QUARTERLY: "Trimestrale",
    MONTHLY: "Mensile",
  },
  list: {
    search: "Cerca per luogo, persona o numero",
    from: "In viaggio dal",
    to: "In viaggio fino al",
    title: "Trasferte",
    titleShort: "Trasferte",
    description:
      "Ogni trasferta con approvazione, diaria, rimborso chilometrico e liquidazione.",
    success: "Trasferte caricate",
    empty: "Ancora nessuna trasferta.",
  },
  get: {
    waitsFor: "In attesa dell'approvazione di {{names}}",
    noApprover:
      "Nessun altro in questa azienda può ancora approvare la trasferta. Aggiungi un titolare o un amministratore, oppure indica il responsabile della persona.",
    howPaid:
      "Al ritorno premi «Liquida». Diaria e ricevute vengono inviate insieme e rimborsate.",
    approvers: "Può approvare",
    decidedBy: "Deciso da",
    decidedOn: "Deciso il",
    approvedBy: "Approvata da {{name}} il {{date}}",
    rejectedBy: "Respinta da {{name}} il {{date}}",
    addReceipt: "Aggiungi una ricevuta",
    openTrip: "Apri la trasferta",
    loggedDistance: "Chilometri nel registro",
    noLoggedDistance: "Nessun tragitto registrato",
    companyCarHelp: "L’auto aziendale non dà diritto al rimborso chilometrico.",
    title: "Trasferta",
    titleShort: "Trasferta",
    description:
      "Una trasferta con approvazione, diaria, rimborso chilometrico e nota spese.",
    success: "Trasferta caricata",
    trip: "Il viaggio",
    back: "Indietro",
    meals: "Pasti offerti",
    mealCounts:
      "Colazioni: {{breakfasts}}, pranzi: {{lunches}}, cene: {{dinners}}",
    onTheWay: "In viaggio",
    howPaidLater:
      "Quando la trasferta è approvata, la liquidi da questa pagina. Diaria e ricevute vengono rimborsate insieme.",
    driveRecorded: "{{km}} km registrati nel libro di bordo",
  },
  create: {
    time: "Ora",
    needDateAndTime: "Scegli una data e scrivi un'ora.",
    needDate: "Scegli una data.",
    needTime: "Scrivi un'ora, per esempio 08:30.",
    badTime: "Questa non è un'ora. Scrivila così: 08:30.",
    clock: "{{label}} (orario in formato 24 ore)",
    title: "Richiedi una trasferta",
    titleShort: "Nuova trasferta",
    description: "Indica dove e quando. Sotto vedi subito il rimborso.",
    success: "Trasferta richiesta",
    submit: "Chiedi l'approvazione",
    more: "Pasti già pagati, anticipo",
    forMe: "Io",
    tooManyMeals: "Più dei giorni di trasferta ({{days}}).",
    noCar: "Senza libro di bordo",
  },
  update: {
    title: "Modifica la trasferta",
    titleShort: "Modifica",
    description:
      "Correggi date, luogo o mezzo di trasporto. Poi la trasferta va approvata di nuovo.",
    success: "Trasferta modificata",
    submit: "Salva e chiedi l'approvazione",
  },
  withdraw: {
    receiptsStay:
      "Le ricevute salvate restano come bozza nelle tue spese. Se hai comunque pagato qualcosa, inviale da lì.",
    title: "Ritira la trasferta",
    titleShort: "Ritira",
    description: "La trasferta non si fa più. Resta nell'elenco come ritirata.",
    success: "Trasferta ritirata",
    submit: "Ritira la trasferta",
  },
  decide: {
    title: "Approva o respingi una trasferta",
    titleShort: "Approva o rifiuta",
    description:
      "Decide prima della partenza il responsabile del dipendente, un titolare o un amministratore. Nessuno approva la propria trasferta.",
    success: "Decisione salvata",
    submit: "Salva la decisione",
  },
  settle: {
    title: "Liquida una trasferta",
    titleShort: "Liquida",
    description:
      "Controlla com’è andata davvero: rientro, km e pasti. Il totale sotto si aggiorna.",
    success: "Trasferta liquidata",
    submit: "Liquida la trasferta",
    openReport: "Apri la nota spese",
    meals: "Pasti non pagati da lei",
    accounts: "Conti per la contabilità",
  },
  vehicle: {
    title: "Aggiungi un’auto",
    titleShort: "Auto",
    description:
      "Bastano modello, targa e chilometri. Poi inserisci il primo viaggio.",
    success: "Auto salvata",
    submit: "Salva l’auto",
    editTitle: "Modifica l’auto",
    more: "Bollo e contabilità",
  },
  logbook: {
    check: "Qui qualcosa non torna ancora",
    gapText:
      "Mancano {{km}} km tra i viaggi del {{first}} e del {{second}} (da {{from}} a {{to}} km).",
    overlapText:
      "I viaggi del {{first}} e del {{second}} contano entrambi i km da {{from}} a {{to}}.",
    showMore: "Mostra altri {{count}}",
    chooseVehicle: "Scegli un’auto",
    noVehicles: "Ancora nessuna auto",
    periodFrom: "Inizio del periodo",
    periodTo: "Fine del periodo",
    title: "Libro di bordo",
    titleShort: "Libro di bordo",
    description:
      "Ogni viaggio con i suoi chilometri. Scegli un’auto, inserisci un viaggio o aprine uno per correggerlo.",
    success: "Libro di bordo caricato",
    show: "Mostra libro di bordo",
    emptyCar: "Per quest'auto non c'è ancora nessun viaggio.",
    empty: "Nessun viaggio di quest'auto in questo periodo.",
    noFindings: "Le letture del contachilometri tornano.",
    chooseCar: "Scegli un'auto",
    orderText:
      "Sul contachilometri il viaggio del {{second}} viene dopo quello del {{first}} (a {{to}} km), ma la data è precedente. Una data o un dato dei km è sbagliato.",
    enterMissing: "Registra il viaggio mancante",
    nothingFound: "Nessun viaggio corrisponde alla ricerca.",
    search: "Cerca per luogo, cliente, conducente o data",
    driveCount: "Viaggi: {{count}}",
    lastReading: "Ultimi km letti",
    noReading: "Ancora nessun dato",
    noFuel: "Nessun rifornimento registrato",
    noDriver: "Conducente non indicato",
    cancelled: "Annullato",
    corrected: "corretto",
    downloadCsv: "Scarica per Excel",
    copyCsv: "Copia come tabella",
    copiedCsv: "Copiato",
    copyFailed: "Copia non riuscita. Riprova.",
    firstReading: "prima lettura",
    gapFirst:
      "Tra la prima lettura ({{from}} km il {{first}}) e il viaggio del {{second}} mancano {{km}} km.",
    askForCar:
      "Chiedi al titolare, a un amministratore o alla contabilità di aggiungerla.",
    period: "Periodo",
  },
  trip: {
    routeHelp: "Da dove a dove, per esempio Milano - Torino - Milano.",
    chooseDate: "Scegli una data",
    noOrder: "Senza trasferta",
    linkHelp:
      "Per un tragitto di lavoro, scegli una trasferta che corrisponda al veicolo, alla data e al conducente. Puoi registrare il tragitto anche dalla trasferta stessa.",
    orderIneligible:
      "La trasferta non corrisponde al tragitto. Controlla il veicolo, la data e il conducente.",
    savedWithoutOrder:
      "Il tragitto è stato salvato nel registro senza associarlo a una trasferta.",
    title: "Registra un viaggio",
    titleShort: "Nuovo viaggio",
    description:
      "Parti dalla data. Se il libro conosce i chilometri di quel giorno, li trovi già inseriti.",
    success: "Viaggio salvato",
    submit: "Salva il viaggio",
    fuel: "Rifornimento durante questo viaggio",
    occasionHelp:
      "Chi hai visitato o a cosa serviva il viaggio, per esempio: Rossi Srl, riparazione.",
    readNone:
      "Quest'auto non ha ancora viaggi. Leggi i due valori sul contachilometri.",
    readFirst:
      "Prima di questo giorno non c'è nessun viaggio. Quello dopo inizia a {{km}} km ({{date}}), quindi questo finisce lì al più tardi. Scrivi cosa segnava l'auto alla partenza.",
    readClash:
      "Le letture prima e dopo non tornano: {{beforeKm}} km il {{before}}, ma {{afterKm}} km il {{after}}. Inserisci quello che segnava il contachilometri, poi correggi il viaggio sbagliato.",
    readBefore: "Prima l'auto segnava {{km}} km ({{date}}).",
    readAfter: "Il viaggio dopo inizia a {{km}} km ({{date}}).",
    distance: "Il tuo viaggio: {{km}} km.",
    fitBefore: "Il {{date}} l'auto segnava già {{km}} km",
    fitAfter: "Il {{date}} l'auto segnava solo {{km}} km",
    fitHelp:
      "Il viaggio non torna con questo giorno. Controlla data e km, oppure usa i km giusti.",
    useStart: "Inizia da {{km}} km",
    useEnd: "Finisci a {{km}} km",
    saveAnyway: "I km sono giusti, salva così",
    saveAnywayHelp:
      "Va bene per esempio se il contachilometri è stato cambiato. Il libro continua a segnalare la differenza.",
    openCar: "Apri l’auto",
    endBelowStart: "È meno che alla partenza ({{km}} km). Controlla le cifre.",
    longDrive: "Sarebbero {{km}} km in un solo viaggio. Controlla le cifre.",
  },
  motorTax: {
    title: "Tassa automobilistica",
    titleShort: "Bollo auto",
    description:
      "Tassa annua per le auto aziendali usate per lavoro, con correzioni per età e alimentazione, saldo dopo gli acconti e acconti dell'anno successivo.",
    success: "Bollo calcolato",
    submit: "Calcola",
    noVehicles: "Quest'anno nessuna auto aziendale è stata usata per lavoro.",
    missingBase:
      "Ad alcune auto manca ancora l'importo annuo dalla tabella. Inseriscilo sull'auto prima della dichiarazione.",
    incomplete:
      "Non incluse: {{names}}. Indica nell’auto carburante, prima immatricolazione e inizio dell’uso aziendale.",
  },
  draft: {
    title: "Bozza da verificare",
    notice:
      "Importi e regole sono una bozza dal profilo paese. Il tuo commercialista li verifica prima di qualsiasi pagamento o dichiarazione.",
  },
  errors: {
    vehicleHasDrives:
      "Nel libro di bordo ci sono già viaggi con quest'auto. L'auto di questa trasferta non si può più cambiare.",
    validation: {
      title: "Controlla i dati",
      description: "Alcuni campi mancano o non sono validi.",
    },
    network: {
      title: "Problema di connessione",
      description: "La richiesta non ha raggiunto il server. Riprova.",
    },
    unauthorized: {
      title: "Accedi prima",
      description: "Accedi per gestire le trasferte.",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Il tuo ruolo in questa azienda non lo consente.",
    },
    notFound: {
      title: "Non trovato",
      description: "Questa trasferta, auto o azienda non esiste o non è tua.",
    },
    server: {
      title: "Errore del server",
      description:
        "Qualcosa è andato storto da parte nostra. Riprova tra poco.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Si è verificato un problema imprevisto.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Salva o annulla prima le modifiche.",
    },
    conflict: {
      title: "Conflitto",
      description:
        "Il record è stato modificato nel frattempo. Ricarica e riprova.",
    },
    notConfigured:
      "Le regole per le trasferte in {{country}} non sono ancora impostate. Chiedi al commercialista di aggiungerle al profilo paese.",
    notConfiguredCurrency:
      "Le regole per le trasferte valgono solo per contabilità tenute in {{currency}}.",
    motorTaxNotFiled:
      "In questo paese le aziende non presentano dichiarazione; l'ente calcola la tassa per ogni veicolo.",
    noEmployee:
      "Non hai una scheda dipendente in questa azienda. Chiedi alle risorse umane di collegarla al tuo account.",
    employeeInvalid: "Questa persona non è un dipendente attivo dell'azienda.",
    notSelfService:
      "Solo titolari, amministratori e contabili registrano trasferte per altri.",
    returnBeforeDeparture: "Il rientro deve essere successivo alla partenza.",
    foreignRateMissing:
      "È una trasferta all'estero. Inserisci la diaria giornaliera intera per {{country}} dalla tabella ufficiale.",
    vehicleRequired: "Scegli l'auto aziendale per questa trasferta.",
    vehicleInvalid:
      "Quest’auto non è dell’azienda o non va bene per la trasferta.",
    wrongStatus:
      "Questa trasferta è nello stato {{status}} e non si può modificare così.",
    ownTrip: "Nessuno approva la propria trasferta.",
    notApprover:
      "Decidono sulla trasferta solo il responsabile del dipendente, un titolare o un amministratore.",
    accountInvalid: "Questo conto non esiste nel piano dei conti dell'azienda.",
    odometerOrder:
      "I km finali non possono essere inferiori a quelli iniziali.",
    orderInvalid: "Questa trasferta non appartiene all'azienda.",
    driveCancelled: "Questo viaggio è già annullato.",
    notYourDrive:
      "Possono modificarlo solo il conducente, chi l'ha registrato e la contabilità.",
    nothingChanged: "Non è cambiato nulla. Modifica prima un dato.",
    driveBefore:
      "Il {{date}} l'auto segnava già {{km}} km. Controlla data e km iniziali, oppure conferma che i km sono giusti.",
    driveAfter:
      "Il {{date}} l'auto segnava solo {{km}} km. Controlla data e km finali, oppure conferma che i km sono giusti.",
    firstOdometerRequired: "Inserisci i chilometri segnati.",
    assetInvalid: "Questo cespite non è dell’azienda.",
    assetTaken: "Questo cespite è già collegato a un’altra auto.",
    distanceRequired:
      "Inserisci i chilometri percorsi. Da questi dipende il rimborso.",
  },
  drive: {
    title: "Viaggio",
    titleShort: "Viaggio",
    description:
      "Un viaggio del libro con i km, ciò che non torna e ogni modifica.",
    success: "Viaggio caricato",
    openOn: "Apri il viaggio del {{date}}",
    enteredBy: "Registrato da",
    enteredOn: "Registrato il",
    history: "Cronologia",
    enteredEvent: "Registrato da {{name}}",
    correctedEvent: "Corretto da {{name}}",
    cancelledEvent: "Annullato da {{name}}",
    because: "Motivo: {{reason}}",
    nothing: "Non indicato",
    unknownPerson: "un account eliminato",
    cancelledTitle: "Questo viaggio è annullato",
    cancelledHelp:
      "Resta nel libro per il fisco e non conta più in nessun totale.",
  },
  driveUpdate: {
    title: "Correggi un viaggio",
    titleShort: "Correggi",
    description:
      "Cambia ciò che è sbagliato e scrivi perché. I vecchi dati restano visibili nella cronologia.",
    success: "Viaggio corretto",
    submit: "Salva la correzione",
    reason: "Perché lo cambi?",
    reasonHelp:
      "Il fisco vuole vederlo, per esempio: errore di battitura nei km finali.",
  },
  driveCancel: {
    title: "Annulla un viaggio",
    titleShort: "Annulla viaggio",
    description:
      "Per un viaggio mai fatto o registrato due volte. Resta nel libro come annullato e non conta più.",
    success: "Viaggio annullato",
    submit: "Annulla il viaggio",
    reason: "Perché lo annulli?",
    reasonHelp: "Per esempio: registrato due volte.",
  },
  payback: {
    column: "Da rimborsare",
    you: "Ti vengono rimborsati {{amount}}",
    person: "{{name}} riceve un rimborso di {{amount}}",
    someone: "Per questa trasferta si rimborsano {{amount}}",
    nothing: "Per ora nessun rimborso per questa trasferta",
    giveBack: "{{amount}} dell’anticipo tornano all’azienda",
    cancelled: "Questa trasferta non si fa, quindi non si paga nulla",
    day: "Diaria del {{day}}",
    hours: "{{hours}} h in viaggio",
    tooShort: "troppo breve per la diaria",
    mealCut: "{{allowance}} meno {{cut}} per i pasti offerti",
    perKm: "{{km}} km a {{rate}} ciascuno",
    receiptOf: "Ricevuta del {{day}}",
    companyPaid: "pagato dall’azienda, non conta nel totale",
    advance: "Anticipo già versato",
    sum: "Totale da rimborsare",
    owed: "Torna all’azienda",
    waiting: "Inserisci partenza e rientro: qui vedrai il rimborso.",
    receiptsLater:
      "Hotel, biglietti e taxi si aggiungono. Le ricevute le carichi nella pagina della trasferta.",
    receiptHint:
      "Hai pagato hotel, biglietto o taxi? Aggiungi la ricevuta e rientra nel totale.",
    basis:
      "Calcolato secondo: {{basis}}. Fai controllare gli importi al commercialista prima di pagare.",
    distanceMissing:
      "Inserisci i chilometri e il rimborso chilometrico si aggiunge qui.",
  },
  next: {
    draftTitle: "Manca un passo: invia la nota spese",
    draftHelp:
      "Apri la nota spese e inviala. Dopo l’approvazione arriva il rimborso.",
    submitted: "Inviata. In attesa di approvazione",
    approved: "Approvata. Ora arriva il rimborso",
    paid: "Il rimborso è stato pagato",
  },
};
