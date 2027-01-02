import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    purchasing: "acquisti",
    vendorPrice: "listino fornitore",
  },
  fields: {
    companyId: {
      label: "Azienda",
      description: "L’azienda di cui gestisci i listini dei fornitori.",
      placeholder: "Scegli un’azienda",
    },
    vendorId: {
      label: "Fornitore",
      description: "Il fornitore da cui acquisti il prodotto.",
      placeholder: "Scegli un fornitore",
    },
    productId: {
      label: "Prodotto",
      description: "Il prodotto che acquisti da questo fornitore.",
      placeholder: "Scegli un prodotto",
    },
    vendorProductCode: {
      label: "Codice articolo fornitore",
      description: "Il codice articolo del fornitore, riportato sull'ordine.",
      placeholder: "es. ACM-4711",
    },
    vendorProductName: {
      label: "Descrizione articolo fornitore",
      description: "Il nome che il fornitore usa per questo prodotto.",
      placeholder: "es. Sedia da ufficio, nera",
    },
    currency: {
      label: "Valuta",
      description: "Valuta del prezzo. Di default quella del fornitore.",
      placeholder: "EUR",
    },
    price: {
      label: "Prezzo unitario",
      description: "Prezzo netto per unità a partire da questa quantità.",
      placeholder: "0.00",
    },
    minQuantity: {
      label: "Quantità minima",
      description:
        "Il prezzo vale da questa quantità in su. Il riapprovvigionamento non ordina mai di meno.",
      placeholder: "1",
    },
    leadTimeDays: {
      label: "Tempo di consegna (giorni)",
      description: "Giorni dall'ordine alla consegna.",
      placeholder: "0",
    },
    isPreferred: {
      label: "Fornitore preferito",
      description:
        "Il riapprovvigionamento ordina prima da questo fornitore. Per ogni prodotto può esserci un solo fornitore preferito.",
    },
    validFrom: {
      label: "Valido dal",
      description: "Primo giorno di validità del prezzo. Vuoto: già valido.",
    },
    validTo: {
      label: "Valido fino al",
      description:
        "Ultimo giorno di validità del prezzo. Vuoto: senza scadenza.",
    },
    search: {
      label: "Cerca",
      description: "Fornitore, prodotto o codice articolo fornitore.",
      placeholder: "Cerca prezzi",
    },
    includeArchived: {
      label: "Mostra archiviati",
      description: "Includa anche i prezzi archiviati.",
    },
    priceId: {
      label: "Prezzo fornitore",
      description: "Il prezzo fornitore da modificare.",
    },
  },
  response: {
    id: "ID",
    vendorName: "Fornitore",
    productName: "Prodotto",
    isActive: "Attivo",
    canWrite: "Modificabile",
    total: "Prezzi",
  },
  list: {
    title: "Listini fornitori",
    titleShort: "Listini fornitori",
    description:
      "Quanto chiede ogni fornitore per prodotto, da quale quantità e in quanto tempo consegna.",
    success: {
      title: "Listini fornitori caricati",
      description: "I prezzi dei fornitori sono aggiornati.",
    },
    widget: {
      import: "Importa DATANORM",
      add: "Aggiungi prezzo fornitore",
      edit: "Modifica",
      archive: "Archivia",
      empty:
        "Non ci sono ancora prezzi dei fornitori. Aggiungine uno da usare negli ordini di acquisto e per il riordino delle scorte.",
      preferred: "Preferito",
      archived: "Archiviato",
      expired: "Scaduto",
      fromQuantity: "da {{quantity}}",
      leadTime: "{{days}} giorni",
      validRange: "dal {{from}} al {{to}}",
      validFromOnly: "dal {{from}}",
      validToOnly: "fino al {{to}}",
      always: "Sempre valido",
      noCompany: "Non fai ancora parte di un’azienda.",
      panelTitle: "Listini fornitori",
    },
  },
  create: {
    title: "Aggiungi prezzo fornitore",
    titleShort: "Nuovo prezzo fornitore",
    description:
      "Registra il prezzo di un prodotto di un fornitore. Si userà negli ordini di acquisto e per il riordino delle scorte.",
    success: {
      title: "Prezzo fornitore salvato",
      description:
        "Le nuove righe d'ordine per questo prodotto usano questo prezzo.",
    },
  },
  update: {
    title: "Modifica prezzo fornitore",
    titleShort: "Modifica prezzo",
    description:
      "Modifica il prezzo, la quantità, il tempo di consegna o la validità.",
    success: {
      title: "Prezzo fornitore aggiornato",
      description: "La modifica vale per le nuove righe d'ordine.",
    },
  },
  archive: {
    title: "Archivia prezzo fornitore",
    titleShort: "Archivia",
    description: "Non usare più questo prezzo per i nuovi ordini.",
    consequence:
      "Gli ordini d'acquisto esistenti mantengono i loro prezzi. Le nuove righe e il riapprovvigionamento ignorano questo prezzo.",
    success: {
      title: "Prezzo fornitore archiviato",
      description: "I nuovi ordini non usano più questo prezzo.",
    },
  },
  widget: {
    back: "Indietro",
    cancel: "Annulla",
    create: "Salva prezzo",
    save: "Salva modifiche",
    more: "Codice fornitore, quantità minima e date",
  },
  datanorm: {
    title: "Importa un catalogo DATANORM",
    titleShort: "DATANORM",
    description:
      "Carica articoli, prezzi e gruppi merceologici del tuo grossista. Vedi cosa cambia prima di salvare.",
    enter: "Importa",
    entered: "Importato",
    version: "Versione DATANORM",
    articles: "Articoli",
    changeNew: "Nuovi",
    changePrice: "Nuovo prezzo",
    changeSame: "Invariati",
    changeArchived: "Archiviati",
    changeNumber: "Nuovo numero",
    charset: "Set di caratteri",
    charsets: {
      utf8: "UTF-8",
      windows1252: "Windows (ANSI)",
      dos: "DOS (850/437)",
    },
    noteCharset:
      "Letto come {{charset}}. Controlli gli accenti nell’elenco qui sotto.",
    tiers: "Prezzi a scaglioni",
    categories: "Gruppi merceologici",
    unknown: "Articoli sconosciuti",
    withoutPrice: "Senza prezzo",
    withoutListPrice: "Senza prezzo di listino",
    withoutDiscount: "Senza sconto",
    missingGroups: "Gruppi sconto senza sconto",
    unreadable: "Righe illeggibili",
    choose: "Scegli i file",
    other: "Scegli altri file",
    done: "Catalogo importato.",
    show: "Mostra i prezzi fornitore",
    summary: "Risultato",
    check: "Cosa cambia",
    nothing: "Non cambia nulla.",
    noteDiscount:
      "Con listino ma senza sconto, i nuovi vengono salvati al prezzo di listino: {{count}} (gruppi: {{groups}}). Aggiungi il file .RAB per avere il tuo prezzo.",
    noteListPrice:
      "Nuovi articoli senza listino, il prezzo di vendita resta 0 finché non lo imposti: {{count}}.",
    notePrice: "Nuovi articoli senza prezzo, esclusi: {{count}}.",
    noteUnknown:
      "Righe prezzo di articoli che questo fornitore non ha ancora inviato: {{count}}. Importa prima DATANORM.001.",
    noteUnreadable: "Righe illeggibili, saltate: {{count}} ({{lines}})",
    noteKept:
      "Nomi e prezzi di vendita dei prodotti esistenti restano invariati.",
    unit: "Unità",
    listPrice: "Prezzo di listino",
    yourPrice: "Il tuo prezzo",
    change: "Modifica",
    more: "Sono mostrati i primi {{count}} articoli.",
    import: "Importa ora",
    entering: "Importazione…",
    files: {
      label: "File DATANORM",
      description:
        "I file del grossista: DATANORM.001 e, se li hai, .RAB, .WRG e DATPREIS. Selezionali tutti insieme.",
    },
    success: {
      title: "File letti",
      description: "Il risultato mostra cosa è cambiato.",
    },
    errors: {
      tooLarge: "File troppo grandi o troppi. Importane meno alla volta.",
      notDatanorm: "Non sono file DATANORM 4 o 5.",
      noArticles: "I file non contengono articoli né prezzi.",
      partial:
        "L’importazione si è interrotta a metà. Importa di nuovo gli stessi file: nulla viene aggiunto due volte.",
      tooMany: "Più di {{max}} articoli. Importa il catalogo a parti.",
    },
  },
  errors: {
    validation: {
      title: "Controlla il prezzo",
      description: "Uno o più campi mancano o non sono validi.",
    },
    network: {
      title: "Problema di connessione",
      description: "Il server non è raggiungibile. Riprova.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per gestire i prezzi dei fornitori.",
    },
    forbidden: {
      title: "Accesso negato",
      description:
        "Serve il permesso di scrittura sugli acquisti di questa azienda.",
    },
    notFound: {
      title: "Prezzo fornitore non trovato",
      description:
        "Questo prezzo fornitore non esiste o appartiene a un'altra azienda.",
    },
    server: {
      title: "Errore del server",
      description: "Non è stato possibile salvare il prezzo. Riprova.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Qualcosa è andato storto. Riprova.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Salva o annulla prima le modifiche.",
    },
    conflict: {
      title: "Conflitto",
      description:
        "Il prezzo è cambiato nel frattempo. Ricarica la pagina e riprova.",
    },
    vendorNotFound:
      "Questo fornitore non esiste, è inattivo o appartiene a un'altra azienda.",
    productNotFound:
      "Questo prodotto non esiste o appartiene a un'altra azienda.",
    invalidValidity:
      "La data di fine deve essere uguale o successiva alla data di inizio.",
    noCompany: "Non fai ancora parte di un’azienda.",
  },
};
