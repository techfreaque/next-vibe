import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  back: "Indietro",
  list: {
    title: "Registro degli invii",
    description:
      "Consulta gli adempimenti e le ricevute originali per azienda e periodo.",
    empty: "Nessun invio per la selezione corrente.",
    clearPeriod: "Tutti i periodi",
    total: "Invii",
  },
  record: {
    title: "Invio",
    description:
      "Che cosa è stato inviato, per quale periodo e se l’ufficio ha confermato la ricezione.",
    file: "Il file",
    history: "Cronologia",
  },
  draft: {
    title: "Nuova bozza di invio",
    description:
      "Scegli il tipo di adempimento, il periodo e la modalità. Il registro conserva una copia immutabile del file.",
    save: "Salva bozza",
    saved: "Bozza registrata",
    controlHelp:
      "Lascia vuoto il campo del file per produrre un KVDPH ordinario dal report. Allega l’XML ufficiale per rettificare o sostituire un invio confermato.",
    attachmentHelp:
      "Allega il PDF o l’XML esatto che intendi inviare e riporta il codice del modulo. Massimo 2 MiB.",
    choosePeriod: "Scegli il periodo",
    firstFiling: "Nessuna, è la prima",
  },
  actions: {
    chooseFiling: "Scegli una dichiarazione",
    title: "Operazione sull’invio",
    description: "Scegli un’operazione e controlla i dati dell’invio.",
    export: "Prepara il download",
    simulate: "Avvia la simulazione",
    confirm: "Registra ricevuta ufficiale",
    saved: "Invio aggiornato",
    save: "Applica",
    exportHelp:
      "Presenta il file salvato sul portale autorizzato. Conserva la ricevuta di accettazione dell’ente per registrarla qui.",
    simulationHelp:
      "La simulazione si svolge in locale e produce un riferimento di prova.",
    confirmedHelp:
      "Una persona autorizzata ha registrato la ricevuta di accettazione dell’ente indicato.",
    receiptHelp:
      "Allega la ricevuta di accettazione originale in PDF o XML, fino a 2 MiB.",
    attest:
      "Ho verificato che la ricevuta di accettazione corrisponde a questa azienda, a questo periodo e al file effettivamente inviato.",
    saveOriginal: "Salva il file originale",
    portal: "Portale di invio",
    guide: "Guida ufficiale eDane",
    form: "Modulo o guida ufficiale",
    report: "Apri report di origine",
    replace: "Crea invio sostitutivo",
    correct: "Crea rettifica",
  },
  original: {
    title: "Ricevuta ufficiale originale",
    description:
      "Scarica il file esatto allegato al momento della registrazione della ricevuta.",
  },
  fields: {
    company: "Azienda",
    filing: "ID invio",
    country: "Paese",
    kind: "Tipo di adempimento",
    mode: "Modalità",
    status: "Stato",
    source: "Provenienza del file",
    period: "Periodo",
    from: "Inizio periodo",
    to: "Fine periodo",
    form: "Codice modulo",
    formFrom: "Modulo valido dal",
    formTo: "Modulo valido fino al",
    previous: "Corregge o sostituisce una dichiarazione precedente",
    relation: "Relazione",
    artifact: "File da inviare",
    mediaType: "Tipo di file",
    original: "File originale",
    sha256: "SHA-256",
    created: "Bozza registrata il",
    operator: "Responsabile",
    platform: "Canale di accesso",
    downloaded: "Download reso disponibile il",
    resolved: "Esito registrato il",
    successor: "Invio successivo",
    simulation: "Riferimento simulazione",
    reference: "Riferimento ricevuta",
    issuer: "Ente emittente",
    submitted: "Data di invio",
    acknowledged: "Data della ricevuta",
    receipt: "Ricevuta di accettazione dell’ente",
    page: "Pagina",
  },
  kinds: {
    vat: "Dichiarazione IVA",
    control: "Prospetto di controllo IVA",
    statements: "Bilancio d’esercizio",
  },
  modes: {
    manual: "Invio manuale",
    sandbox: "Prova",
  },
  statuses: {
    draft: "Bozza",
    downloaded: "Scaricato",
    simulated: "Prova completata",
    confirmed: "Ricezione confermata",
  },
  relations: {
    correction: "Rettifica di",
    replacement: "Sostituzione di",
  },
  sources: {
    report: "Generato dal report",
    operator: "Originale fornito dall’operatore",
  },
  errors: {
    invalid: "Controlla i dati dell’invio.",
    forbidden: "L’operazione richiede un ruolo autorizzato nell’azienda.",
    missing: "Nessun invio o originale per questa azienda e questo ID.",
    conflict:
      "L’operazione è incompatibile con lo stato dell’invio, un invio collegato o la ricevuta.",
    server: "L’operazione non è riuscita. Riprova.",
    unsaved: "Controlla le modifiche non salvate.",
    period: "Inserisci un periodo valido per questo tipo di invio.",
    previous:
      "Seleziona un invio precedente della stessa azienda, con lo stesso modulo, periodo e modalità.",
    artifact: "Allega il PDF o l’XML esatto e verifica il codice del modulo.",
    control:
      "Il prospetto deve corrispondere al modulo ufficiale, all’azienda, al periodo e alla variante, e superare la convalida XSD.",
    receipt:
      "Allega la ricevuta di accettazione dell’ente e verifica il riferimento, le date e l’impronta del file inviato.",
  },
};
