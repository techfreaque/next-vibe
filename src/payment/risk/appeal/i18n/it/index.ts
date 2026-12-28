import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Ricorsi sui rimborsi di sicurezza",
  customer: {
    title: "Ricorsi sui pagamenti",
    refundedTitle: "Ti abbiamo rimborsato {{amount}}",
    voidedTitle: "Abbiamo annullato un pagamento di {{amount}}",
    paidOn: "Pagamento con carta del {{date}}",
    description:
      "Consulta i pagamenti con carta che abbiamo rimborsato o annullato per motivi di sicurezza e segui l’esito dei tuoi ricorsi.",
    appeal: "Chiedi un riesame con un documento",
    decidedOn: "Decisione del {{date}}",
    reason:
      "Abbiamo rimborsato il pagamento perché non siamo riusciti a confermare che l’avesse fatto il titolare della carta.",
    reasonVoided:
      "Abbiamo annullato il pagamento prima di addebitarlo sulla carta perché non siamo riusciti a confermare che l’avesse fatto il titolare.",
    notStarted: "Richiesta non inviata",
    approved: "Puoi tornare a pagare con carta.",
    denied:
      "Puoi continuare a pagare in criptovaluta e usare il piano gratuito.",
  },
  submit: {
    title: "Contesta la decisione su un pagamento",
    description:
      "Inserisci i dati della carta usata per il pagamento. Carica un documento intestato al titolare della carta e un selfie in cui tieni il documento e il codice scritto a mano. Puoi coprire tutto sul documento tranne il nome e la foto.",
    cardLast4: "Ultime quattro cifre della carta",
    issuerCountry: "Paese di emissione della carta",
    countryHelp: "Usa il codice di due lettere del Paese, ad esempio IT o CH.",
    documentType: "Tipo di documento",
    document: "Foto del documento",
    selfie: "Selfie con documento e codice",
    privacy:
      "Una persona esamina la richiesta e confronta le foto. Le conserviamo nel nostro database fino alla decisione e poi le cancelliamo. Nessun fornitore di IA le riceve.",
    consent:
      "Acconsento che una persona confronti il mio volto nel selfie con la foto sul documento per riesaminare questa richiesta.",
    message: "Cos’è successo?",
    send: "Invia il ricorso",
    done: "Abbiamo ricevuto il tuo ricorso.",
  },
  review: {
    title: "Ricorsi sui rimborsi di sicurezza",
    description:
      "Esamina i ricorsi dei clienti sui pagamenti rimborsati per motivi di sicurezza.",
    allStatuses: "Tutti gli stati",
    clearFilters: "Azzera i filtri",
    empty: "Nessun ricorso corrisponde ai filtri.",
    customer: "ID account",
    identity: "Verifica dell’identità per questo rimborso",
    openProof: "Vedi i documenti",
    proofInstructions:
      "Prima di decidere, verifica il nome del titolare sul documento, confronta le foto e controlla il codice scritto a mano.",
    cardMatched: "Le cifre e il Paese di emissione della carta coincidono.",
    cardUnverified: "Non è stato possibile verificare i dati della carta.",
    noIdentity: "Nessuna verifica registrata",
    submittedAt: "Ricorso ricevuto il",
    decidedAt: "Data della decisione",
    reviewer: "ID di chi ha esaminato il ricorso",
    deletedReviewer: "Account eliminato",
    decide: "Decidi sul ricorso",
    decideDescription: "Registra l’esito della valutazione e il suo motivo.",
    note: "Nota interna",
    noteHint:
      "Indica gli elementi su cui si basa la decisione. La nota resta interna.",
    save: "Salva la decisione",
    saved: "Decisione salvata.",
  },
  fields: {
    transaction: "ID del pagamento",
    status: "Stato",
    page: "Pagina",
    more: "Altri risultati",
    appealId: "ID del ricorso",
    decision: "Decisione",
  },
  status: {
    pending: "In attesa di esame",
    approved: "Accolto",
    rejected: "Respinto",
  },
  decision: {
    approve: "Accogli il ricorso",
    reject: "Respingi il ricorso",
  },
  paging: {
    previous: "Pagina precedente",
    next: "Pagina successiva",
  },
  errors: {
    webOnly: "Apri la richiesta nell’app per continuare.",
    cardUnavailable:
      "Non abbiamo potuto recuperare i dati della carta usata per questo pagamento.",
    proofRequired:
      "Per approvare la richiesta servono un documento, un selfie e dati della carta corrispondenti.",
    validation: "Controlla i campi e riprova.",
    network: "Connessione interrotta. Riprova.",
    unauthorized: "Accedi per continuare.",
    forbidden: "Servono i permessi di amministratore per esaminare i ricorsi.",
    notFound: "Ricorso non trovato.",
    ineligible: "Il rimborso di questo pagamento non può essere contestato.",
    selfReview:
      "Il tuo ricorso deve essere esaminato da un altro amministratore.",
    conflict: "Per questo ricorso è già stata registrata una decisione.",
    server: "Non siamo riusciti a completare la richiesta. Riprova.",
    unsaved: "Ci sono modifiche da salvare.",
  },
};
