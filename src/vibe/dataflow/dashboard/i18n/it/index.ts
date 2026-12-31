import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    dashboard: "cruscotto",
  },
  view: {
    period: "Periodo",
    periodOwn: "Periodi predefiniti",
    periods: {
      today: "Oggi",
      "this-month": "Questo mese",
      "last-month": "Mese scorso",
      "this-quarter": "Questo trimestre",
      "this-year": "Quest'anno",
      "last-year": "Anno scorso",
      "last-30-days": "Ultimi 30 giorni",
      "last-12-months": "Ultimi 12 mesi",
    },
    readAt: "Aggiornato: {{time}}",
    allRows: "Mostra tutti ({{count}})",
    firstRows: "Mostra i primi {{count}}",
    fewerRows: "Mostra meno",
    sortBy: "Ordina per {{column}}",
    more: "Mostra altri dati",
    less: "Mostra meno dati",
    empty: "Ancora niente qui",
    failed: "Non è stato possibile caricare questi dati.",
    target: "di {{target}}",
    size: "Inizio",
    states: {
      ok: "Tutto a posto",
      warning: "Da controllare",
      critical: "Agire subito",
      unknown: "Sconosciuto",
    },
    noBlocks: "Questo cruscotto è vuoto",
    noBlocksHint: "Aggiunga i dati che vuole vedere ogni giorno.",
  },
  edit: {
    start: "Personalizza",
    done: "Fatto",
    add: "Aggiungi un blocco",
    addTitle: "Quale dato vuole vedere?",
    search: "Cerca dati",
    noFigures: "Nessun dato corrisponde alla ricerca.",
    undo: "Annulla",
    reset: "Ripristina",
    resetHint: "Torna alla vista di prima delle modifiche",
    resetCompany: "Vista standard per tutta l’azienda",
    share: "Usa per tutta l'azienda",
    shared: "Ora tutta l'azienda vede questa vista.",
    companyLayout: "Sta vedendo la vista della sua azienda.",
    defaultLayout: "Sta vedendo la vista standard.",
    ownLayout: "Sta vedendo la sua vista personale.",
    drag: "Trascini per spostare",
    earlier: "Sposta avanti {{name}}",
    later: "Sposta indietro {{name}}",
    remove: "Rimuovi {{name}}",
    settings: "Impostazioni di {{name}}",
    place: "Posizione",
    placeFirst: "Sempre visibile",
    placeMore: "Sotto “Mostra altri dati”",
    display: "Mostra come",
    width: "Larghezza",
    heading: "Titolo",
    period: "Periodo",
    dashboardPeriod: "Periodo del cruscotto",
    topRows: "Righe",
    allRows: "Tutte le righe",
    limit: "Avvisami quando il valore è",
    noLimit: "Mai",
    above: "sopra",
    below: "sotto",
    limitValue: "Limite",
    smooth: "Calcola",
    smoothNone: "Così com'è",
    indicators: {
      average: "Media degli ultimi 3",
      sum: "Somma degli ultimi 3",
      trend: "Tendenza degli ultimi 3",
    },
    widths: {
      "3": "Un quarto",
      "4": "Un terzo",
      "6": "Metà",
      "8": "Due terzi",
      "12": "Tutta la larghezza",
    },
    displays: {
      tile: "Numero",
      progress: "Barra di avanzamento",
      alert: "Avviso",
      bar: "Barre",
      line: "Linea",
      area: "Area",
      stacked: "Barre in pila",
      ranking: "Classifica",
      share: "Quote",
      funnel: "Imbuto",
      heatmap: "Mappa di calore",
      list: "Elenco",
      table: "Tabella",
    },
  },
  save: {
    title: "Salva la vista del cruscotto",
    titleShort: "Salva vista",
    description:
      "Scelga quali dati mostra un cruscotto, in che ordine e dimensione. Per lei o per tutta l'azienda.",
    fields: {
      dashboard: {
        label: "Cruscotto",
        description: "Nome dello strumento, per esempio sales-dashboard.",
      },
      companyId: {
        label: "Azienda",
        description: "L'azienda a cui appartiene la vista.",
      },
      forCompany: {
        label: "Per tutta l'azienda",
        description: "La vede chi non ha una vista propria.",
      },
      blocks: {
        label: "Blocchi",
        description:
          "I blocchi in ordine: fonte, visualizzazione e larghezza. Lasci vuoto per tornare alla vista precedente.",
      },
      origin: {
        label: "Vista in uso",
      },
    },
    errors: {
      validation: {
        title: "Questo blocco non va bene",
        description:
          "Un blocco indica un dato che qui non esiste o una visualizzazione non adatta.",
      },
      unauthorized: {
        title: "Prima acceda",
        description: "Acceda per modificare il cruscotto.",
      },
      forbidden: {
        title: "Solo per gli amministratori dell'azienda",
        description:
          "Solo un titolare o un amministratore dell'azienda cambia la vista di tutti.",
      },
      notFound: {
        title: "Cruscotto non trovato",
        description:
          "Non c'è nessun cruscotto con questo nome che possa modificare.",
      },
      conflict: {
        title: "La vista è cambiata",
        description: "La vista è cambiata nel frattempo. Ricarichi la pagina.",
      },
      network: {
        title: "Nessuna connessione",
        description: "Controlli la connessione a internet e riprovi.",
      },
      server: {
        title: "Vista non salvata",
        description: "Il server non è riuscito a salvare la vista. Riprovi.",
      },
      unknown: {
        title: "Qualcosa è andato storto",
        description: "La vista non è stata salvata. Riprovi.",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Prima salvi o annulli le modifiche.",
      },
    },
    success: {
      title: "Vista salvata",
      description: "Il cruscotto mostra i suoi blocchi.",
    },
  },
};
