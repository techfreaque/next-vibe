import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    publicCap: "limite-gratuito",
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
    planRoom: "Giornata sotto il piano: chi torna attende",
    planNewHour: "Nuovi utenti: decimo di quest'ora esaurito",
    planEvening: "Tenuto per la sera",
    newPeopleHour:
      "Nuovi utenti, ultimi 60 minuti: al massimo un decimo del giorno",
    planHint:
      "Chi torna può usare ora il {{percent}}% del suo limite giornaliero",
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
    allFreeUse: {
      content: "Tutti i crediti gratuiti di oggi, acquirenti inclusi",
    },
    freeUseSplit: "Persone senza piano {{people}}, acquirenti {{buyers}}",
    poolReduced:
      "Gli acquirenti ne hanno usati così tanti che oggi agli altri ne restano {{pool}} invece di {{cap}}",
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
    noData: "Oggi ancora niente.",
    success: {
      title: "Limite gratuito caricato",
      description: "Vedi quanto è stato usato oggi",
    },
    errors: {
      validation: {
        title: "Errore di convalida",
        description: "Controlla i valori inseriti",
      },
      network: {
        title: "Errore di rete",
        description: "Controlla la connessione e riprova",
      },
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Accedi per continuare",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Solo gli amministratori possono farlo",
      },
      notFound: {
        title: "Non trovato",
        description: "Nessun limite gratuito impostato",
      },
      server: {
        title: "Errore del server",
        description: "Il limite non è stato caricato. Riprova.",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Qualcosa non ha funzionato. Riprova.",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Prima salva o annulla le modifiche",
      },
      conflict: {
        title: "Conflitto",
        description: "Nel frattempo il limite è cambiato. Ricarica la pagina.",
      },
    },
  },
  settings: {
    rule: "Chi viene servito",
    ruleHint:
      "Prima i nuovi: una prima risposta finché il giorno ha crediti, gli altri in base a ciò che resta. A ore: le regole fino a gennaio 2027.",
    rules: {
      plan: "Prima i nuovi",
      hours: "A ore (vecchie regole)",
    },
    visitorLimits: "Limiti per visitatore e IP",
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
    reset: "Ripristina valori predefiniti",
    resetHint: "Salva per applicare i valori predefiniti.",
    saved: "Impostazioni del piano gratuito salvate",
  },
  post: {
    perDayUnit: "crediti al giorno",
    back: "Indietro",
    decrease: "Riduci di 100",
    increase: "Aumenta di 100",
    title: "Modifica il limite gratuito",
    titleShort: "Modifica limite",
    description:
      "Stabilisci quanti crediti al giorno possono usare insieme gli utenti senza acquisti",
    capAmount: {
      label: "Limite giornaliero (crediti)",
      description:
        "Crediti che tutti gli utenti senza acquisti possono usare insieme in un giorno",
      placeholder: "es. 500",
    },
    perLeadCap: {
      label: "Limite per visitatore (crediti al giorno)",
      description:
        "Crediti gratuiti che un singolo visitatore può usare in un giorno",
      placeholder: "es. 20",
    },
    perIpCap: {
      label: "Limite per IP (crediti al giorno)",
      description:
        "Crediti gratuiti che un singolo indirizzo IP può usare in un giorno",
      placeholder: "es. 40",
    },
    message: {
      content: "Risultato",
    },
    success: {
      title: "Limite salvato",
      description: "Il nuovo limite giornaliero vale da subito",
    },
    errors: {
      validation: {
        title: "Errore di convalida",
        description:
          "Ogni limite deve essere maggiore di 0 e inferiore a 10 miliardi di crediti.",
      },
      network: {
        title: "Errore di rete",
        description: "Controlla la connessione e riprova",
      },
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Accedi per continuare",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Solo gli amministratori possono farlo",
      },
      notFound: {
        title: "Non trovato",
        description: "Nessun limite gratuito impostato",
      },
      server: {
        title: "Errore del server",
        description: "Il limite non è stato salvato. Riprova.",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Qualcosa non ha funzionato. Riprova.",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Prima salva o annulla le modifiche",
      },
      conflict: {
        title: "Conflitto",
        description: "Nel frattempo il limite è cambiato. Ricarica la pagina.",
      },
    },
  },
  repository: {
    capAmountOverflow:
      "Uno dei limiti è troppo alto. Inserisci un importo più basso.",
    capUpdated: "Limite giornaliero impostato a {{capAmount}} crediti",
    heldByRunningReply:
      "Le richieste in corso tengono ancora impegnati i tuoi crediti. Aspetta che finiscano, poi invia di nuovo.",
    capUnavailable:
      "I crediti gratuiti sono temporaneamente indisponibili. Riprova più tardi.",
    getCapFailed: "Il limite gratuito non è stato caricato. Riprova.",
    updateCapFailed: "Il limite gratuito non è stato salvato. Riprova.",
    incrementFailed: "L'uso dei crediti gratuiti non è stato registrato",
  },
};
