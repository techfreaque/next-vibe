import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    travel: "trasferte",
    fleet: "auto aziendali",
    tax: "fisco",
  },
  enums: {
    status: {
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
    vehicleAssetId: "Auto aziendale",
    distanceKm: "Distanza (km)",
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
    assetId: "Auto dal registro cespiti",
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
    travelOrderId: "Ordine di trasferta",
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
  },
  frequency: {
    NONE: "Nessun acconto",
    QUARTERLY: "Trimestrale",
    MONTHLY: "Mensile",
  },
  list: {
    title: "Trasferte",
    titleShort: "Trasferte",
    description:
      "Ogni trasferta con approvazione, diaria, rimborso chilometrico e liquidazione.",
    success: "Trasferte caricate",
    empty: "Ancora nessuna trasferta.",
  },
  get: {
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
    money: "Quanto costa",
    openTraveller: "Apri la scheda del dipendente",
    back: "Indietro",
  },
  create: {
    clock: "{{label}} (orario in formato 24 ore)",
    title: "Richiedi una trasferta",
    titleShort: "Nuova trasferta",
    description:
      "Indica dove e quando. Diaria e rimborso chilometrico vengono stimati secondo le regole del tuo paese.",
    success: "Trasferta richiesta",
    submit: "Chiedi l'approvazione",
    more: "Pasti forniti e anticipo",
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
      "Inserisci l'orario reale di rientro, i km percorsi e i pasti. Viene creata la nota spese con diaria e rimborso chilometrico; lì aggiungi le ricevute di hotel e biglietti.",
    success: "Trasferta liquidata",
    submit: "Liquida la trasferta",
    openReport: "Apri la nota spese",
    meals: "Pasti non pagati da lei",
    accounts: "Conti per la contabilità",
  },
  vehicle: {
    title: "Registra un'auto aziendale",
    titleShort: "Auto aziendale",
    description:
      "Aggiungi targa, motore e prima immatricolazione a un'auto del registro cespiti. Libro di bordo e bollo usano questi dati.",
    success: "Auto salvata",
    submit: "Salva l'auto",
  },
  logbook: {
    chooseVehicle: "Scegli un’auto aziendale",
    noVehicles: "Prima registra un’auto aziendale.",
    periodFrom: "Inizio del periodo",
    periodTo: "Fine del periodo",
    title: "Libro di bordo",
    titleShort: "Libro di bordo",
    description:
      "Ogni viaggio di un'auto aziendale con letture del contachilometri, quota aziendale e rifornimenti.",
    success: "Libro di bordo caricato",
    show: "Mostra libro di bordo",
    empty: "Nessun viaggio registrato per quest'auto.",
    noFindings: "Le letture del contachilometri tornano.",
    chooseCar: "Scegli un’auto aziendale per vedere i suoi tragitti.",
  },
  trip: {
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
      "Una riga per viaggio: data, percorso, letture del contachilometri e carburante. I km iniziali devono coincidere con quelli finali del viaggio precedente.",
    success: "Viaggio registrato",
    submit: "Registra il viaggio",
    finding:
      "Controlla il contachilometri: {{km}} km non tornano con il viaggio precedente.",
    fuel: "Carburante acquistato in questo viaggio",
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
  },
  draft: {
    title: "Bozza da verificare",
    notice:
      "Importi e regole sono una bozza dal profilo paese. Il tuo commercialista li verifica prima di qualsiasi pagamento o dichiarazione.",
  },
  errors: {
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
    vehicleInvalid: "Quest'auto non è nel registro cespiti dell'azienda.",
    wrongStatus:
      "Questa trasferta è nello stato {{status}} e non si può modificare così.",
    ownTrip: "Nessuno approva la propria trasferta.",
    notApprover:
      "Decidono sulla trasferta solo il responsabile del dipendente, un titolare o un amministratore.",
    accountInvalid: "Questo conto non esiste nel piano dei conti dell'azienda.",
    odometerOrder:
      "I km finali non possono essere inferiori a quelli iniziali.",
    vehicleNotRegistered:
      "Registra prima quest'auto (targa, motore, prima immatricolazione).",
    orderInvalid: "Questo ordine di trasferta non appartiene all'azienda.",
  },
};
