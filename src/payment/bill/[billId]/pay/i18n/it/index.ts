import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "pagamento",
    bill: "fattura-fornitore",
    ap: "debiti-verso-fornitori",
  },
  post: {
    title: "Registra pagamento",
    titleShort: "Registra pagamento",
    description:
      "Registra il pagamento totale o parziale di una fattura approvata. Puoi registrare un abbuono per una piccola differenza o tenere l’eccedenza come anticipo.",
    billId: {
      label: "Fattura",
      description: "La fattura da segnare come pagata.",
    },
    errors: {
      requestKeyConflict: "Questa chiave appartiene già a un'altra richiesta.",
      missingRate:
        "Nessun tasso di cambio {{from}}/{{to}} per il {{date}}. Aggiungilo nei tassi di cambio o inserisci il tasso nel pagamento.",
      fxIncomplete:
        "Per un pagamento in valuta estera indica la valuta e l'importo pagato. Il tasso è facoltativo.",
      amountMismatch:
        "L'importo non corrisponde al pagamento a questo tasso. Salda {{amount}} {{currency}}.",
      bankCurrency:
        "Questo conto bancario è in {{bankCurrency}}, non in {{paymentCurrency}}. Scegli il conto o la valuta corretti.",
      amountPrecision:
        "Inserisci un importo positivo con al massimo quattro decimali.",
      changedMeanwhile:
        "L'importo aperto di questa fattura è appena cambiato. Ricarica il lotto e controllalo.",
      alreadySettled: "Questa fattura non ha più importi aperti.",
      overpayment: "Il pagamento supera l'importo aperto della fattura.",
      writeOffIncomplete: "Scegli un conto abbuoni e indica un motivo.",
      writeOffWithAdvance:
        "Un pagamento può chiudere una differenza o tenere un'eccedenza, non entrambe.",
      writeOffNothingLeft:
        "Non resta nulla da abbuonare: il pagamento copre l'importo aperto.",
      writeOffLimit:
        "La differenza supera il 5% del totale del documento. Registra invece un pagamento parziale.",
      discountAccount:
        "Il conto {{code}} per gli sconti ottenuti è disattivato. Attivalo nel piano dei conti e registra di nuovo il pagamento.",
      writeOffAccount:
        "Scegli un conto attivo e movimentabile di questa azienda per l'abbuono. Conti banca, cassa, clienti, fornitori e anticipi non sono ammessi.",
      advanceAccount:
        "Questa azienda non ha un conto attivo per gli anticipi a fornitori. Creane uno con il tipo Anticipi a fornitori.",
      approvalPosting:
        "Prima di pagare questa fattura serve la scrittura contabile di approvazione.",
      paymentAccount:
        "Scegli un conto bancario o di cassa attivo di questa azienda, oppure il suo conto per i versamenti del titolare.",
      paymentPosting:
        "Controlla la data di pagamento, la valuta aziendale e i conti di registrazione.",
      validation: {
        title: "Errore di convalida",
        description: "Dati non validi",
      },
      unauthorized: {
        title: "Accedi per continuare",
        description: "Accedi per pagare le fatture.",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Servono i permessi di contabile o amministratore.",
      },
      conflict: {
        title: "Impossibile pagare la fattura",
        description:
          "Si possono pagare solo fatture approvate con un importo aperto.",
      },
      server: {
        title: "Errore del server",
        description: "Non è possibile registrare il pagamento",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      network: {
        title: "Errore di rete",
        description: "Controlla la connessione",
      },
      notFound: {
        title: "Fattura non trovata",
        description: "Questa fattura non esiste.",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
    },
    success: {
      title: "Fattura pagata",
      description: "Non c’è più nulla da pagare per questa fattura.",
    },
    response: {
      amountPaid: "Pagato finora",
      openAmount: "Ancora aperto",
      discount: "Sconto ottenuto",
      discountMissed: "Sconto non ottenuto",
      discountUntil: "Sconto fino al",
      writtenOff: "Abbuonato",
      advance: "Anticipo a fornitore",
      status: "Stato",
      paidAt: "Data di pagamento",
    },
    widget: {
      openBill: "Apri questa fattura",
      pickAccount: "Scegli un conto",
      special: "Hai pagato un altro importo o in un'altra valuta?",
      reviewPayment: "Registra pagamento",
      bookingSummary:
        "Verrà registrato un pagamento di {{amount}} per {{bill}}.",
      fxSection: "Altra valuta",
      fxHint: "Solo se hai pagato in una valuta diversa dalla fattura.",
      convertedAmount: "Salda {{amount}} della fattura",
      rateHint: "1 {{from}} = {{rate}} {{to}}",
      rateMissing: "Manca il cambio per questa data. Inseriscilo qui.",
      discountTaken: "Sconto di {{amount}} detratto.",
      discountOffer: "Paga {{amount}} entro il {{date}}",
      partialRecorded:
        "Pagamento parziale registrato. Restano aperti {{amount}}.",
      openAmount: "{{amount}} aperto",
      difference: "Differenza",
      back: "Indietro",
      details: "Dettagli del pagamento",
      loadingBill: "Caricamento della fattura…",
      retry: "Riprova",
      submit: "Registra pagamento",
      paid: "Pagamento registrato: {{amount}} a {{supplier}}.",
      paymentRecorded: "Pagamento registrato",
    },
  },
  enums: {
    billStatus: {
      DRAFT: "Bozza",
      RECEIVED: "Ricevuta",
      APPROVED: "Approvata",
      PAID: "Pagata",
      DISPUTED: "Contestata",
      VOIDED: "Annullata",
    },
  },
  accountNodeId: {
    label: "Pagato da",
    description:
      "Un conto bancario o di cassa dell'azienda, oppure il denaro privato del titolare se ha pagato di tasca propria. Lascia il campo vuoto per usare il conto di pagamento predefinito.",
  },
  paidAt: {
    label: "Data di pagamento",
    description: "Data del pagamento",
    placeholder: "2024-01-31",
  },
  amount: {
    label: "Importo pagato",
    description: "Lascia vuoto per pagare tutto l'importo aperto.",
    placeholder: "0,00",
  },
  writeOffAccountId: {
    label: "Conto abbuoni",
    description:
      "Conto che assorbe la differenza, per esempio spese bancarie o uno sconto cassa concesso. Lascia vuoto per tenere aperto il resto.",
  },
  reference: {
    label: "Causale del bonifico",
    description:
      "Il testo del bonifico. Resta nella registrazione, così ritrovi il pagamento.",
    placeholder: "Facoltativo",
  },
  writeOffReason: {
    label: "Motivo dell'abbuono",
    description:
      "Compare sulla registrazione, per esempio spese bancarie o sconto del 2% per pagamento anticipato.",
    placeholder: "Spese bancarie",
  },
  overpaymentAsAdvance: {
    label: "Tieni l'eccedenza come anticipo a fornitore",
    description:
      "Registra l'importo oltre il saldo come anticipo da usare sulla prossima fattura di questo fornitore.",
  },
  paymentCurrency: {
    label: "Valuta del pagamento",
    description:
      "Valuta con cui hai pagato, se diversa da quella della fattura. Lascia vuoto per la valuta della fattura.",
    placeholder: "EUR",
  },
  paymentAmount: {
    label: "Importo nella valuta del pagamento",
    description: "Importo addebitato sul tuo conto nella valuta del pagamento.",
    placeholder: "0.00",
  },
  exchangeRate: {
    label: "Tasso di cambio",
    description:
      "Valore di 1 unità della valuta del pagamento nella valuta della fattura. Lascia vuoto per usare il tasso registrato alla data del pagamento.",
    placeholder: "1,10",
  },
  requestKey: {
    label: "Chiave della richiesta",
    description:
      "Invia la stessa chiave per riprovare senza registrare due volte. Usa una chiave nuova per la prossima.",
  },
};
