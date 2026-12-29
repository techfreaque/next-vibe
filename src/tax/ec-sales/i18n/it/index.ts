import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Elenco riepilogativo delle operazioni intracomunitarie",
  description:
    "Vendite a imprese di altri paesi UE, una riga per ogni partita IVA del cliente.",
  company: "Azienda",
  coverage:
    "Contano solo le fatture emesse qui. Aggiungi le vendite registrate altrove.",
  chooseCompany: "Seleziona l’azienda di cui vuoi verificare le vendite.",
  jurisdiction: "Giurisdizione fiscale",
  period: "Periodo di riferimento",
  periodFormat: "Inserisci un mese (2026-10) o un trimestre (2026-Q4).",
  issuer: "La tua partita IVA, se ne hai più di una",
  loaded: "Elenco riepilogativo disponibile",
  back: "Indietro",
  vatReturn: "Dichiarazione IVA",
  dateRange: "Dal {{from}} al {{to}}",
  filingVatId: "Venduto con partita IVA {{vatId}}",
  groups: "Vendite per destinatario",
  unresolved: "Fatture da verificare",
  noGroups: "Nessuna vendita a imprese UE in questo periodo",
  vies: "Le partite IVA vengono dalle fatture. Non sono state verificate nel registro UE (VIES).",
  originalInvoice: "Fattura originale",
  tags: {
    tax: "Imposte",
    eu: "Vendite intra-UE",
  },
  categories: {
    goods: "Cessioni intracomunitarie di beni",
    services: "Servizi con inversione contabile",
    triangular: "Operazioni triangolari",
  },
  availability: {
    review: "Dopo aver verificato i documenti puoi preparare l’XML slovacco.",
    unresolved:
      "Risolvi prima i problemi delle fatture qui sotto. Poi potrai preparare il file XML.",
    empty: "Niente da dichiarare per questo periodo.",
    roundingReview:
      "Il saldo di queste operazioni è pari a zero euro oppure si arrotonda a zero. Verifica i documenti prima della presentazione manuale.",
    profile:
      "Qui trovi i dati per questo Paese. Presentali sul sito dell’amministrazione fiscale. Non c’è un file pronto da inviare.",
    jurisdiction: "L’azienda non ha una giurisdizione fiscale UE configurata.",
    period: "Il modello ufficiale non è disponibile per questo periodo.",
    frequency:
      "Verifica la periodicità di presentazione e la registrazione IVA del periodo.",
    open: "Il periodo selezionato è ancora in corso.",
    schema: "Lo schema XML ufficiale slovacco non è disponibile.",
  },
  issues: {
    snapshot: "Mancano i dati fiscali salvati all’emissione di questa fattura.",
    original:
      "Questa nota di credito non è collegata chiaramente alla fattura che corregge.",
    issuer:
      "In questa fattura manca la tua partita IVA o il Paese associato, oppure i due dati non coincidono.",
    recipient:
      "La partita IVA del cliente manca o non è adatta a una vendita UE.",
    regime:
      "Il trattamento IVA è in contrasto con il regime vigente alla data della cessione o prestazione.",
    void: "Una fattura emessa è stata annullata. Verifica la rettifica fiscale.",
    notice:
      "Occorre documentare la data in cui la rettifica è stata comunicata al destinatario.",
    amount: "Il totale della fattura non corrisponde alle righe senza IVA.",
    currency: "Manca il cambio in euro per questa fattura.",
    advance:
      "È stato registrato un acconto su un servizio. Verifica gli importi e le date di esigibilità.",
    taxPoint:
      "La data di esigibilità dell’IVA non è documentata a sufficienza.",
  },
  filing: {
    title: "Prepara XML per la Slovacchia",
    description:
      "Crea la dichiarazione ordinaria SVDPHv20 dalle fatture verificate.",
    reference: "Riferimento della documentazione di riscontro",
    confirm:
      "Ho riconciliato la prima dichiarazione per questa partita IVA e questo periodo.",
    checklist:
      "Verifica le registrazioni IVA alle date rilevanti, le prove di consegna, le notifiche delle rettifiche, gli acconti sui servizi e la periodicità. Riscontra anche le operazioni fuori fatturazione. Per call-off stock, trasferimenti di beni propri, rappresentanza fiscale e rettifiche usa il modello ufficiale.",
    download: "Scarica XML",
    copy: "Copia XML",
    copied: "XML copiato",
    copyError: "Impossibile copiare l’XML",
    ready: "XML SVDPHv20 convalidato",
    evidence: "Documentazione per la dichiarazione",
    prepare: "Convalida e prepara XML",
  },
  errors: {
    validation: "Controlla il periodo, la partita IVA e la documentazione.",
    unauthorized: "Accedi per consultare l’elenco riepilogativo.",
    forbidden: "Non hai accesso all’azienda o a questa operazione.",
    notFound: "Azienda non disponibile.",
    conflict: "La documentazione è cambiata. Ricarica il report.",
    server: "Impossibile preparare l’elenco riepilogativo.",
    network: "Verifica la connessione e riprova.",
    unknown: "Non è stato possibile completare la richiesta.",
    unsaved: "Ci sono modifiche non salvate.",
    tooMany: "La selezione contiene troppe fatture.",
    review:
      "Conferma la verifica e indica il riferimento della documentazione.",
    xml: "L’XML non ha superato la convalida dello schema ufficiale. Nessun file è stato generato.",
  },
};
