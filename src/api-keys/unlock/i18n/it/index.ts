import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  reviewMail: {
    appealCooldown:
      "L’account resta limitato. È possibile presentare un altro ricorso dopo {{days}} giorni.",
    appeal: "Ricorso per lo sblocco dell’API {{id}}",
    check: "Verifica dell’identità per sbloccare l’API {{id}}",
    person: "Verifica manuale dell’identità per sbloccare l’API {{id}}",
    refund: "Ricorso per rimborso preventivo {{id}}",
    instructions:
      "Per prevenire gli acquisti con carte rubate, confronta il nome sul documento con quello sulla carta, verifica il volto e il codice scritto a mano e leggi eventuali ricorsi prima di decidere.",
    personInstructions:
      "Una persona deve verificare nome, dati della carta, volto nel selfie e codice prima di decidere. La verifica non può essere delegata a un’IA.",
    rejectReason: "Motivo del precedente rifiuto",
    message: "Messaggio dell’utente",
    document: "Documento di identità",
    absent: "Nessun allegato",
    selfie: "Selfie con documento e codice allegato",
    noSelfie: "Selfie mancante",
    code: "Codice scritto a mano atteso: {{code}}. Rifiuta se manca il volto, il documento o il codice esatto.",
    duplicates:
      "Altri account che hanno inviato lo stesso file: {{count}}. Verifica eventuali riutilizzi.",
    unique: "Nessun altro account ha inviato lo stesso file.",
    cards: "Pagamenti con carta, dal più recente",
    noCards: "Nessun pagamento trovato",
    holder: "Titolare della carta",
    approve: "Approva",
    reject: "Rifiuta",
    keep: "Conserva gli allegati nella casella di verifica fino al termine del controllo.",
    cleanup:
      "La decisione avvia la pulizia della casella. Se fallisce, elimina il messaggio e gli allegati a mano.",
    personTime: "Rispondi entro {{hours}} ore dall’invio, come promesso.",
    open: "Apri la verifica sul web",
    database:
      "Le foto sono nel database e verranno eliminate dopo la decisione.",
    refundDetails:
      "Esamina il ricorso {{id}} nella sezione dei ricorsi sul rischio di pagamento. Il documento e il selfie sono disponibili fino alla decisione.",
  },
  lockedCase: {
    refundSubject: "API bloccata dopo un rimborso o una contestazione",
    capSubject: "Un conto bloccato ha raggiunto il limite API",
    insufficientSubject:
      "La richiesta ha superato la quota residua di un conto bloccato",
    refundIntro:
      "Una richiesta /v1 è stata rifiutata perché il pagamento con carta di questo conto è stato rimborsato o contestato.",
    capIntro:
      "Un conto finanziato con carta ha esaurito la quota /v1 del periodo di attesa.",
    insufficientIntro:
      "Questa richiesta /v1 richiedeva più crediti di quelli rimasti sul conto bloccato.",
    lockedSince: "Bloccato dal",
    user: "Utente",
    unlockCondition:
      "Un nuovo pagamento con carta avvia un nuovo periodo di attesa. Anche una verifica d’identità approvata sblocca l’API.",
    allowance: "Quota residua",
    window: "Quota nel periodo di attesa",
    unlockAt: "Sblocco automatico",
    rejected:
      "Dopo il rifiuto della verifica d’identità, solo un ricorso accolto sblocca l’API.",
    waiting:
      "Dopo un rimborso o una contestazione, il prossimo pagamento con carta avvia un nuovo periodo di attesa.",
    cause:
      "I nuovi clienti con carta hanno {{window}} crediti per l’API fino alla fine dell’attesa. Il limite funziona come previsto.",
    ifNothing:
      "Non si rompe nulla. L’API rifiuta questo account finché non si sblocca, e la chat continua a funzionare.",
    step: "Guarda i pagamenti di questo account",
    stepEffect: "Serve solo se la persona ci scrive. Non cambia nulla.",
    stepLink: "Apri i pagamenti",
    over: "Concluso: {{subject}}",
  },
  tag: "Accesso API",
  enums: {
    unlockSource: {
      noCardPayment: "Nessun pagamento con carta",
      waitingPeriod: "Periodo di attesa concluso",
      verified: "Identità verificata",
      admin: "Account amministratore",
      locked: "Limitato",
    },
    verificationStatus: {
      pending: "In attesa di revisione",
      approved: "Approvata",
      rejected: "Respinta",
    },
    verificationKind: {
      idCheck: "Verifica dell’identità",
      appeal: "Richiesta di revisione",
      refundAppeal: "Riesame del rimborso",
    },
    unlockHold: {
      cardVerification: "Verifica dei pagamenti con carta",
      paymentRisk:
        "Verifica dell’identità richiesta dopo un pagamento con carta",
      rejectedCheck: "Verifica respinta",
      awaitingCardPayment:
        "Dopo un rimborso: in attesa di un nuovo pagamento con carta",
    },
    documentType: {
      passport: "Passaporto",
      idCard: "Carta d’identità",
      drivingLicence: "Patente di guida",
    },
    rejectReason: {
      nameMismatch: "il nome non corrisponde a quello del pagamento con carta",
      unreadable: "la foto è troppo sfocata o tagliata per poterla leggere",
      notAnId:
        "il file non è un passaporto, una carta d’identità o una patente",
      expired: "il documento è scaduto",
      other: "da questa foto non siamo riusciti a confermarlo",
    },
    decision: {
      approve: "Approva",
      reject: "Respingi",
    },
    reviewer: {
      ai: "Il mio documento lo controlla la nostra assistente IA Thea",
      person: "Voglio che il mio documento lo controlli una persona, non l’IA",
    },
  },
  errors: {
    validation: {
      title: "Controlla i dati",
      description: "Alcuni campi mancano o non sono validi.",
    },
    unauthorized: {
      title: "Prima accedi",
      description: "Accedi per vedere o sbloccare il tuo accesso API.",
    },
    server: {
      title: "Problema da parte nostra",
      description: "Non siamo riusciti a completare. Riprova tra un minuto.",
    },
    unknown: {
      title: "Errore imprevisto",
      description: "Qualcosa è andato storto. Riprova.",
    },
    network: {
      title: "Nessuna connessione",
      description: "Controlla la connessione e riprova.",
    },
    forbidden: {
      title: "Non consentito",
      description: "Il tuo account non può farlo.",
    },
    notFound: {
      title: "Non trovato",
      description: "Non troviamo questo account o questa verifica.",
    },
    conflict: {
      title: "Non possibile adesso",
      description:
        "È in conflitto con lo stato attuale. Ricarica la pagina e riprova.",
    },
    unsaved: {
      title: "Modifiche non salvate",
      description: "Prima invia o scarta le modifiche.",
    },
  },
  status: {
    title: "Sblocco API",
    titleShort: "Sblocco API",
    description:
      "Perché il tuo uso dell’API è limitato, quando si sblocca da solo e come anticiparlo con una verifica dell’identità facoltativa.",
    response: {
      status: "Stato dello sblocco",
    },
    success: {
      title: "Stato caricato",
      description: "Lo stato di sblocco della tua API è aggiornato.",
    },
    widget: {
      paymentRiskTitle: "Verifica la tua identità per usare l’API",
      cardVerificationError:
        "La tua banca non ha potuto confermare l’indirizzo di fatturazione dei primi due pagamenti con carta. Questa richiesta supera i {{remaining}} crediti API ancora disponibili. Il limite termina il {{date}} (UTC). Un pagamento verificato tramite 3D Secure o la verifica della tua identità possono rimuoverlo prima. Trovi i dettagli su {{url}}.",
      cardVerificationWhy:
        "La tua banca non ha potuto confermare l’indirizzo di fatturazione dei tuoi primi due pagamenti con carta. Il limite di crediti API resta valido fino alla data indicata. Può essere rimosso prima se la banca conferma un pagamento tramite 3D Secure o se la verifica della tua identità viene approvata.",
      paymentRiskWhy:
        "Serve a proteggerci dalle frodi con carte rubate. In attesa della verifica dell’identità, l’API può usare solo i crediti pagati in criptovaluta. Gli altri crediti restano disponibili nella chat.",
      paymentRiskError:
        "I crediti pagati in criptovaluta non bastano per questa richiesta API. Paga in criptovaluta o verifica la tua identità su {{url}} per usare i crediti pagati con carta.",
      cryptoCredits:
        "{{credits}} crediti pagati in criptovaluta disponibili per l’API.",
      paymentRiskVerify: "Avvia la verifica dell’identità",
      paymentRiskSupport: "Contatta l’assistenza per la verifica",
      lockedTitle: "Per ora il tuo uso dell’API è limitato",
      why: "Un pagamento con carta può arrivare da una carta rubata, e la frode spesso emerge solo dopo qualche giorno. Per questo l’API si sblocca del tutto {{days}} giorni dopo il primo pagamento con carta, da sola. I crediti pagati in crypto funzionano subito con l’API. La verifica dell’identità facoltativa apre prima l’accesso completo.",
      meanwhile:
        "Durante l’attesa, l’API e le istanze collegate condividono un limite di {{cap}} crediti. Qui puoi continuare a usare i tuoi crediti in chat.",
      usedInWindow:
        "{{spent}} crediti su {{cap}} usati tra API e istanze collegate",
      trusted:
        "In più {{credits}} crediti da pagamenti in cripto o regali, che l’API può usare per intero.",
      unlocksAt: "Si sblocca da solo il {{date}} (mancano {{remaining}}).",
      remainingDays: "{{count}} giorni",
      remainingHours: "{{count}} h",
      whyNoId:
        "Un pagamento con carta può arrivare da una carta rubata, e la frode spesso emerge solo dopo qualche giorno. Per questo l’API si sblocca del tutto {{days}} giorni dopo il primo pagamento con carta. I pagamenti in crypto valgono subito sull’API.",
      afterRefund:
        "Un pagamento su questo account è stato rimborsato o contestato. L’API completa si sblocca {{days}} giorni dopo il tuo prossimo pagamento con carta. I pagamenti in crypto valgono subito sull’API.",
      rejectedHold:
        "La tua verifica è stata respinta, quindi questo account non si sblocca da solo. Puoi chiederci di rivedere la decisione.",
      appealPending:
        "Hai chiesto un riesame il {{date}}. Una persona del nostro team leggerà la richiesta e ti scriverà per comunicarti l’esito.",
      appealRejected:
        "Abbiamo esaminato la tua richiesta e non possiamo sbloccare l’API.",
      appealHint:
        "Ci è sfuggito qualcosa? Spiegaci cosa dobbiamo sapere e una persona del nostro team riesaminerà il tuo caso.",
      appealCta: "Chiedi una revisione",
      appealLater: "Puoi chiedere una nuova revisione dal {{date}}.",
      idCheckSoon: "La verifica dell’identità arriva presto.",
      code: "Il tuo codice per il selfie:",
      codeHow:
        "Scrivi questo codice a mano su un foglietto. Poi scatta un selfie tenendo il documento e il foglietto, con viso, documento e codice leggibili. Esempio: un foglietto con scritto {{example}} accanto al tuo passaporto.",
      codeExpires: "Valido fino al {{date}}. Dopo ricevi un nuovo codice.",
      pending:
        "Hai inviato la verifica il {{date}}. La nostra assistente IA Thea se ne occupa e ti comunicheremo l’esito via e-mail.",
      pendingPerson:
        "Hai inviato la verifica il {{date}}. Una persona del nostro team se ne occupa e possono servire fino a {{hours}} ore. Ti comunicheremo l’esito via e-mail.",
      rejected:
        "Non siamo riusciti a confermare l’identità del titolare della carta.",
      verifyCta: "Sblocca prima con la verifica facoltativa",
      waitingTitle: "Accesso API completo dal {{date}}",
      idCheckOptional:
        "La verifica dell’identità è facoltativa. Senza, l’API si sblocca da sola in quella data.",
      unlockedTitle: "Accesso API completo",
      source: {
        noCardPayment:
          "Nessun pagamento con carta su questo account, quindi non c’è nulla da sbloccare.",
        waitingPeriod:
          "Sbloccato: il tuo primo pagamento con carta risale a più di {{days}} giorni fa.",
        verified: "Sbloccato grazie alla tua verifica dell’identità approvata.",
        appeal: "Sbloccato dopo l’esame della tua richiesta.",
        admin: "Account amministratore: mai limitato.",
      },
      loading: "Caricamento dello stato API…",
      remoteRiskError:
        "I crediti pagati in criptovaluta non bastano per questa richiesta API. Paga in criptovaluta o verifica la tua identità su {{url}} per usare i crediti pagati con carta.",
      remoteAllowanceError:
        "Il fornitore collegato limita l’uso dei crediti per evitare acquisti con carte rubate e i {{remaining}} crediti che ti restano non bastano per questa richiesta ({{url}}).",
      remoteWaitingError:
        "Il fornitore collegato limita l’uso dei crediti per {{days}} giorni dopo un pagamento con carta, perché le frodi con carte rubate spesso emergono solo dopo qualche giorno. I {{remaining}} crediti che ti restano non bastano per questa richiesta. L’accesso completo si apre da solo il {{date}} UTC. I crediti pagati in crypto funzionano subito, e la verifica dell’identità facoltativa apre prima l’accesso completo: {{url}}",
      remoteVerify: "Apri la verifica d’identità",
      remoteReviewPrivacy:
        "L’assistente IA Thea verifica il documento e il selfie usando il pagamento con carta e il codice monouso, e la decisione avvia la cancellazione delle foto dalla casella di verifica.",
      remoteErrorWithPrivacy: "{{reason}} {{privacy}}",
      reviewPrivacy:
        "La nostra assistente IA Thea verifica il documento e il selfie usando il pagamento con carta e il codice monouso. La decisione avvia la cancellazione delle foto dalla nostra casella di verifica, e puoi chiedere a una persona di riesaminare il caso.",
    },
  },
  submit: {
    title: "Sblocca l’API con la verifica dell’identità",
    titleShort: "Verifica identità",
    description:
      "Verifichiamo i documenti perché sono state usate carte rubate per acquistare crediti. La nostra assistente IA Thea verifica il documento e il selfie usando il pagamento con carta e il codice, e la decisione avvia la cancellazione delle foto dalla casella di verifica.",
    intro:
      "Verifichiamo i documenti perché sono state usate carte rubate per acquistare crediti. Invia una foto del passaporto, della carta d’identità o della patente e un selfie in cui mostri il documento e il codice.",
    privacy: {
      title: "Che fine fa la tua foto",
      aiReview:
        "La nostra assistente IA Thea confronta il nome sul documento con quello riportato nel pagamento, confronta il tuo volto con la foto del documento e verifica il codice scritto a mano. Poi decide se approvare la verifica.",
      provider:
        "Anthropic (USA) elabora le foto e i dati per il controllo con l’IA, direttamente o tramite OpenRouter.",
      human:
        "Se Thea respinge la verifica, puoi chiedere qui che una persona riesamini la decisione.",
      noStorage:
        "Le foto arrivano nella nostra casella di verifica. Nel database conserviamo il fascicolo della verifica.",
      deletion:
        "La decisione avvia la cancellazione dell’e-mail con le foto dalla nostra casella di verifica. Conserviamo il fascicolo e un’impronta digitale del file per rilevare quando più account inviano lo stesso documento.",
      redact:
        "Puoi oscurare il numero del documento. Lascia visibili il nome, la foto, il tipo di documento e la data di scadenza.",
      personReview:
        "Una persona del nostro team, il gestore del servizio, confronta il nome sul documento con quello del pagamento, il tuo volto con la foto del documento, verifica il codice scritto a mano e poi decide.",
      personNoAi:
        "Le tue foto non vanno a nessun fornitore di IA. Restano nel nostro database, sui nostri server in Germania, e solo il gestore le vede nella nostra area di amministrazione.",
      personDeletion:
        "Con la decisione cancelliamo le tue foto dal nostro database. Conserviamo il fascicolo e un’impronta digitale del file per rilevare quando più account inviano lo stesso documento.",
      linkPrefix: "Tutti i dettagli:",
      link: "Informativa sulla privacy, verifica dell’identità per l’API",
    },
    fields: {
      reviewer: {
        label: "Chi controlla il tuo documento",
        description:
          "Di norma lo controlla la nostra assistente IA Thea. Se scegli una persona, le tue foto non vanno a nessun fornitore di IA.",
      },
      documentType: {
        label: "Documento",
        description: "Quale documento c’è nella foto.",
      },
      document: {
        label: "Foto del documento",
        description:
          "JPG, PNG, WebP, HEIC o PDF, fino a 8 MB. Il lato con il tuo nome e la tua foto.",
        validation: {
          required: "Aggiungi una foto del documento.",
          tooLarge: "Il file supera gli 8 MB.",
        },
      },
      selfie: {
        label: "Selfie con documento e codice",
        description:
          "Tu, con il documento accanto a un foglietto su cui hai scritto a mano il codice monouso della pagina delle chiavi API. JPG, PNG, WebP o HEIC, fino a 8 MB.",
        validation: {
          required: "Aggiungi il selfie con documento e codice.",
        },
      },
      consent: {
        label:
          "Acconsento che l’assistente IA Thea esamini la foto del mio documento e i dati del pagamento con carta e decida se sbloccare il mio accesso all’API. Anthropic (USA) elabora le foto e i dati di verifica e posso chiedere a una persona di riesaminare la decisione.",
        description:
          "Consenso obbligatorio ai sensi degli articoli 6, paragrafo 1, lettera a, e 22, paragrafo 2, lettera c, del GDPR. Puoi revocarlo quando vuoi.",
        validation: {
          required:
            "Spunta la casella perché Thea possa esaminare il tuo documento.",
        },
      },
      biometricConsent: {
        label:
          "Acconsento che Thea confronti il mio volto nel selfie con la foto sul documento. Il confronto può comportare il trattamento di dati biometrici.",
        personLabel:
          "Acconsento che una persona del team di unbottled.ai confronti il mio volto nel selfie con la foto sul documento. Il confronto può comportare il trattamento di dati biometrici.",
        description:
          "Serve un consenso distinto (articolo 9, paragrafo 2, lettera a, del GDPR). La decisione avvia la cancellazione del selfie dalla casella di verifica.",
        validation: {
          required:
            "Spunta la casella perché Thea possa confrontare il selfie con il documento.",
        },
      },
    },
    response: {
      verificationId: "Verifica identità",
      status: "Stato",
    },
    backButton: "Indietro",
    submitButton: {
      label: "Invia per la verifica",
      loading: "Invio in corso…",
    },
    success: {
      title: "Verifica inviata",
      description:
        "La nostra assistente IA Thea verifica le foto usando il pagamento con carta e il codice. Ti comunicheremo l’esito via e-mail.",
    },
    done: "Grazie per aver inviato le foto. La nostra assistente IA Thea le verifica usando il pagamento con carta e il codice, poi ti comunicheremo l’esito via e-mail.",
    donePerson:
      "Grazie per aver inviato le foto. Una persona del nostro team le verifica usando il pagamento con carta e il codice. Possono servire fino a {{hours}} ore, poi ti comunicheremo l’esito via e-mail.",
    personTiming:
      "Se controlla una persona, possono servire fino a {{hours}} ore.",
    errors: {
      alreadyUnlocked:
        "Il tuo accesso API è già sbloccato. Nessuna verifica necessaria.",
      alreadyPending:
        "Hai già inviato una verifica. Aspetta l’esito prima di inviarne un’altra.",
      badDocument:
        "Non riusciamo a leggere questo file. Invia un JPG, PNG, WebP, HEIC o PDF fino a 8 MB.",
      badSelfie:
        "Non riusciamo a leggere il selfie. Invia un JPG, PNG, WebP o HEIC fino a 8 MB.",
      mailFailed:
        "Non siamo riusciti a inviare le foto alla casella di verifica. Riprova tra qualche minuto.",
      disabled:
        "Al momento non puoi caricare un documento d’identità. Trovi le istruzioni nella pagina «Chiavi API».",
      useAppeal:
        "La tua verifica è stata respinta. Invece di inviarne una nuova, chiedi una revisione.",
      selfieRequired:
        "Aggiungi il selfie con il documento e il codice scritto a mano. Ci servono entrambe le foto.",
      codeExpired:
        "Il tuo codice è scaduto. Ricarica la pagina per averne uno nuovo e rifai il selfie.",
    },
  },
  appeal: {
    title: "Chiedi la revisione della tua verifica",
    titleShort: "Chiedi revisione",
    description:
      "Verifichiamo i documenti perché sono state usate carte rubate per acquistare crediti. Se abbiamo respinto la tua verifica, puoi chiedere che una persona del nostro team riesamini la decisione.",
    intro:
      "Verifichiamo i documenti perché sono state usate carte rubate per acquistare crediti. Dicci cosa dobbiamo sapere e una persona del nostro team esaminerà la richiesta.",
    privacy: {
      decision:
        "Una persona del nostro team decide sul ricorso. Se invii nuove foto, le usiamo per controllare il pagamento con carta e la nostra assistente IA Thea può aiutare nel confronto.",
      deletion:
        "La decisione avvia la cancellazione delle nuove foto dalla casella di verifica. Conserviamo il tuo messaggio e il fascicolo, inclusa un’impronta digitale del file se hai inviato un nuovo documento.",
    },
    fields: {
      message: {
        label: "Il tuo messaggio",
        description: "Da 10 a 1.000 caratteri. Cosa dovremmo sapere?",
        placeholder:
          "La carta è della mia compagna, condividiamo questo account.",
        validation: {
          tooShort: "Scrivi almeno 10 caratteri.",
          tooLong: "Resta sotto i 1.000 caratteri.",
        },
      },
      documentType: {
        label: "Documento (facoltativo)",
        description: "Quale documento compare nella nuova foto.",
      },
      document: {
        label: "Nuova foto di un documento (facoltativa)",
        description:
          "JPG, PNG, WebP, HEIC o PDF, fino a 8 MB. Solo se una nuova foto aiuta.",
      },
      consent: {
        label:
          "Acconsento che unbottled.ai esamini le mie nuove foto e i dati del pagamento con carta per il mio ricorso. La decisione spetta a una persona e l’assistente IA Thea può aiutare nel confronto tramite Anthropic (USA).",
        description: "Serve solo se aggiungi una foto.",
      },
    },
    response: {
      verificationId: "Richiesta di revisione",
      status: "Stato",
    },
    backButton: "Indietro",
    submitButton: {
      label: "Invia richiesta",
      loading: "Invio in corso...",
    },
    success: {
      title: "Richiesta inviata",
      description:
        "Una persona del nostro team leggerà la tua richiesta e ti invierà l’esito via e-mail.",
    },
    done: "Grazie per averci spiegato cos’è successo. Una persona del nostro team esaminerà il ricorso e ti comunicherà l’esito via e-mail.",
    errors: {
      notRejected:
        "Puoi chiedere una revisione solo dopo una verifica respinta.",
      alreadyPending:
        "Hai già una richiesta in attesa. Aspetta l’esito prima di inviarne un’altra.",
      cooldown: "Puoi chiedere una nuova revisione dal {{date}}.",
      documentDisabled:
        "Il caricamento delle foto non è ancora disponibile. Invia il messaggio senza foto.",
      documentTypeRequired: "Scegli quale documento compare nella foto.",
      mailFailed:
        "Non siamo riusciti a inviare la richiesta alla casella di verifica. Riprova tra qualche minuto.",
    },
  },
  review: {
    list: {
      title: "Verifiche da esaminare",
      titleShort: "Verifiche",
      description:
        "Verifiche d’identità e ricorsi aiutano a prevenire gli acquisti con carte rubate. Le foto per le verifiche di Thea sono nella casella di verifica. Quelle delle verifiche che l’utente ha affidato a una persona si aprono qui.",
      response: {
        pending: "In attesa di decisione",
      },
      success: {
        title: "Elenco caricato",
        description: "Queste verifiche aspettano una decisione.",
      },
      widget: {
        cardHolderNames: "Titolari delle carte: {{names}}",
        empty: "Nessuna verifica in attesa.",
        submitted: "Inviata: {{date}}",
        selfie: "selfie allegato",
        sameDocument: "Stesso file inviato da altri account: {{count}}",
        approve: "Approva",
        reject: "Respingi",
        noDocument: "nessun documento",
        message: "Messaggio: {{message}}",
        code: "codice {{code}}",
        person: "verifica di una persona",
        viewPhotos: "Vedi foto",
      },
    },
    decide: {
      title: "Decidi una verifica",
      titleShort: "Decidi",
      description:
        "Approva o respingi la verifica o il ricorso. Salvando la decisione, il sistema tenta di cancellare dalla casella di verifica l’e-mail e gli eventuali allegati.",
      fields: {
        verificationId: {
          label: "Verifica identità",
          description: "L’id nell’oggetto dell’email di revisione.",
        },
        decision: {
          label: "Decisione",
          description: "Approvare sblocca subito l’API.",
        },
        rejectReason: {
          label: "Motivo (in caso di rifiuto)",
          description:
            "Obbligatorio per una verifica, facoltativo per una richiesta di revisione. L’utente lo vede nell’email con l’esito.",
        },
      },
      response: {
        status: "Stato",
        decidedAt: "Deciso il",
        documentDeleted: "Email di revisione cancellata",
      },
      backButton: "Indietro",
      submitButton: {
        label: "Salva decisione",
        loading: "Salvataggio…",
      },
      success: {
        title: "Decisione salvata",
        description: "L’utente riceve un’email con l’esito.",
      },
      widget: {
        deleted:
          "Abbiamo cancellato l’e-mail di verifica e gli eventuali allegati dalla casella di verifica.",
        notDeleted:
          "La cancellazione dalla casella di verifica non è stata confermata. Cancella l’e-mail a mano in quella casella.",
      },
      errors: {
        reasonRequired: "Scegli un motivo per il rifiuto.",
        notPending: "Questa verifica non esiste o è già stata decisa.",
        personOnly:
          "L’utente ha chiesto che una persona controlli il documento. Registra la decisione nel pannello di amministrazione web.",
      },
    },
    files: {
      title: "Foto della verifica",
      titleShort: "Foto",
      description:
        "Foto e dati di pagamento per una verifica di identità in attesa, affidata a una persona.",
      fields: {
        verificationId: {
          label: "Verifica",
          description:
            "L’id dell’e-mail di notifica o dell’elenco da esaminare.",
        },
      },
      response: {
        accountName: "Nome associato all’account",
        selfieCode: "Codice atteso nel selfie",
        cardHolderNames: "Nomi dei titolari delle carte",
        document: "Documento",
        selfie: "Selfie",
        details: "Account e pagamenti con carta",
      },
      backButton: "Indietro",
      success: {
        title: "Foto caricate",
        description: "Confrontale, poi approva o rifiuta.",
      },
      widget: {
        unavailable: "Non disponibile",
        personOnly:
          "L’utente ha chiesto una persona al posto dell’IA. Decidi tu e non passare mai queste foto a un’IA.",
        missing: "Nessuna foto salvata.",
        openFile: "Apri il file",
      },
      errors: {
        viewerOnly: "Solo un amministratore può aprire questi file.",
        notFound:
          "Nessuna verifica in attesa di una persona con questo id. Forse è già stata decisa o la sta esaminando Thea.",
      },
    },
  },
  waitOverride: {
    get: {
      title: "Attesa API per un account",
      titleShort: "Attesa",
      description:
        "Mostra quale attesa dopo il pagamento con carta vale per un account: il suo valore o quello globale.",
      success: {
        title: "Attesa caricata",
        description: "Questa è l’attesa che vale per questo account.",
      },
    },
    post: {
      title: "Imposta l’attesa API per un account",
      titleShort: "Imposta attesa",
      description:
        "Dai a un account un’attesa diversa dopo il pagamento con carta, o toglila per tornare al valore globale.",
      submitButton: {
        label: "Salva",
        loading: "Salvataggio…",
      },
      success: {
        title: "Attesa salvata",
        description: "L’API dell’account segue ora la nuova attesa.",
      },
    },
    fields: {
      userId: {
        label: "ID utente",
        description: "L’account da modificare.",
      },
      days: {
        label: "Attesa in giorni",
        description:
          "Giorni dal primo pagamento con carta prima che l’API completa si sblocchi. 0 la sblocca subito.",
      },
      clear: {
        label: "Usa l’attesa globale",
        description: "Toglie il valore specifico di questo account.",
      },
    },
    response: {
      overrideDays: "Valore specifico dell’account",
      globalDays: "Attesa globale",
      effectiveDays: "Attesa applicata",
    },
    widget: {
      days: "{{count}} giorni",
      none: "nessuno",
      change: "Modifica",
      explain:
        "Le frodi con carta spesso emergono solo qualche giorno dopo il pagamento. Un’attesa più breve per un account vuol dire che ti fidi di più.",
    },
    errors: {
      daysRequired:
        "Inserisci un numero di giorni o spunta la casella per toglierlo.",
    },
  },
  mail: {
    approved: {
      subject: "Il tuo accesso API è sbloccato",
      body: "La verifica dell’identità è andata a buon fine. L’API ora funziona con tutti i tuoi crediti: gli stessi modelli senza censura della chat, con la tua chiave.",
    },
    rejected: {
      subject: "Verifica non superata. La tua chat continua a funzionare.",
      body: "Non siamo riusciti a confermare che la carta sia tua, quindi l’API resta bloccata per ora. Chat e crediti non cambiano: continui a chattare senza censura.",
      next: "Hai due strade: presenta ricorso se la carta era tua, oppure usa subito l’API con crediti pagati in cripto.",
    },
    appealApproved: {
      subject: "Il tuo accesso API è sbloccato",
      body: "Abbiamo accolto il tuo ricorso. Ora puoi usare tutti i tuoi crediti tramite l’API.",
    },
    appealRejected: {
      subject: "La tua richiesta di revisione non è andata a buon fine",
      body: "Abbiamo esaminato il tuo ricorso e non abbiamo potuto sbloccare il tuo accesso all’API.",
      next: "Dal {{date}} puoi inviare una nuova richiesta dalla pagina delle chiavi API. I crediti pagati in cripto funzionano subito con l’API. Chat e crediti continuano a funzionare.",
    },
    deleted:
      "Dopo la decisione abbiamo cancellato la foto del documento e il selfie dalla nostra casella di verifica.",
    cta: {
      keys: "Apri le tue chiavi API",
      appeal: "Presenta ricorso",
      crypto: "Paga in cripto",
    },
    idReview:
      "Chiediamo di verificare l’identità perché sono state usate carte rubate per acquistare crediti. La nostra assistente IA Thea ha verificato il documento e il selfie usando il pagamento con carta e il codice monouso.",
    appealReview:
      "Verifichiamo i documenti perché sono state usate carte rubate per acquistare crediti. Una persona del nostro team ha esaminato il tuo ricorso.",
    appealPhotoReview:
      "Abbiamo usato le nuove foto che hai inviato per controllare il pagamento con carta.",
    deletionUnconfirmed:
      "Non abbiamo potuto confermare la cancellazione della foto del documento e del selfie dalla nostra casella di verifica.",
    idReviewPerson:
      "Chiediamo di verificare l’identità perché sono state usate carte rubate per acquistare crediti. Una persona del nostro team ha confrontato il documento e il selfie con il pagamento con carta e il codice monouso.",
    deletedPerson:
      "Dopo la decisione abbiamo cancellato la foto del documento e il selfie dal nostro database.",
    deletionUnconfirmedPerson:
      "Non abbiamo potuto confermare la cancellazione della foto del documento e del selfie dal nostro database. Li cancelleremo a mano.",
  },
};
