import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/it";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  get: {
    title: "Incassi",
    titleShort: "Incassi",
    description:
      "Consulta per giorno o mese i pagamenti ricevuti, i rimborsi e gli incassi al netto dei rimborsi. Controlla i ricavi ricorrenti a fine periodo.",
    tags: {
      revenue: "ricavi",
      mrr: "MRR",
    },
    fields: {
      kind: {
        label: "Tipo",
        description: "Pacchetti di crediti, nuovi abbonamenti, rinnovi o tutto",
      },
      provider: {
        label: "Gestore",
        description: "Solo pagamenti tramite questo gestore",
      },
      currency: {
        label: "Valuta",
        description: "Solo pagamenti in questa valuta (USD, EUR, PLN)",
      },
      plan: {
        label: "Piano",
        description: "Solo pagamenti e abbonamenti di questo piano",
      },
      includeInternal: {
        label: "Includi account admin",
        description: "Conta anche i pagamenti degli account admin",
      },
    },
    response: {
      window: "Periodo",
      appliedFilters: "Filtri applicati",
      kpis: "Dati chiave",
      revenueByKind: "Ricavi per tipo",
      revenueByProcessor: "Ricavi per gestore",
      subscriptionFlow: "Abbonamenti nuovi vs disdetti",
      byPlan: "Per piano o prodotto",
      byCurrency: "Per valuta",
      byProcessor: "Per gestore",
      recentPayments: "Pagamenti recenti",
      fxRates: "Tassi di cambio in USD",
    },
    errors: {
      validation: {
        title: "Filtri non validi",
        description: "Controlla periodo e filtri, poi riprova.",
      },
      unauthorized: {
        title: "Accesso richiesto",
        description: "Accedi come admin per vedere i ricavi.",
      },
      forbidden: {
        title: "Solo admin",
        description: "Solo gli admin vedono i ricavi.",
      },
      notFound: {
        title: "Nessun risultato",
        description: "Nessun pagamento per questa richiesta.",
      },
      server: {
        title: "Report non riuscito",
        description: "Impossibile generare il report dei ricavi. Riprova.",
      },
      unknown: {
        title: "Errore imprevisto",
        description:
          "Qualcosa è andato storto durante il caricamento del report.",
      },
      network: {
        title: "Errore di connessione",
        description: "Il server non è raggiungibile.",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Prima applica o scarta le modifiche ai filtri.",
      },
      conflict: {
        title: "Conflitto di dati",
        description:
          "I dati sono cambiati durante il caricamento. Aggiorna il report.",
      },
    },
    success: {
      title: "Report pronto",
      description: "Ricavi caricati",
    },
  },
  widget: {
    costs: {
      title: "Incassi per gestore dei pagamenti",
      subtitle:
        "Segui gli incassi, i rimborsi, gli storni, le commissioni e l’importo rimasto.",
      totalFees: "Commissioni di pagamento",
      disputeFeeAmount: "Commissioni per contestazioni e avvisi {{amount}}",
      processingFees: "Commissioni di transazione",
      processingFeesHint: "Commissioni su ogni vendita: {{rate}} del lordo",
      disputeCosts: "Costi delle contestazioni",
      disputeCostsHint:
        "Commissioni per alert e contestazioni, rimborsi da alert e chargeback persi: {{rate}} del lordo",
      disputeFees: "Commissioni contestazioni e alert",
      alertRefunds: "Rimborsi dopo un avviso di contestazione",
      chargebacks: "Chargeback persi",
      otherRefunds: "Rimborsi ai clienti e altri rimborsi",
      afterFees: "Netto dopo commissioni",
      afterFeesHint:
        "Lordo meno rimborsi, commissioni del processore e chargeback persi",
      footer:
        "Le commissioni e gli addebiti per contestazioni si basano su movimenti verificati. Le commissioni trattenute sono incluse nei costi di elaborazione.",
      movement: "Movimento",
      currentPeriod: "Questo periodo",
      priorPeriod: "Periodo precedente",
      protectiveRefunds: "Rimborsi preventivi per frode",
      refundFees: "Commissioni di rimborso",
      eventCount: "Numero {{count}}",
      unavailable: "Non disponibile",
      retainedFees: "Commissioni originarie trattenute: {{amount}}",
      deletedCustomer: "Account cliente eliminato",
    },
    answer: "Gli incassi netti del periodo sono stati pari a {{amount}}.",
    loadingReport: "Caricamento del rapporto sui ricavi…",
    operatingTitle: "Quanto abbiamo incassato?",
    currencyBasis: "Importi approssimativi in USD",
    today: "Oggi",
    todayInProgress: "La giornata è ancora in corso.",
    collectionsTrend: "Andamento di incassi e rimborsi",
    collectionsTrendHint:
      "Pagamenti, rimborsi e incassi netti per data di registrazione.",
    showMetrics: "Altri indicatori",
    hideMetrics: "Meno indicatori",
    emptyHint: "Cambia le date o rimuovi un filtro per ampliare il report.",
    filterDisclosure: "Filtri",
    extra: {
      grossHint: "Abbonamenti {{subs}} · pacchetti {{packs}} · ca. USD",
      newSubsHint:
        "Abbonamenti avviati nel periodo · {{count}} primi pagamenti",
      churn30Hint: "Terminati nel periodo · abbandono 30 giorni {{rate}}",
      notLoaded: "Report non caricato. Aggiorna per riprovare.",
      firstPayments: "Primi pagamenti di abbonamento",
      openAll: "Apri tutti i pagamenti",
      churnChart: "Abbandono a 30 giorni",
      churnNote:
        "Abbonamenti terminati nei 30 giorni prima di ogni punto ÷ attivi all’inizio di quei 30 giorni",
      kindPack: "Pacchetto crediti",
      kindNew: "Primo pagamento di abbonamento",
      kindRenewal: "Rinnovo",
      paid: "Pagati",
      subscriptionNote:
        "I dati sugli abbonamenti ignorano i filtri tipo e valuta.",
      netHint:
        "Lordo al netto di rimborsi, commissioni registrate e storni persi.",
      mrrHint:
        "Abbonamenti pagati a fine periodo, esclusi i pagamenti rimborsati. I pagamenti annuali sono ripartiti su 12 mesi.",
      mrrChart: "MRR nel tempo",
      mrrNote: "Ricavi ricorrenti degli abbonamenti attivi in ogni momento.",
      churnRate: "{{rate}} degli abbonamenti attivi a inizio periodo",
      seriesMrr: "MRR",
      seriesActive: "Abbonamenti attivi",
      packUnknown: "Pacchetto crediti, taglia non registrata",
      filterIgnored: "Non influenzato dai filtri tipo e valuta",
      processorAll: "Tutti i processori",
      currencyAll: "Tutte le valute",
    },
    group: {
      money: "Denaro",
      customers: "Clienti e abbonamenti",
      volume: "Volume pagamenti",
    },
    kpi: {
      grossRevenueUsd: "Incassi lordi",
      netRevenueUsd: "Incassi netti",
      refundsUsd: "Rimborsi",
      mrrUsd: "MRR",
      payingCustomers: "Clienti paganti",
      activeSubscriptions: "Abbonamenti attivi",
      newSubscriptions: "Nuovi abbonamenti",
      churnedSubscriptions: "Disdetti",
      renewals: "Rinnovi",
      packPurchases: "Acquisti pacchetti",
      disputes: "Contestazioni",
      failedPayments: "Pagamenti falliti",
    },
    hint: {
      grossRevenueUsd: "Pagamenti ricevuti prima dei rimborsi",
      netRevenueUsd: "Lordo meno rimborsi emessi nel periodo",
      refundsUsd: "Rimborsi riusciti con data nel periodo selezionato",
      mrrUsd: "Abbonamenti attivi a fine periodo, annuali / 12",
      payingCustomers: "Account con almeno un pagamento incassato",
      activeSubscriptions: "Attivi a fine periodo",
      newSubscriptions: "Abbonamenti avviati nel periodo",
      churnedSubscriptions: "Abbonamenti terminati nel periodo",
      renewals: "Pagamenti di rinnovo incassati",
      packPurchases: "Pagamenti di pacchetti crediti incassati",
      disputes: "Chargeback aperti nel periodo",
      failedPayments: "Pagamenti falliti nel periodo",
    },
    chart: {
      kind: "Ricavi per tipo",
      processor: "Ricavi per gestore",
      flow: "Abbonamenti: nuovi vs disdetti",
    },
    series: {
      pack: "Pacchetti di crediti",
      newSubscription: "Nuovi abbonamenti",
      renewal: "Rinnovi",
      new: "Nuovi",
      churned: "Disdetti",
    },
    breakdown: {
      byPlan: "Per piano o prodotto",
      byCurrency: "Per valuta",
      byProcessor: "Per gestore",
      recent: "Pagamenti recenti",
      recentHint:
        "Clicca un pagamento per aprirlo nelle transazioni del processore.",
      drillHint: "Clicca una riga per filtrare il report.",
      plan: "Piano o prodotto",
      currency: "Valuta",
      processor: "Gestore",
      payment: "Pagamento",
    },
    column: {
      revenueUsd: "Ricavi",
      amount: "Importo originale",
      payments: "Pagamenti",
      customers: "Clienti",
      failed: "Falliti",
      refundsUsd: "Rimborsato",
      usd: "USD",
    },
    label: {
      creditPack: "Pacchetto crediti ({{credits}})",
      creditPackLarge: "Pacchetto crediti (2.500)",
      pack: "Pacchetto crediti",
      newSubscription: "Nuovo abbonamento, piano non registrato",
      renewal: "Rinnovo, piano non registrato",
      rate: "1 {{currency}} = {{rate}} USD",
    },
    fxNote:
      "Gli importi Whop sono convertiti al cambio BCE registrato alla data del movimento. Per ogni valuta è indicato il tasso medio ponderato del periodo.",
    subscriptionNote:
      "I dati sugli abbonamenti seguono solo i filtri gestore e piano.",
    filter: {
      kind: "Tipo",
      provider: "Gestore",
      currency: "Valuta",
      plan: "Piano",
      internal: "Admin inclusi",
    },
    empty: "Nessun incasso o rimborso in questo periodo",
    includeInternal: "Includi admin",
    answerZeroBoth:
      "Nessun pagamento incassato in questo periodo (anche il periodo precedente era {{prior}}).",
    answerZeroNoPrior: "Nessun pagamento incassato in questo periodo.",
    answerZeroFromPrior:
      "Nessun pagamento incassato in questo periodo, in calo da {{prior}} nel periodo precedente.",
    answerFromZero:
      "Incassati {{current}} netti in questo periodo (da {{prior}} nel periodo precedente).",
    answerUp:
      "Incassati {{current}} netti, +{{change}} rispetto a {{prior}} nel periodo precedente.",
    answerDown:
      "Incassati {{current}} netti, -{{change}} rispetto a {{prior}} nel periodo precedente.",
    answerSteady:
      "Incassati {{current}} netti, invariato rispetto a {{prior}} nel periodo precedente.",
    preset7d: "Ultimi 7 giorni",
    preset30d: "Ultimi 30 giorni",
    presetThisMonth: "Questo mese",
    preset90d: "90 gg",
    exportCsv: "Esporta CSV",
    copyCsv: "Copia CSV",
    copiedCsv: "CSV copiato",
    copyFailed: "Impossibile copiare il CSV",
    widenTo90Days: "Estendi a 90 giorni",
    resetFilters: "Reimposta filtri",
    todayPaceLabel: "Oggi finora ({{day}} fino alle {{time}} UTC)",
    todayPaceHeadline: "{{net}} netti in {{count}} pagamenti",
    todayPaceDetail:
      "Lordo {{gross}}, rimborsi {{refunds}} ({{protective}} preventivi)",
    todayPaceOpen: "Vedi oggi",
    whyMrrTitle: "Perché il MRR si è mosso",
    whyMrrSubtitle:
      "Ricavi ricorrenti da apertura a chiusura e motivi di cancellazione",
    mrrOpening: "MRR iniziale",
    mrrNew: "Nuovi abbonamenti ({{count}})",
    mrrExpansion: "Espansione ({{count}})",
    mrrContraction: "Contrazione ({{count}})",
    mrrChurned: "Cancellazioni ({{count}})",
    mrrClosing: "MRR finale",
    mrrNoMovement: "Nessun movimento MRR di abbonamenti in questo periodo.",
    cancellationsTitle: "Motivi di cancellazione",
    cancellationsEmpty: "Nessuna cancellazione in questo periodo.",
    cancellationCount: "{{count}} cancellati",
    cancellationUnspecified: "Nessun motivo indicato",
    needsYouTitle: "Richiede attenzione",
    needsYouSubtitle: "{{count}} elementi da controllare",
    needsYouEmptyTitle: "Nulla richiede attenzione in questo periodo",
    needsYouEmptyDetail:
      "Verificati contestazioni, rinnovi falliti e periodi di grazia, rimborsi oltre il 5% e cancellazioni.",
    attentionDisputesTitle: "{{count}} contestazioni aperte",
    attentionDisputesDetail:
      "Le contestazioni aperte nel periodo richiedono verifica.",
    attentionDisputesRule: "Regola: Qualsiasi contestazione aperta nel periodo",
    attentionDisputesAction: "Apri pagamenti",
    attentionFailedTitle: "{{failed}} pagamenti falliti",
    attentionFailedWithGraceTitle:
      "{{failed}} pagamenti falliti, {{grace}} in grazia",
    attentionFailedDetail:
      "Addebiti o rinnovi falliti nel periodo di grazia rischiano la perdita di accesso.",
    attentionFailedRule: "Regola: Pagamenti falliti o rinnovi in grazia",
    attentionFailedAction: "Verifica falliti",
    attentionRefundsTitle: "Rimborsi a {{amount}}",
    attentionRefundsDetail:
      "Il tasso di rimborso è {{rate}} degli incassi lordi nel periodo.",
    attentionRefundsRule: "Regola: Tasso di rimborso pari o superiore al 5%",
    attentionRefundsAction: "Vedi rimborsi",
    attentionChurnTitle: "{{count}} abbonamenti terminati",
    attentionChurnDetail:
      "Controlla gli abbonamenti terminati e i motivi di cancellazione.",
    attentionChurnRule: "Regola: Abbonamenti terminati nel periodo",
    attentionChurnAction: "Vedi cancellati",
    planAll: "Tutti i piani",
    customDates: "Date personalizzate",
  },
  enums: {
    kind: {
      all: "Tutto",
      pack: "Pacchetti",
      newSubscription: "Primi pagamenti",
      renewal: "Rinnovi",
    },
    paymentProvider: {
      stripe: "Stripe",
      nowpayments: "NOWPayments",
      whop: "Whop",
    },
    paymentStatus: {
      pending: "In attesa",
      processing: "In elaborazione",
      succeeded: "Riuscito",
      failed: "Fallito",
      canceled: "Annullato",
      refunded: "Rimborsato",
      expired: "Scaduto",
    },
    plan: {
      subscription: "Starter",
      plus: "Plus",
      pro: "Pro",
      ultra: "Ultra",
    },
  },
};
