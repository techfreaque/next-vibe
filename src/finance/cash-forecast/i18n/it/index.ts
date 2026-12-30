import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Previsione di Cassa a 30 / 60 / 90 Giorni",
  titleShort: "Previsione di cassa",
  description:
    "Vedi quanto denaro potresti avere tra 30, 60 e 90 giorni. Apri le fatture e le stime delle imposte da cui deriva.",
  companyId: {
    label: "Azienda",
    description: "Azienda per la previsione di cassa",
    placeholder: "Seleziona azienda",
  },
  asOfDate: {
    label: "Data di riferimento",
    description: "Data di valutazione per saldo iniziale e orizzonti (UTC)",
    placeholder: "AAAA-MM-GG",
  },
  currency: {
    label: "Valuta",
    description:
      "Valuta unica di report (le valute non vengono mai sommate insieme)",
    placeholder: "Valuta aziendale",
  },
  usePaymentDelayAdjustment: {
    label: "Applica ritardo medio pagamenti clienti",
    description:
      "Posticipa le date di incasso previste in base alla media storica dei giorni di ritardo per cliente (0–90 giorni)",
  },
  tags: {
    finance: "Finanza",
    cashForecast: "Previsione Cassa",
    planning: "Pianificazione",
  },
  response: {
    company: "Azienda",
    currency: "Valuta",
    asOfDate: "Data di riferimento",
    usePaymentDelayAdjustment: "Ritardo clienti attivo",
    startingCash: "Cassa iniziale",
    estimatedNetVatPayable: "IVA netta stimata a debito",
    nextVatDueDate: "Prossima scadenza IVA",
    customerDelaysAppliedCount: "Crediti posticipati",
    horizonDays: "Orizzonte (giorni)",
    endDate: "Data finale",
    openingCash: "Cassa iniziale",
    expectedInflows: "Entrate previste",
    expectedOutflows: "Uscite previste",
    netFlow: "Flusso netto",
    projectedClosingCash: "Cassa finale prevista",
    minimumProjectedCash: "Cassa minima prevista",
    lowCashWarning: "Avviso liquidità bassa",
    bucket: "Fascia",
    inflows: "Entrate",
    outflows: "Uscite",
    itemCount: "Voci",
    openInvoicesCount: "Fatture clienti da incassare",
    openBillsCount: "Fatture fornitori da pagare",
    recurringSchedulesCount: "Piani ricorrenti",
    glLinesCount: "Righe contabili",
    id: "ID evento",
    kind: "Fonte",
    direction: "Direzione",
    sourceId: "ID origine",
    reference: "Riferimento",
    counterparty: "Controparte",
    dueDate: "Scadenza",
    expectedDate: "Data prevista",
    appliedDelayDays: "Ritardo (giorni)",
    amount: "Importo",
    confidence: "Affidabilità",
  },
  buckets: {
    overdue: "Scaduto",
    days_0_30: "0–30 giorni",
    days_31_60: "31–60 giorni",
    days_61_90: "61–90 giorni",
    beyond_90: "Oltre 90 giorni",
  },
  kinds: {
    AR_INVOICE: "Fattura cliente",
    RECURRING_INVOICE: "Fattura ricorrente",
    AP_BILL: "Fattura fornitore",
    TAX_VAT_ESTIMATE: "IVA netta stim.",
  },
  directions: {
    inflow: "Entrata",
    outflow: "Uscita",
  },
  confidences: {
    committed: "Confermato",
    scheduled: "Pianificato",
    estimated: "Stimato",
  },
  widget: {
    closingIncludesOverdue:
      "Il saldo finale previsto include gli incassi e i pagamenti scaduti.",
    back: "Indietro",
    selectCompany:
      "Seleziona un'azienda per vedere la previsione di cassa a 30 / 60 / 90 giorni.",
    selectCompanyHint:
      "Parte dai saldi registrati di cassa e banca in una singola valuta.",
    horizonCardTitle: "Proiezione {{days}} giorni",
    horizonClosingLabel: "Chiusura",
    horizonMinLabel: "Minimo: {{amount}}",
    horizonNetLabel: "Netto: {{amount}}",
    lowCashAlertTitle: "Saldo di cassa negativo previsto",
    lowCashAlertBody:
      "La liquidità prevista scende a {{amount}} nei prossimi 90 giorni. Controlla i pagamenti in scadenza e le fatture clienti scadute.",
    excludedCurrencyTitle: "Altre valute escluse",
    excludedCurrencyBody:
      "Per non sommare valute miste, i documenti in altre valute sono esclusi dai totali in {{currency}}: {{details}}.",
    excludedCurrencyItem:
      "{{currency}} ({{invoices}} fatture, {{bills}} fatture forn., {{schedules}} ricorrenti, {{glLines}} righe GL)",
    delayAppliedNote:
      "Il ritardo storico clienti ha posticipato {{count}} incasso/i.",
    delayDisabledNote:
      "Vedi le scadenze contrattuali, senza correzioni in base ai ritardi di pagamento passati dei clienti.",
    bucketTableTitle: "Flusso di cassa per fascia",
    itemsTableTitle: "Dettaglio movimenti previsti",
    filterAll: "Tutti ({{count}})",
    filterInflows: "Entrate ({{count}})",
    filterOutflows: "Uscite ({{count}})",
    colBucket: "Fascia",
    colInflows: "Entrate",
    colOutflows: "Uscite",
    colNetFlow: "Netto",
    colCount: "Voci",
    colSource: "Fonte",
    colReference: "Riferimento",
    colCounterparty: "Controparte",
    colDueDate: "Scadenza",
    colExpectedDate: "Previsto",
    colConfidence: "Affidabilità",
    colAmount: "Importo",
    delayBadge: "+{{days}}g ritardo",
    emptyItems: "Nessun movimento previsto corrisponde a questo filtro.",
    downloadCsv: "Scarica CSV",
    copyCsv: "Copia CSV",
    copiedCsv: "Copiato",
    copyFailed: "Copia non riuscita",
    openTaxCalendar: "Calendario Fiscale",
  },
  errors: {
    unauthorized: {
      title: "Non autorizzato",
      description: "Accedi per consultare la previsione di cassa.",
    },
    forbidden: {
      title: "Accesso negato",
      description:
        "Non hai i permessi per vedere la previsione di questa azienda.",
    },
    validation: {
      title: "Parametri non validi",
      description: "Indica azienda, valuta e data di riferimento valide.",
    },
    notFound: {
      title: "Azienda non trovata",
      description: "L'azienda richiesta non è stata trovata.",
    },
    conflict: {
      title: "Conflitto",
      description: "Impossibile completare la previsione di cassa.",
    },
    server: {
      title: "Errore del server",
      description: "Errore nel calcolo della previsione di cassa.",
    },
    network: {
      title: "Errore di rete",
      description: "Impossibile raggiungere il server.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Errore imprevisto durante il calcolo della previsione.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Sono presenti modifiche non salvate.",
    },
  },
  success: {
    title: "Previsione caricata",
    description:
      "Previsione di cassa a 30 / 60 / 90 giorni calcolata con successo.",
  },
};
