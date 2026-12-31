import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    publicCap: "pubblico-cap",
    admin: "admin",
  },
  get: {
    perDayUnit: "crediti/giorno",
    lead: "Visitatore",
    ip: "Indirizzo IP",
    globalCap: "Limite giornaliero raggiunto",
    leadCap: "Limite visitatore raggiunto",
    ipCap: "Limite IP raggiunto",
    singleRequest: "Richiesta troppo costosa",
    taper: "Riduzione serale: proposto un modello più leggero",
    highDemandCap: "Limite alta richiesta (vecchio)",
    tierLimit: "Limite giornaliero del livello raggiunto",
    slotFull: "Fascia oraria piena",
    stagePrompt: "Fascia affollata: avvisi attivi",
    stageLimited: "Fascia affollata: limiti giornalieri attivi",
    stageSlotFull: "Fascia esaurita",
    slotStepFull: "Quota dell'ora esaurita",
    slotReopenWait: "Attende il suo minuto di riapertura",
    newcomersFirst: "Attende dietro ai nuovi utenti",
    newcomerOnly: "Riservato ai nuovi utenti",
    failClosed: "Bloccato, controllo del limite fallito",
    poolReserved: "Crediti riservati",
    threshold50: "50% del limite usato (vecchio)",
    threshold80: "80% del limite usato",
    threshold100: "Limite esaurito",
    other: "Altro",
    changeCap: "Modifica limite",
    limits: "Limiti",
    capHint: "Condiviso da tutti i visitatori senza piano a pagamento",
    usedOfCap: "{{used}} su {{cap}} usati",
    exceededHint:
      "I visitatori gratuiti sono bloccati fino al reset giornaliero.",
    resetAt: "Ultimo reset {{time}}",
    title: "Limite giornaliero dell'uso gratuito",
    titleShort: "Limite gratuito",
    description:
      "Mostra i crediti gratuiti spesi oggi e il limite per tutti gli utenti",
    container: {
      title: "Limite giornaliero dell'uso gratuito",
      description:
        "Limite di spesa giornaliero globale per gli utenti non paganti",
    },
    spendToday: {
      content: "Speso oggi",
    },
    capAmount: {
      content: "Limite giornaliero",
    },
    remainingToday: {
      content: "Rimasto oggi",
    },
    percentUsed: {
      content: "Usato",
    },
    lastResetAt: {
      content: "Ultimo ripristino",
    },
    capExceeded: {
      content: "Limite superato",
    },
    perLeadCap: { content: "Limite per visitatore" },
    perIpCap: { content: "Limite per IP" },
    stage: { content: "Fase di quest'ora" },
    slotHourUtc: { content: "Ora della fascia (UTC)" },
    slotBudget: { content: "Budget orario" },
    slotCarryOver: { content: "Riporto" },
    slotAvailable: { content: "Disponibile in quest'ora" },
    slotSpend: { content: "Speso in quest'ora" },
    slotPressurePercent: { content: "Carico della fascia" },
    nextSlotAt: { content: "Prossima fascia" },
    slotReleased: { content: "Rilasciato finora" },
    slotReleaseStep: { content: "Quota di rilascio" },
    nextReleaseAt: { content: "Prossima quota" },
    stageSwitchedAt: { content: "Fase attiva da" },
    stageThresholds: { content: "Soglie delle fasi" },
    tierDailyLimits: { content: "Limiti giornalieri per livello" },
    funnel: { content: "Conversioni per fase" },
    stages: {
      normal: "Normale",
      prompt: "Affollato: avvisi",
      limited: "Affollato: limiti giornalieri",
      slotFull: "Fascia piena",
      exhausted: "Giornata esaurita",
    },
    slotTitle: "Fascia dalle {{from}} alle {{to}}",
    slotUsed: "{{spend}} su {{available}} ({{percent}}%)",
    slotSplit: "Budget {{budget}} + riporto {{carry}}",
    slotRelease:
      "Quota {{step}} di {{steps}}: {{released}} rilasciati, la prossima alle {{time}}",
    stageHint:
      "Avvisi al {{prompt}}%, limiti giornalieri al {{limited}}%, pausa al {{full}}%",
    phaseSwitchedAt: "Fase attiva da {{time}}",
    tierLimitsHint:
      "Limiti giornalieri nelle ore di punta: ospite {{guest}}, account {{account}}, newsletter {{newsletter}}",
    newcomersFirstHint:
      "Prima i nuovi utenti dal {{from}} al {{until}}: a ora piena aspetta chi oggi ha già usato {{credits}} crediti o più",
    funnelCols: {
      stage: "Fase",
      visitors: "Visitatori",
      clicked: "Clic",
      dismissed: "Chiusi",
      notify: "Richieste email (inviate)",
      signups: "Registrazioni",
      newsletter: "Newsletter",
      checkouts: "Checkout",
    },
    funnelHint:
      "Visitatori che in quella fase hanno visto un avviso o una scheda. Una conversione conta se il passo è arrivato dopo il primo avviso.",
    topSpenders: { content: "Chi ha speso di più oggi" },
    recentEvents: { content: "Ultimi blocchi e avvisi" },
    noData: "Ancora oggi niente.",
    success: {
      title: "Cap Status recuperato",
      description: "Stato di cappuccio libero pubblico recuperato con successo",
    },
    errors: {
      validation: {
        title: "Errore di convalida",
        description: "Parametri della richiesta non validi",
      },
      network: {
        title: "Errore di rete",
        description: "Collegamento di rete fallito",
      },
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Accedi per continuare",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Accesso all'amministratore richiesto",
      },
      notFound: {
        title: "Non trovato",
        description: "Configurazione del tappo non trovata",
      },
      server: {
        title: "Errore del server",
        description: "Non recuperato lo stato del cappuccio",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
      conflict: {
        title: "Conflitto",
        description: "Il conflitto di risorse",
      },
    },
  },
  settings: {
    pacing: "Distribuzione del budget",
    alerts: "Avvisi via email",
    hourlyWeights: "Pesi per ora (UTC)",
    promptPercent: "Mostra gli avvisi al (%)",
    limitedPercent: "Applica i limiti di livello al (%)",
    slotFullPercent: "Sospendi l’uso gratuito al (%)",
    guestDailyLimit: "Ospite (crediti/giorno)",
    accountDailyLimit: "Account (crediti/giorno)",
    newsletterDailyLimit: "Newsletter (crediti/giorno)",
    exhaustedPercent: "Esaurito quando resta (%)",
    taperStartPercent: "Riduci al raggiungimento della spesa giornaliera (%)",
    taperRequestPercent: "Per richiesta durante la riduzione (% del residuo)",
    taperMinCredits: "Tetto minimo per richiesta (crediti)",
    newcomersFirst: "Prima i nuovi utenti",
    newcomersFirstNote:
      "Quando l’ora è piena, aspetta chi oggi ha già usato questa quantità di crediti gratuiti. Chi ha acquistato non aspetta mai. Lascia vuote entrambe le date per disattivare.",
    newcomersFirstFrom: "Inizio",
    newcomersFirstUntil: "Fine",
    newcomersFirstCredits: "Nuovo utente sotto (crediti di oggi)",
    newcomersFirstError: "Indica un inizio e una fine successiva all’inizio.",
    dailyThresholds: "Soglie degli avvisi giornalieri (%)",
    hourlyAlertEnabled: "Email quando termina il budget orario",
    hourlyDigestHours: "Ore tra i riepiloghi",
    pool: "Fondo comune e riduzione",
    weightsHint:
      "I pesi vengono normalizzati al 100%. Ogni ora mostra la quota effettiva e i crediti prima del riporto.",
    weightsError: "Imposta almeno un peso maggiore di zero.",
    weightRange: "Inserisci 24 pesi da 0 a 100.",
    stageError:
      "La soglia degli avvisi deve precedere quella dei limiti, che non può superare la soglia di sospensione.",
    hourPreview: "{{percent}}% · {{credits}} crediti",
    dailyThresholdHint:
      "Separa le percentuali intere con virgole. Lascia vuoto per disattivare gli avvisi giornalieri.",
    dailyThresholdError: "Inserisci percentuali intere da 1 a 100.",
    reset: "Ripristina valori predefiniti",
    resetHint: "Salva per applicare i valori predefiniti.",
    saved: "Impostazioni del piano gratuito salvate",
  },
  post: {
    perDayUnit: "crediti al giorno",
    back: "Indietro",
    decrease: "Riduci di 100",
    increase: "Aumenta di 100",
    title: "Aggiornamento pubblico Free-Tier Cap",
    titleShort: "Aggiornamento Cap",
    description:
      "Aggiornare il berretto giornaliero di spesa di credito globale per gli utenti non paganti",
    capAmount: {
      label: "Daily Cap (crediti)",
      description:
        "Crediti massimi utenti non paganti possono spendere collettivamente al giorno",
      placeholder: "ad esempio 500",
    },
    perLeadCap: {
      label: "Per-Lead Daily Cap (crediti)",
      description:
        "Max crediti gratuiti un ospite / carico può bruciare al giorno",
      placeholder: "per esempio 20",
    },
    perIpCap: {
      label: "Per- IP Daily Cap (crediti)",
      description: "Max crediti gratuiti uno IP può bruciare al giorno",
      placeholder: "ad esempio 40",
    },
    message: {
      content: "Risultato",
    },
    success: {
      title: "Cap Aggiornato",
      description: "Tappo giornaliero aggiornato con successo",
    },
    errors: {
      validation: {
        title: "Errore di convalida",
        description:
          "Ogni limite deve essere maggiore di 0 e inferiore a 10 miliardi di crediti.",
      },
      network: {
        title: "Errore di rete",
        description: "Collegamento di rete fallito",
      },
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Accedi per continuare",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Accesso all'amministratore richiesto",
      },
      notFound: {
        title: "Non trovato",
        description: "Configurazione del tappo non trovata",
      },
      server: {
        title: "Errore del server",
        description: "Non è riuscito ad aggiornare il tappo",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Hai modifiche non salvate",
      },
      conflict: {
        title: "Conflitto",
        description: "Il conflitto di risorse",
      },
    },
  },
  repository: {
    capAmountOverflow:
      "Uno dei limiti è troppo alto. Inserisci un importo più basso.",
    capUpdated: "Tappo giornaliero impostato su crediti {{capAmount}}",
    heldByRunningReply:
      "Le richieste in corso tengono ancora impegnati i tuoi crediti. Aspetta che finiscano, poi invia di nuovo.",
    capUnavailable:
      "I crediti gratuiti sono temporaneamente indisponibili. Riprova più tardi.",
    getCapFailed:
      "Non riuscita a recuperare la configurazione del cappuccio free-tier",
    updateCapFailed:
      "Non è riuscito ad aggiornare il tappo di livello gratuito",
    incrementFailed: "Non ha registrato la spesa free-tier",
  },
};
