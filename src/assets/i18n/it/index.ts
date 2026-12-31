import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    acquisitionCostByCurrency: "Prezzo d'acquisto dei cespiti, IVA esclusa",
  },
  list: {
    empty: "Nessun cespite",
    emptyHint: "Registra un acquisto per creare il piano di ammortamento.",
    title: "Registro dei cespiti",
    description:
      "Cerca i cespiti aziendali e consulta i piani di ammortamento contabile.",
  },
  detail: {
    title: "Scheda cespite",
    description:
      "Consulta i dati del cespite, il valore contabile previsto e lo stato della verifica fiscale.",
  },
  create: {
    title: "Aggiungi un cespite",
    description:
      "Registra i beni che la tua azienda acquista per usarli per anni. Indica il prezzo, dove si trovano e chi ne è responsabile. L’ammortamento verrà aggiunto più avanti.",
    submit: "Aggiungi cespite",
    book: "Registra l'acquisto in contabilità",
  },
  edit: {
    title: "Modifica cespite",
    description:
      "Correggi i dati di acquisto prima della messa in servizio. Durante l’uso puoi ancora cambiare nome, ubicazione e responsabile.",
    submit: "Salva",
  },
  commission: {
    title: "Metti in servizio",
    description:
      "Imposta decorrenza dell’ammortamento contabile, vita utile e valore residuo. Con la messa in servizio questi dati vengono bloccati.",
  },
  retire: {
    title: "Dismetti cespite",
    description:
      "Indica la data e il motivo della dismissione. L’ammortamento contabile matura fino al giorno precedente.",
  },
  fields: {
    companyId: "Azienda",
    id: "ID cespite",
    inventoryNumber: "Numero d’inventario",
    name: "Nome del cespite",
    acquisitionCost: "Prezzo di acquisto senza IVA",
    currency: "Valuta",
    acquiredOn: "Acquistato il",
    location: "Ubicazione",
    responsiblePerson: "Responsabile",
    status: "Stato",
    commissionedOn: "Data di messa in servizio",
    depreciationStartOn: "Decorrenza dell’ammortamento contabile",
    usefulLifeMonths: "Vita utile in mesi",
    residualValue: "Valore residuo",
    retiredOn: "Data di dismissione",
    retirementReason: "Motivo della dismissione",
    revision: "Versione scheda",
    search: "Cerca per nome o numero d’inventario",
    page: "Pagina",
    pageSize: "Cespiti per pagina",
    total: "Cespiti trovati",
    depreciableBase: "Base ammortizzabile",
    terminalNetBookValue: "Valore contabile a fine piano",
    periodStart: "Primo giorno di ammortamento",
    periodEnd: "Ultimo giorno di ammortamento",
    fiscalYearStartOn: "Inizio dell’esercizio",
    depreciation: "Ammortamento",
    accumulatedDepreciation: "Fondo ammortamento",
    netBookValue: "Valore contabile netto",
    countryProfile: "Profilo nazionale",
    taxVerification: "Verifica dell’ammortamento fiscale",
  },
  status: {
    acquired: "Acquisito",
    commissioned: "In uso",
    retired: "Dismesso",
  },
  tax: {
    needsVerification: "Il trattamento fiscale slovacco richiede una verifica",
    unavailable: "Nessun piano fiscale verificato per questo profilo nazionale",
  },
  book: {
    title: "Piano di ammortamento contabile",
    policy:
      "Ammortamento lineare per giorno di calendario dalla data scelta. Gli importi mensili derivano dal totale progressivo arrotondato a quattro decimali.",
    awaiting: "Il piano compare dopo la messa in servizio.",
  },
  format: {
    date: "Usa AAAA-MM-GG.",
    amount: "Usa il punto e fino a quattro cifre decimali.",
    currency: "Inserisci un codice a tre lettere, ad esempio EUR.",
  },
  feedback: {
    done: "Salvato",
    loaded: "Dati caricati",
    empty: "Nessun cespite corrispondente.",
    pickCompany: "Scegli un’azienda per vedere i suoi cespiti.",
    missing: "Cespite non trovato in questa azienda.",
    duplicate: "Il numero d’inventario è già in uso in questa azienda.",
    stale: "Il cespite è stato modificato. Riapri la scheda prima di salvare.",
    state: "Lo stato attuale del cespite impedisce questa azione.",
    frozen:
      "Costo, valuta e data di acquisto sono bloccati dopo la messa in servizio.",
    commissionDate:
      "La messa in servizio deve avvenire alla data d’acquisto o dopo. L’ammortamento decorre dalla messa in servizio o da una data successiva.",
    residual: "Il valore residuo non può superare il costo di acquisto.",
    lowValueExpensed:
      "Questo bene è stato spesato come bene di modico valore. Resta in inventario ma non può entrare in ammortamento.",
    retireDate:
      "La dismissione deve avvenire alla data di messa in servizio o dopo.",
    fiscal: "Imposta prima un mese di inizio esercizio valido per l’azienda.",
    validation: "Controlla i dati del cespite.",
    signIn: "Accedi per aprire il registro.",
    forbidden: "Il tuo ruolo aziendale non consente questa azione.",
    error: "Il registro non è riuscito a completare la richiesta.",
    network: "Controlla la connessione e riprova.",
    unsaved: "Ci sono modifiche da salvare.",
  },
  workflow: {
    bookDepreciation: "Registra la perdita di valore in contabilità",
    options: "Altri dati",
    view: "Vedi il bene",
    amountError:
      "Inserisci un prezzo maggiore di zero con al massimo quattro decimali.",
    purchaseSaved: "{{name}} salvato per {{amount}}",
    purchaseNext:
      "Indica per quanto tempo userai il bene per vederne il valore futuro. Devi ancora registrare l’acquisto in contabilità.",
    plan: "Prevedi il valore",
    durationHelp:
      "Per quanto tempo lo userai? Inserisci i mesi, ad esempio 36 per tre anni.",
    showValue: "Salva e vedi il valore",
    planSaved: "Previsione salvata",
    planNext:
      "Il bene è in uso. Apri la scheda per vedere come cambia il valore.",
    yearEnd: "Valore contabile stimato al {{date}}",
    yearEndHelp:
      "È il valore nei tuoi conti dopo la riduzione prevista per l’uso. Il prezzo di vendita può essere diverso.",
    recordSale: "Annota la vendita",
    sold: "Venduto",
    endSaved: "Fine utilizzo registrata",
    endNext: "Puoi registrare l’operazione in contabilità separatamente.",
    bookSale: "Registra la vendita in contabilità",
    purchaseDetails: "Dati dell’acquisto",
    monthByMonth: "Valore mese per mese",
    useFrom: "In uso dal {{date}}",
  },
  navigation: {
    previous: "Pagina precedente",
    next: "Pagina successiva",
  },
};
