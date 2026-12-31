import { translations as creditLiabilities } from "@/finance/credit-liabilities/i18n/it";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    receivablesAgingTotal: "Totale crediti aperti",
    cashDesks: "Contanti in ogni cassa",
  },
  tags: {
    accounting: "Contabilità",
  },
  get: {
    title: "Cifre della contabilità",
    titleShort: "Cifre",
    description:
      "Saldo di cassa e banche, utile e stato dei libri, come cifre per le panoramiche.",
    fields: {
      companyId: {
        label: "Azienda",
        description: "Azienda di cui caricare la panoramica contabile",
      },
      range: "Periodo",
      figures: "Solo questi dati",
    },
    figures: {
      ratioHistory: {
        ratios: "Indici finanziari nel tempo",
        amounts: "Importi alla base degli indici finanziari",
        periodKind: "Confronta per",
        periods: "Periodi",
      },
      creditLiabilities: {
        label: creditLiabilities.title,
        description: creditLiabilities.description,
      },
      ledgerTrend: {
        currency: "Valuta",
        dimension: "Centro di costo o progetto",
        revenue: "Ricavi degli ultimi mesi",
        expenses: "Spese degli ultimi mesi",
        result: "Utile degli ultimi mesi",
        summary: "Dove vanno ricavi, spese e utile",
        monthly: "Ricavi, spese e utile per mese",
        movers: "Variazioni maggiori: ultimi 3 mesi rispetto ai 3 precedenti",
      },
      cashBalance: {
        label: "Cassa e banche",
        description: "Saldo registrato oggi di tutti i conti cassa e banca",
        lastPosted: "Ultima registrazione cassa/banca del {{timestamp}}",
      },
      profit: {
        label: "Utile",
        description: "Ricavi meno costi delle scritture registrate fino a oggi",
      },
      income: {
        label: "Ricavi",
        description: "Ricavi registrati fino a oggi",
      },
      costs: {
        label: "Costi",
        description: "Costi registrati fino a oggi",
      },
      topCosts: {
        label: "Dove sono finiti i soldi?",
        description: "Le spese più alte del mese, dalla più cara",
        name: "Tipo di spesa",
      },
      resultByMonth: {
        label: "Ricavi e costi per mese",
        description: "Ricavi, costi e utile registrati per mese",
      },
      receivablesByAge: {
        customer: "Crediti aperti per cliente",
        label: "Fatture aperte per scadenza",
        description: "Quanto devono i clienti, per giorni di ritardo",
        age: "Ritardo",
        amount: "Importo",
      },
      payablesByAge: {
        approved: "Fatture approvate e non pagate",
        received: "Fatture in attesa di approvazione",
        disputed: "Fatture contestate",
        label: "Fatture fornitori per scadenza",
        description: "Fatture approvate da pagare, per giorni di ritardo",
      },
      cashIn30Days: {
        label: "Liquidità tra 30 giorni",
        description: "Cassa e banca oggi, più incassi e pagamenti previsti",
      },
      forecastDetails: {
        startingCash: "Liquidità iniziale",
        horizons: "Previsione di cassa per orizzonte",
        buckets: "Flussi di cassa per fascia temporale",
        warnings: "Avvisi sulla previsione di cassa",
      },
      cashForecast: {
        label: "Liquidità prevista",
        description: "Cassa e banca oggi e tra 30, 60 e 90 giorni",
        date: "Data",
        cash: "Liquidità",
      },
      planAndActual: {
        label: "Piano e consuntivo",
        description: "Ricavi, costi e utile del budget attivo",
      },
      budgetVariance: {
        budget: "Budget",
        accounts: "Previsto ed effettivo per conto",
        months: "Previsto ed effettivo per mese",
        alerts: "Conti che si scostano dal piano",
      },
      cashFlow: {
        label: "Flusso di cassa",
        description:
          "Denaro in entrata e in uscita da attività, investimenti e finanziamenti",
        operating: "Attività corrente",
        investing: "Investimenti",
        financing: "Finanziamenti",
        other: "Non assegnato",
        change: "Variazione di cassa",
      },
      auditFindings: {
        label: "Anomalie da verificare",
        description:
          "Registrazioni e pagamenti segnalati che nessuno ha ancora controllato",
      },
      expensesToApprove: {
        label: "Spese da approvare",
        description: "Note spese che aspettano la tua decisione",
        link: "Note spese",
      },
      expensesToReimburse: {
        label: "Spese da rimborsare",
        description:
          "Note spese registrate che il dipendente non ha ancora incassato",
      },
      debtLeft: {
        label: "Debito residuo",
        description:
          "Quanto resta da rimborsare su prestiti e leasing, senza interessi",
      },
      nextInstalments: {
        label: "Prossime rate",
        description: "La prossima rata di ogni prestito e leasing",
        loan: "Prestito",
        due: "Scadenza",
      },
      financialAnalysis: {
        ebitda: "EBITDA",
        cashConversionCycle: "Ciclo di conversione di cassa (CCC)",
        financialLiquidity: "Liquidità e capitale circolante",
        financialProfitability: "Redditività e margini",
        financialDebt: "Indebitamento e copertura",
        financialEfficiency: "Efficienza e ciclo di conversione di cassa",
        financialDupont: "Scomposizione DuPont ROE a 3 fattori",
        financialVerticalPnl: "Analisi verticale: Conto Economico (% ricavi)",
        financialVerticalBalance:
          "Analisi verticale: Stato Patrimoniale (% attivo)",
        financialRisk: "Punteggi preliminari di rischio finanziario",
      },
      quickRatio: {
        label: "Indice di liquidità",
        description:
          "Liquidità e crediti rispetto ai debiti a breve. Sotto 1 è critico",
      },
      grossMargin: {
        label: "Margine lordo",
        description: "Quota delle vendite dopo il costo della merce",
      },
      netMargin: {
        label: "Margine netto",
        description: "Quota delle vendite che resta come utile",
      },
      equityRatio: {
        label: "Indice di patrimonio netto",
        description: "Quota delle attività di proprietà dell’azienda",
      },
      books: {
        label: "Stato dei libri",
        description:
          "Il periodo aperto oggi e le scritture ancora da registrare",
        currentPeriod: "Periodo attuale",
        noPeriod: "Nessun periodo aperto",
        noPeriodHint:
          "Apri un periodo contabile prima di contabilizzare le scritture.",
        reviewPeriods: "Verifica e chiudi",
        drafts: "Scritture in bozza",
      },
      openBankLines: {
        label: "Movimenti bancari aperti",
        description: "Movimenti non ancora collegati a una registrazione",
      },
      cashDesks: {
        label: "Contanti in cassa",
        description: "Quanto c'è ora in ogni cassa secondo il libro cassa",
        desk: "Cassa",
      },
      ledgerForecast: {
        historyMonths: "Mesi di storico",
        horizonMonths: "Mesi in avanti",
        currency: "Valuta",
        dimension: "Centro di costo o progetto",
        revenue: "Ricavi previsti",
        expenses: "Costi previsti",
        result: "Utile previsto",
        months: "Previsione per mese",
        history: "Mesi su cui si basa la previsione dell'utile",
        notes: "Note sulla previsione dell'utile",
      },
      resultForecast: {
        label: "Utile previsto per mese",
        description:
          "Ricavi, costi e utile dei prossimi sei mesi, in base ai mesi registrati",
      },
      breakEven: {
        status: "Punto di pareggio: stato",
        summary: "Punto di pareggio e margine di contribuzione",
        accounts: "Costi fissi e variabili per conto",
        unitsSold: "Unità vendute",
        label: "Ricavi per il pareggio",
        description: "Quanto bisogna vendere nel periodo prima di guadagnare",
      },
      safetyMargin: {
        label: "Margine di sicurezza",
        description: "Di quanto possono calare i ricavi prima di una perdita",
      },
      resultByDimension: {
        label: "Utile per centro di costo",
        description: "Ricavi e costi di ogni centro, reparto o progetto",
        name: "Centro di costo",
      },
      openingCash: { label: "Disponibilità liquide iniziali" },
      closingCash: { label: "Disponibilità liquide finali" },
      equityIncome: { label: "Utile / (perdita) del periodo" },
      capitalMovements: { label: "Movimenti di capitale (netti)" },
      dividends: { label: "Dividendi e distribuzioni" },
      equity: {
        label: "Patrimonio netto",
        description:
          "Quanto appartiene ai soci a fine periodo, rispetto all'inizio",
      },
      currentRatio: {
        label: "Indice di liquidità corrente",
        description:
          "Attivo a breve, scorte comprese, rispetto ai debiti a breve",
      },
      debtToEquity: {
        label: "Debiti su patrimonio",
        description: "Quanto si deve per ogni unità di patrimonio",
      },
      daysToCollect: {
        label: "Giorni per incassare",
        description: "Tempo medio dalla fattura all'incasso",
      },
      returnOnEquity: {
        label: "Redditività del patrimonio",
        description: "Utile rispetto al patrimonio dei soci",
      },
      marginsByMonth: {
        label: "Margini per mese",
        description:
          "Margine lordo, margine netto e quota di patrimonio degli ultimi dodici mesi",
        month: "Mese",
      },
      postingProblems: {
        label: "Registrazioni da correggere",
        description:
          "Documenti senza registrazione e registrazioni che non corrispondono",
        missingLines: "Righe contabili mancanti",
        invalidLegs: "Righe contabili non valide",
        invoiceLink: "Collegamenti fatture di vendita",
        billLink: "Collegamenti fatture di acquisto",
      },
    },
    errors: {
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Login richiesto",
      },
      validation: {
        title: "Errore di convalida",
        description: "Controlla i tuoi input",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Nessun accesso a questa azienda",
      },
      server: {
        title: "Errore del server",
        description: "Non poteva caricare la dashboard",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      conflict: {
        title: "Conflitto",
        description: "Conflittuale dei dati",
      },
      network: {
        title: "Errore di rete",
        description: "Non è possibile raggiungere il server",
      },
      notFound: {
        title: "Non trovato",
        description: "Società non trovata",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
    },
    success: {
      title: "Operazione riuscita",
      description: "Dati di Dashboard caricato",
    },
  },
};
