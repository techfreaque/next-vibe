import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Contabilità",
    reports: "Report",
    planning: "Pianificazione",
    forecast: "Previsione",
  },
  enums: {
    direction: {
      up: "In crescita",
      down: "In calo",
      flat: "Stabile",
    },
    method: {
      linear: "Linea di tendenza",
      seasonal: "Linea di tendenza con stagionalità",
      average: "Media degli ultimi mesi",
    },
  },
  trend: {
    title: "Andamento di ricavi e costi",
    titleShort: "Andamento",
    description:
      "Mese per mese dalla tua contabilità: dove vanno ricavi, costi e utile rispetto al mese precedente e all'anno scorso, e quali conti si sono mossi di più.",
    submit: "Mostra andamento",
    success: "Andamento calcolato",
    partialMonth:
      "L’ultimo mese è ancora aperto. Le cifre possono cambiare fino a fine mese.",
    summaryTitle: "Direzione",
    perMonth: "mese",
    monthsTitle: "Mese per mese",
    noData: "Nessuna registrazione di ricavi o costi in questi mesi.",
    moversTitle: "Variazioni maggiori: ultimi 3 mesi rispetto ai 3 precedenti",
    noMovers: "Mesi insufficienti per un confronto, oppure nessuna variazione.",
  },
  forecast: {
    title: "Previsione di ricavi e costi",
    titleShort: "Previsione",
    description:
      "Stima ricavi, costi e utile dei prossimi mesi dallo storico registrato e dalle fatture ricorrenti, con un intervallo e una verifica di quanto il metodo ha funzionato sul passato.",
    submit: "Calcola previsione",
    success: "Previsione calcolata",
    draftNote:
      "Proiezione statistica dai mesi registrati. Non è un budget né una promessa: usala per pianificare, poi confrontala con i dati reali.",
    insufficientHistory:
      "Solo {{count}} mesi con registrazioni. Finché non sono almeno 6, la previsione usa la media degli ultimi mesi.",
    contractedNote:
      "In {{count}} mesi le fatture ricorrenti già pianificate superano la tendenza, quindi sono loro a determinare i ricavi.",
    dimensionNote:
      "Filtrato per dimensione: le fatture ricorrenti non rientrano in questa previsione.",
    monthsTitle: "Previsione per mese",
  },
  fields: {
    method: "Metodo",
    currencyPlaceholder: "Valuta dell'azienda",
    moreOptions: "Altre opzioni",
    companyId: "Azienda",
    endMonth: "Ultimo mese",
    endMonthHelp:
      "Un giorno qualsiasi dell'ultimo mese da mostrare. Vuoto: mese corrente.",
    months: "Numero di mesi",
    monthsHelp: "Da 3 a 36. Predefinito 12.",
    currency: "Valuta",
    currencyHelp: "Lascia vuoto per la valuta aziendale.",
    dimensionId: "Centro di costo o progetto",
    dimensionHelp:
      "Solo le registrazioni assegnate a questa dimensione, ponderate per la loro quota.",
    historyMonths: "Mesi di storico",
    historyMonthsHelp:
      "Da 6 a 60, fino all'ultimo mese chiuso. Predefinito 24. Per la stagionalità ne servono 24.",
    horizonMonths: "Mesi in avanti",
    horizonMonthsHelp: "Da 1 a 24. Predefinito 6.",
    reportCompanyName: "Azienda",
    reportCurrency: "Valuta",
    fromMonth: "Da",
    toMonth: "A",
    partialLastMonth: "Ultimo mese non ancora chiuso",
    revenue: "Ricavi",
    expenses: "Costi",
    result: "Utile",
    monthRows: "Mesi",
    movers: "Variazioni maggiori",
    metric: "Indicatore",
    direction: "Direzione",
    slopePerMonth: "Variazione al mese",
    average: "Media mensile",
    lastMonth: "Ultimo mese",
    monthOverMonth: "rispetto al mese precedente",
    yearOverYear: "rispetto all'anno scorso",
    month: "Mese",
    movingAverage: "Media a 3 mesi",
    margin: "Margine",
    code: "Codice",
    name: "Conto",
    kind: "Tipo",
    prior: "3 mesi precedenti",
    recent: "Ultimi 3 mesi",
    change: "Variazione",
    historyFrom: "Storico dal",
    historyTo: "Storico al",
    bookedHistoryMonths: "Mesi con registrazioni",
    revenueMethod: "Metodo per i ricavi",
    expensesMethod: "Metodo per i costi",
    revenueBacktestErrorPercent: "Scostamento retrospettivo sui ricavi",
    expensesBacktestErrorPercent: "Scostamento retrospettivo sui costi",
    historyAverageRevenue: "Ricavi medi finora",
    historyAverageExpenses: "Costi medi finora",
    totalRevenue: "Ricavi previsti",
    totalExpenses: "Costi previsti",
    totalResult: "Utile previsto",
    contractedFloorMonths: "Mesi determinati dalle fatture ricorrenti",
    contractedIncluded: "Fatture ricorrenti incluse",
    forecastMonths: "Mesi di previsione",
    backtest: "Scostamento medio sugli ultimi 3 mesi noti (ricavi / costi)",
    range: "Intervallo probabile (80 %)",
    contractedRevenue: "Già pianificato",
  },
  errors: {
    validation: {
      title: "Controlla i dati",
      description: "Alcuni valori mancano o non sono validi.",
    },
    network: {
      title: "Problema di connessione",
      description: "La richiesta non ha raggiunto il server. Riprova.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi per usare gli strumenti contabili.",
    },
    forbidden: {
      title: "Nessun accesso",
      description: "Il tuo ruolo in questa azienda non lo consente.",
    },
    notFound: {
      title: "Non trovato",
      description: "L'azienda o la dimensione non esiste qui.",
    },
    server: {
      title: "Errore del server",
      description: "Il calcolo non è riuscito. Riprova più tardi.",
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
      title: "Valute diverse",
      description:
        "Registrazioni in più valute senza importo nella valuta aziendale. Scegli una valuta.",
    },
    selectCompany: "Scegli un'azienda.",
  },
};
