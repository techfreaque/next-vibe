import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  guardianConsent:
    "Se hai meno di 18 anni, puoi fare acquisti o attivare abbonamenti solo con il consenso di un genitore o di chi ti rappresenta per legge.",
  // Main checkout titles and descriptions
  title: "Crea il pagamento per l’abbonamento",
  titleShort: "Pagamento",
  description: "Crea una sessione di pagamento Stripe per l’abbonamento",
  category: "Abbonamento",

  // Tags
  tags: {
    subscription: "abbonamento",
    checkout: "checkout",
    stripe: "stripe",
  },

  // Form configuration
  form: {
    title: "Configurazione del pagamento",
    description: "Configura i parametri della sessione di pagamento",
    fields: {
      planId: {
        label: "Piano di abbonamento",
        description: "Seleziona il piano di abbonamento",
        placeholder: "Scegli un piano",
      },
      billingInterval: {
        label: "Frequenza di fatturazione",
        description: "Seleziona la frequenza di fatturazione",
        placeholder: "Scegli la frequenza di fatturazione",
      },
      payOnce: {
        label: "Paga una volta per 30 giorni",
        description:
          "UPI, solo in India. Un pagamento copre 30 giorni di un piano mensile e non si rinnova mai.",
      },
      prefillPaymentEmail: {
        label: "Inserisci la mia email nella pagina di pagamento",
        description:
          "Solo per crypto e carta tramite NOWPayments. Inviamo la tua email confermata a ChangeNOW, che gestisce quella pagina di pagamento, così non devi digitarla. Se lo disattivi, il campo resta vuoto.",
      },
      provider: {
        label: "Servizio di pagamento",
        description: "Scegli come pagare",
        placeholder: "Seleziona il servizio di pagamento",
      },
      metadata: {
        label: "Metadati",
        description: "Metadati aggiuntivi per la sessione di pagamento",
        placeholder: "Inserisci i metadati come JSON",
      },
    },
  },

  // Response fields
  response: {
    success: "Sessione di pagamento creata",
    sessionId: "ID della sessione Stripe",
    checkoutUrl: "URL della pagina di pagamento",
    message: "Messaggio di stato",
  },

  // Error types
  errors: {
    validation: {
      title: "Errore di convalida",
      description: "Parametri della richiesta non validi",
    },
    network: {
      title: "Errore di rete",
      description: "Errore di connessione di rete",
    },
    unauthorized: {
      title: "Autenticazione richiesta",
      description: "Accedi per continuare",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Accesso non consentito",
    },
    notFound: {
      title: "Non trovato",
      description: "Risorsa non trovata",
    },
    serverError: {
      title: "Errore del server",
      description: "Si è verificato un errore interno del server",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Si è verificato un errore sconosciuto",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Hai modifiche non salvate",
    },
    conflict: {
      title: "Conflitto",
      description: "I dati sono in conflitto",
    },
  },

  // Success types
  success: {
    title: "Operazione riuscita",
    description: "Sessione di pagamento creata",
  },

  // POST endpoint specific translations
  post: {
    title: "Crea una sessione di pagamento",
    description: "Crea una nuova sessione di pagamento per l’abbonamento",
    form: {
      title: "Configurazione della sessione di pagamento",
      description: "Configura i parametri della sessione di pagamento",
    },
    response: {
      title: "Risposta della sessione di pagamento",
      description: "Dati restituiti dalla sessione di pagamento",
    },
    errors: {
      planUnknown:
        "Non siamo riusciti a leggere il tuo piano attuale, quindi non abbiamo aperto nessun pagamento. Non ti è stato addebitato nulla. Riprova tra poco.",
      alreadySubscribed: {
        detail: "Hai già un abbonamento attivo (utente {{userId}})",
        title: "Abbonamento già attivo",
        description: "Hai già un abbonamento attivo",
      },
      validation: {
        title: "Errore di convalida",
        description: "Parametri di pagamento non validi",
        reason: {
          yearlyNotAvailable:
            "La fatturazione annuale è disponibile solo per il piano {{plan}}. Scegli il pagamento mensile.",
        },
      },
      network: {
        title: "Errore di rete",
        description: "Errore di connessione di rete",
      },
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Accedi per continuare",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Accesso non consentito",
      },
      notFound: {
        detail: "Nessun account trovato per l'utente {{userId}}",
        title: "Non trovato",
        description: "Sessione di pagamento non trovata",
      },
      server: {
        detail: "Impossibile avviare il pagamento: {{error}}",
        title: "Errore del server",
        description: "Si è verificato un errore interno del server",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore sconosciuto",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
      conflict: {
        title: "Conflitto",
        description: "I dati sono in conflitto",
      },
    },
    success: {
      title: "Operazione riuscita",
      description: "Sessione di pagamento creata",
    },
  },

  // General error message
  error: "Si è verificato un errore durante il pagamento",
  errorDetail: "Pagamento non riuscito: {{error}}",

  // Subscription plan labels
  plans: {
    starter: {
      title: "Starter",
    },
    plus: {
      title: "Plus",
    },
    pro: {
      title: "Pro",
    },
    ultra: {
      title: "Ultra",
    },
  },

  enums: {
    paymentProvider: {
      stripe: "Stripe",
      nowpayments: "NowPayments",
      whop: "Whop",
    },
  },

  // Billing interval labels
  billing: {
    monthly: "Mensile",
    yearly: "Annuale",
  },
  partialCrypto: {
    shortfall: "Mancano {{shortfall}} {{currency}}.",
    proportional: "Sono stati aggiunti {{credits}} crediti su {{fullCredits}}.",
    scheduled:
      "{{credits}} crediti su {{fullCredits}} saranno aggiunti all’inizio del periodo pagato.",
    active:
      "Il piano è stato attivato per il normale periodo di fatturazione. Il prossimo rinnovo sarà a prezzo pieno.",
    remainderHelp: "Contatta l’assistenza per saldare l’importo rimanente",
    credited: "Abbiamo aggiunto {{credits}} crediti al tuo saldo.",
    title: "Pagamento in criptovaluta incompleto",
    checkTitle: "Controlla il pagamento in criptovaluta",
    reference: "Riferimento NOWPayments {{paymentId}}.",
    amounts: "Ricevuti {{received}} su {{expected}} {{currency}}.",
    body: "Questi pagamenti non hanno ancora aggiunto crediti. Contatta l’assistenza prima di inviare altri fondi.",
    checkBody:
      "L’aggiornamento del pagamento può richiedere qualche istante. Aggiorna questa pagina per verificarne lo stato oppure contatta l’assistenza prima di inviare altri fondi.",
    support: "Contatta l’assistenza",
    sendExact:
      "Per i pagamenti in criptovaluta, assicurati che NOWPayments riceva l’intero importo indicato al momento del pagamento. Se il portafoglio o la piattaforma trattiene una commissione di prelievo, aggiungila all’importo da inviare.",
  },
  availability: {
    purchaseDeclined:
      "Per questo acquisto il pagamento con carta non è disponibile. Per assistenza, contattaci dal tuo account.",
    purchaseDeclinedCrypto:
      "Per questo acquisto il pagamento con carta non è disponibile. Se tra i metodi di pagamento trovi le criptovalute, puoi usare quell’opzione. Puoi anche contattarci dal tuo account.",
    purchaseDeclinedForNow:
      "In questo momento non è possibile pagare con carta. Non è stato addebitato nulla. Riprova con la carta tra {{minutes}} minuti.",
    upiLabel: "UPI",
    upiDescription:
      "Un solo pagamento per {{days}} giorni. Non si rinnova da solo. Paghi in rupie al cambio di Whop.",
    upiUnavailable:
      "UPI funziona solo in India e per i piani mensili. Scegli un altro metodo di pagamento.",
    cardRenewsDescription:
      "Visa, Mastercard e altre. Si rinnova ogni mese finché non disdici.",
    whopCardLabel: "Carta",
    whopCardDescription:
      "Visa, Mastercard e altre. Pagamento sicuro tramite Whop.",
    cardPaused:
      "I pagamenti con carta sono sospesi per ora. Con le criptovalute paghi subito.",
    cardPausedError:
      "I pagamenti con carta sono sospesi per ora. Scegli le criptovalute per completare l'acquisto.",
    cardBlocked:
      "I pagamenti con carta sono disattivati su questo account per proteggere dalle frodi con carte rubate. Puoi comunque pagare in criptovalute.",
    cardBlockedNoCrypto:
      "I pagamenti con carta sono disattivati su questo account per proteggere dalle frodi con carte rubate.",
    cardBlockedAppeal: "Fai ricorso contro questa decisione",
    prefillEmail:
      "Inserisci la mia email nella pagina di pagamento (inviata a ChangeNOW)",
    continueToPayment: "Vai al pagamento",
    nowpaymentsCardLabel: "Carta o criptovalute (NOWPayments)",
    nowpaymentsCardDescription:
      "Visa, Mastercard, Apple Pay, Google Pay oppure Bitcoin, Ethereum e altre",
    cryptoAmountBelowMinimum:
      "Questo importo è sotto il minimo per le criptovalute. Aggiungi un pacchetto o scegli un piano più grande.",
    providerFailedError:
      "Il pagamento con carta non risponde in questo momento. Riprova tra un minuto o paga in cripto.",
    cryptoFailedError:
      "Il pagamento in cripto non risponde in questo momento. Riprova tra un minuto.",
  },
  processing: {
    bankAlreadyPending:
      "Per questo acquisto c’è già un addebito bancario in corso. Attendi che il pagamento si concluda prima di riprovare.",
    failed:
      "Il pagamento non è andato a buon fine. Puoi provare un altro metodo.",
    title: "Pagamento in elaborazione",
    bank: "Un addebito diretto richiede in genere da 2 a 5 giorni lavorativi. Alcune banche impiegano più tempo.",
    delayed:
      "Il gestore sta ancora elaborando il pagamento. Potrebbero volerci alcuni giorni lavorativi.",
    plan: "L’abbonamento si attiva automaticamente appena il pagamento viene confermato.",
    credits:
      "I crediti vengono aggiunti automaticamente appena il pagamento viene confermato.",
    switchCard: "Paga subito con carta",
    switchHelp:
      "Se entrambi i pagamenti vanno a buon fine, te ne rimborseremo uno.",
    switchError:
      "Impossibile aprire il pagamento con carta. Riprova o attendi la conferma del pagamento.",
  },
  retry: {
    pendingItem: "{{item}}: non ancora pagato",
    failedItem: "{{item}}: pagamento non riuscito",
    failedTitle: "Il pagamento non è andato a buon fine",
    pendingTitle: "Il pagamento non è completato",
    nothingCharged: "Non è stato addebitato nulla.",
    confirmingTitle: "Stiamo confermando il pagamento",
    confirmingBody: "Ci vuole qualche secondo.",
    confirmingSlow:
      "La conferma richiede ancora un po'. Ti scriviamo appena è fatta.",
    idCheck: "Richiedi una verifica dell'identità",
    pendingBody: "Riprendi da dove avevi lasciato o paga in un altro modo.",
    reason: {
      funds: "La tua banca dice che sulla carta non ci sono fondi sufficienti.",
      bankDeclined: "La tua banca ha rifiutato il pagamento.",
      notAllowed:
        "La tua carta blocca questo tipo di acquisto. I pagamenti online o esteri sono spesso disattivati nell'app della banca.",
      security:
        "La tua banca l'ha fermato per sicurezza. Approvalo nell'app della banca o usa un'altra carta.",
      cardDetails:
        "I dati della carta non sono passati. Controlla numero, scadenza e CVC.",
      other: "Il pagamento è stato rifiutato.",
      verificationFailed:
        "La verifica con la tua banca non è stata completata.",
      verificationExpired:
        "Il tempo per completare la verifica con la tua banca è scaduto.",
      reviewVoided:
        "Il nostro controllo di sicurezza ha fermato questo pagamento.",
    },
    resumeCheckout: "Torna al pagamento",
    resumeCheckoutHint:
      "La tua scelta viene mantenuta. Nella pagina di pagamento trovi i metodi disponibili.",
    retryCard: "Riprova con la carta",
    retryCardHint: "Un'altra carta funziona sulla stessa pagina.",
    payCrypto: "Paga in cripto",
    payCryptoHint:
      "Bitcoin, USDT, Ethereum e oltre 100 monete. Nessuna banca in mezzo.",
    packMethods:
      "La carta continua a non funzionare? La stessa pagina di pagamento accetta anche Apple Pay, Google Pay e, in alcuni paesi, l'addebito diretto SEPA.",
    planMethods:
      "I piani si rinnovano a ogni periodo, quindi servono carta o cripto.",
    seePlans: "Vedi i piani",
    seePacks: "Compra crediti",
    dismiss: "Non ora",
    opening: "Apertura del pagamento",
  },
};
