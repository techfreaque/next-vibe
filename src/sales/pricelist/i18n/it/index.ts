import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Vendite",
  tags: {
    sales: "vendite",
    pricelist: "listino prezzi",
  },
  fields: {
    companyId: {
      label: "Azienda",
      description: "L'azienda a cui appartiene questo listino.",
      placeholder: "Scegli un'azienda",
    },
    pricelistId: {
      label: "Listino prezzi",
      description: "Il listino da aprire o modificare.",
    },
    itemId: {
      label: "Regola di prezzo",
      description: "La regola di prezzo da eliminare.",
    },
    name: {
      label: "Nome",
      description: "Ad esempio Ingrosso o Clienti VIP.",
      placeholder: "Ingrosso",
    },
    currency: {
      label: "Valuta",
      description: "Vale solo per offerte, ordini e fatture in questa valuta.",
      placeholder: "EUR",
    },
    isDefault: {
      label: "Listino predefinito dell'azienda",
      description:
        "Si usa per i clienti senza un listino proprio. Uno solo per valuta.",
    },
    productId: {
      label: "Prodotto",
      description: "Lascia vuoto per applicare la regola a tutti i prodotti.",
      placeholder: "Tutti i prodotti",
    },
    minQuantity: {
      label: "Da quantità",
      description: "La regola si applica da questa quantità per riga.",
      placeholder: "1",
    },
    fixedPrice: {
      label: "Prezzo unitario fisso",
      description: "Prezzo netto per unità. Indica questo oppure uno sconto.",
      placeholder: "80,00",
    },
    discountPercent: {
      label: "Sconto sul prezzo di listino (%)",
      description: "Percentuale di sconto sul prezzo di listino del prodotto.",
      placeholder: "10",
    },
    validFrom: {
      label: "Valida dal",
      description: "Primo giorno di validità. Senza data vale da subito.",
      placeholder: "Scegli una data",
    },
    validTo: {
      label: "Valida fino al",
      description: "Ultimo giorno di validità. Senza data non scade.",
      placeholder: "Scegli una data",
    },
    sortOrder: {
      label: "Ordine",
      description: "Decide tra regole equivalenti: vince il numero più basso.",
      placeholder: "0",
    },
  },
  response: {
    id: "ID",
    name: "Nome",
    currency: "Valuta",
    isDefault: "Predefinito",
    isActive: "Attivo",
    itemCount: "Regole",
    canWrite: "Modificabile",
    items: "Regole di prezzo",
    product: "Prodotto",
    allProducts: "Tutti i prodotti",
    minQuantity: "Da q.tà",
    price: "Prezzo",
    validity: "Validità",
    always: "Sempre",
  },
  prices: {
    title: "Quanto paga un cliente",
    titleShort: "Controlla prezzo",
    description:
      "Controlla quale prezzo si applica a una riga di preventivo, ordine o fattura in base al listino del cliente e agli sconti per quantità.",
    customer: "Cliente",
    customerHint: "Vuoto = il prezzo senza cliente.",
    items: "Prodotti",
    itemsHint: "Prodotto e quantità di ogni riga.",
    quantity: "Quantità",
    none: "Nessun prezzo",
  },
  list: {
    title: "Listini prezzi",
    titleShort: "Listini",
    description:
      "Imposta i prezzi per cliente e per quantità. Le nuove righe di preventivi, ordini e fatture prendono il prezzo dal listino del cliente.",
    success: {
      title: "Listini caricati",
      description: "Ecco i listini dell'azienda.",
    },
    widget: {
      add: "Nuovo listino",
      empty:
        "Ancora nessun listino. Le righe usano il prezzo di listino del prodotto.",
      defaultBadge: "Predefinito",
    },
  },
  get: {
    title: "Listino prezzi",
    titleShort: "Listino",
    description: "Le regole di prezzo di un listino.",
    success: {
      title: "Listino caricato",
      description: "Ecco il listino con le sue regole.",
    },
    widget: {
      addItem: "Aggiungi regola di prezzo",
      edit: "Modifica",
      archive: "Archivia",
      remove: "Elimina",
      noItems: "Ancora nessuna regola di prezzo.",
      discount: "{{percent}}% di sconto sul prezzo di listino",
      fromTo: "dal {{from}} al {{to}}",
      from: "dal {{date}}",
      until: "fino al {{date}}",
      archived: "Archiviato",
    },
  },
  create: {
    title: "Nuovo listino",
    titleShort: "Nuovo listino",
    description:
      "Dagli un nome e scegli la valuta. Poi aggiungi le regole di prezzo.",
    success: {
      title: "Listino creato",
      description:
        "Aggiungi le regole di prezzo, poi assegna il listino ai clienti.",
    },
    widget: {
      openPricelist: "Apri listino",
    },
  },
  update: {
    title: "Modifica listino",
    titleShort: "Modifica",
    description: "Rinominalo o impostalo come predefinito dell'azienda.",
    success: {
      title: "Listino salvato",
      description: "Le nuove righe usano il listino aggiornato.",
    },
  },
  archive: {
    title: "Archivia listino",
    titleShort: "Archivia",
    description: "Le nuove righe non useranno più questo listino.",
    success: {
      title: "Listino archiviato",
      description:
        "Le nuove righe usano il prezzo di listino o il listino predefinito dell'azienda.",
    },
    widget: {
      consequence:
        "Offerte, ordini e fatture esistenti mantengono i loro prezzi. I clienti con questo listino passano a quello predefinito dell'azienda.",
    },
  },
  itemAdd: {
    title: "Aggiungi regola di prezzo",
    titleShort: "Aggiungi regola",
    description:
      "Imposta un prezzo fisso o uno sconto sul prezzo di listino per un prodotto o per tutti.",
    success: {
      title: "Regola di prezzo aggiunta",
      description: "Da ora vale per le nuove righe.",
    },
  },
  itemRemove: {
    title: "Elimina regola di prezzo",
    titleShort: "Elimina regola",
    description: "Toglie questa regola dal listino.",
    success: {
      title: "Regola di prezzo eliminata",
      description: "I documenti esistenti mantengono i loro prezzi.",
    },
    widget: {
      consequence:
        "Offerte, ordini e fatture esistenti mantengono i loro prezzi.",
    },
  },
  widget: {
    back: "Indietro",
    cancel: "Annulla",
    create: "Crea",
    save: "Salva",
  },
  errors: {
    noCompany: "Non fai ancora parte di nessuna azienda.",
    pricelistNotFound: "Questo listino non esiste in questa azienda.",
    itemNotFound: "Questa regola di prezzo non esiste in questo listino.",
    priceOrDiscount: "Indica un prezzo fisso oppure uno sconto, non entrambi.",
    validity: "La data di fine non può precedere la data di inizio.",
    productNotFound: "Questo prodotto non esiste in questa azienda.",
    archived: "I listini archiviati non si possono modificare.",
    invalidCurrency: "Questa valuta non è supportata.",
    validation: {
      title: "Controlla i dati",
      description: "Alcuni valori mancano o sono fuori dai limiti consentiti.",
    },
    network: {
      title: "Errore di rete",
      description: "Il server non risponde. Riprova.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per gestire i listini.",
    },
    forbidden: {
      title: "Accesso negato",
      description:
        "Il tuo ruolo in questa azienda non permette di modificare i listini.",
    },
    notFound: {
      title: "Non trovato",
      description: "Questo listino non esiste in questa azienda.",
    },
    server: {
      title: "Errore del server",
      description: "Non è stato possibile elaborare il listino.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Qualcosa è andato storto. Riprova.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Prima salva o annulla le modifiche.",
    },
    conflict: {
      title: "Conflitto",
      description:
        "Nel frattempo qualcuno ha modificato il listino. Ricarica e riprova.",
    },
  },
};
