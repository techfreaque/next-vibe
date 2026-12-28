import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Agente",
  tags: {
    policy: "Politica d'uso",
  },
  sources: {
    "claude-code": "Claude Code",
    codex: "Codex",
    "antigravity-google": "Antigravity (Google)",
    "antigravity-claude": "Antigravity (Claude)",
  },
  overrideModes: {
    "free-today": "Libero oggi (fino a mezzanotte)",
    "burn-until-reset": "Consuma fino al reset",
    pause: "Metti in pausa la fonte",
    clear: "Rimuovi eccezione",
    none: "Nessuna",
  },
  reasons: {
    eligible: "Idoneo",
    paused: "In pausa",
    unknown: "Quota sconosciuta",
    exhausted: "Esaurito",
    reserve: "Riserva proprietario",
    pace: "Oltre il ritmo",
    source_weekly_budget: "Budget settimanale della fonte raggiunto",
    source_run_budget: "Limite per esecuzione superato",
    grant_required: "Autorizzazione utente richiesta",
    grant_denied: "Autorizzazione utente disabilitata",
    grant_weekly_budget: "Budget settimanale utente raggiunto",
    raw_host_tools_forbidden: "Gli strumenti host richiedono il proprietario",
  },
  windows: {
    weekly: "Settimanale",
    fiveHour: "Cinque ore",
  },
  settings: {
    get: {
      title: "Politiche d'uso delle fonti",
      titleShort: "Politica d'uso",
      description:
        "Visualizza il ritmo quota per fonte, la riserva proprietario, le eccezioni attive, i budget monetari e le autorizzazioni utente.",
      success: {
        title: "Politiche caricate",
        description: "Politiche di ritmo e autorizzazioni utente caricate.",
      },
      fields: {
        refresh: {
          label: "Aggiorna quote provider",
          description:
            "Richiedi letture aggiornate di Codex e Antigravity prima della valutazione.",
        },
        policies: { label: "Politiche delle fonti" },
        grants: { label: "Autorizzazioni utente" },
        recommend: { label: "Fonte autonoma consigliata" },
        recommendOwnerInteractive: {
          label: "Fonte consigliata per il proprietario",
        },
        evaluatedAt: { label: "Valutato il" },
      },
      widget: {
        back: "Indietro",
        refreshButton: "Aggiorna",
        editPolicy: "Modifica politica",
        setOverride: "Eccezione",
        manageGrants: "Autorizzazioni",
        configuredSources: "Fonti configurate",
        activeOverrides: "Eccezioni attive",
        grantedUsers: "Autorizzazioni attive",
        recommendedLabel: "Consiglio autonomo",
        ownerRecommendedLabel: "Consiglio proprietario",
        unavailable: "Non disponibile",
        usedTargetSummary: "{{used}}% usato / obiettivo {{target}}%",
        usedNoTargetSummary: "{{used}}% usato",
        ceilingSummary: "Tetto autonomo {{ceiling}}%",
        reserveValue: "{{percent}}% riserva",
        resetDayReserveValue: "{{percent}}% riserva giorno di reset",
        burnHoursValue: "{{hours}}h fine finestra",
        overrideActive: "{{mode}} fino a {{expiresAt}}",
        overrideNone: "Nessuna eccezione attiva",
        budgetsSummary: "Settimanale {{weekly}} · Per esecuzione {{perRun}}",
        noLimit: "Nessun limite",
        hostToolsNotice:
          "Le autorizzazioni utente consentono solo l'accesso al modello e non sbloccano mai strumenti host o opzioni repository.",
        emptyGrants: "Nessuna autorizzazione utente configurata.",
        grantAllowed: "Consentito",
        grantDenied: "Negato",
        grantBudget: "Limite settimanale: {{budget}}",
        noGrantsYet:
          "Solo il proprietario può usare le fonti di abbonamento finché non viene aggiunta un'autorizzazione.",
        pausedLabel: "In pausa",
        enabledLabel: "Ritmo attivo",
        disabledLabel: "Ritmo disattivato",
        timezoneLabel: "Fuso orario",
        resetsAtLabel: "Reset alle",
        statusLabel: "Stato",
        reserveLabel: "Riserva effettiva",
        overrideLabel: "Eccezione attiva",
        budgetsLabel: "Budget",
      },
    },
    put: {
      title: "Aggiorna politica della fonte",
      titleShort: "Modifica politica",
      description:
        "Configura ritmo, riserva proprietario, riserva giorno di reset, ore finali, fuso orario e budget USD opzionali.",
      success: {
        title: "Politica salvata",
        description: "Politica di ritmo e budget aggiornata.",
      },
      submit: "Salva politica",
      fields: {
        source: {
          label: "Fonte",
          description:
            "Identificatore della fonte (es. claude-code, codex, antigravity-google, antigravity-claude).",
        },
        enabled: {
          label: "Ritmo attivo",
          description:
            "Distribuisci l'uso autonomo in modo uniforme sulle finestre settimanale e di cinque ore.",
        },
        reservePercent: {
          label: "Riserva proprietario (%)",
          description:
            "Percentuale riservata alle richieste interattive dirette del proprietario (1-100).",
        },
        resetDayReservePercent: {
          label: "Riserva giorno di reset (%)",
          description:
            "Riserva inferiore opzionale dopo la mezzanotte locale del giorno di reset settimanale.",
        },
        burnHours: {
          label: "Ore di consumo finale",
          description:
            "Ore prima del reset settimanale in cui il ritmo lineare sale fino alla riserva (0-168).",
        },
        timezone: {
          label: "Fuso orario proprietario",
          description:
            "Fuso orario IANA usato per scadenze a mezzanotte locale e giorno di reset (es. Europe/Vienna).",
        },
        maxValuePerRunUsd: {
          label: "Valore massimo per esecuzione (USD)",
          description:
            "Tetto facoltativo per ogni esecuzione, calcolato al prezzo di listino in USD.",
        },
        weeklyBudgetUsd: {
          label: "Budget settimanale (USD)",
          description: "Budget settimanale opzionale in USD per questa fonte.",
        },
      },
    },
  },
  override: {
    post: {
      title: "Imposta eccezione fonte",
      titleShort: "Eccezione fonte",
      description:
        "Sovrascrivi temporaneamente il ritmo con free-today, burn-until-reset, pause o rimuovi l'eccezione attiva.",
      success: {
        title: "Eccezione aggiornata",
        description: "Eccezione di ritmo aggiornata.",
      },
      submit: "Applica eccezione",
      cleared: "Eccezione rimossa per {{source}}.",
      applied: "Eccezione {{mode}} attiva per {{source}} fino a {{expiresAt}}.",
      fields: {
        source: {
          label: "Fonte",
          description: "Fonte su cui applicare o rimuovere l'eccezione.",
        },
        mode: {
          label: "Modalità eccezione",
          description:
            "free-today scade a mezzanotte locale o al reset; burn-until-reset al reset settimanale; pause blocca tutto; clear rimuove.",
        },
        override: { label: "Eccezione attiva" },
        timezone: { label: "Fuso orario" },
      },
      errors: {
        burnRequiresReset:
          "Impossibile impostare burn-until-reset per {{source}}: nessun timestamp futuro di reset settimanale disponibile. Aggiorna prima l'uso.",
      },
    },
  },
  grants: {
    get: {
      title: "Autorizzazioni fonti utente",
      titleShort: "Autorizzazioni",
      description:
        "Elenca le autorizzazioni di accesso alle fonti per utente e i budget settimanali opzionali.",
      success: {
        title: "Autorizzazioni caricate",
        description: "Autorizzazioni utente caricate.",
      },
      fields: {
        userId: {
          label: "ID utente",
          description: "Filtro UUID utente opzionale.",
        },
        source: {
          label: "Fonte",
          description: "Filtro fonte opzionale.",
        },
        grants: { label: "Autorizzazioni" },
      },
      widget: {
        back: "Indietro",
        addGrant: "Imposta autorizzazione",
        revoke: "Revoca",
        empty: "Nessuna autorizzazione corrispondente.",
        hostToolsNotice:
          "Le autorizzazioni consentono solo l'accesso ai modelli; strumenti host e opzioni repository restano riservati al proprietario.",
      },
    },
    put: {
      title: "Imposta autorizzazione utente",
      titleShort: "Imposta autorizzazione",
      description:
        "Consenti o nega l'accesso di un utente a una fonte con budget settimanale USD opzionale. Non sblocca mai strumenti host.",
      success: {
        title: "Autorizzazione salvata",
        description: "Autorizzazione utente salvata.",
      },
      submit: "Salva autorizzazione",
      fields: {
        userId: {
          label: "ID utente",
          description: "UUID dell'utente locale.",
        },
        source: {
          label: "Fonte",
          description: "Identificatore fonte (es. claude-code o codex).",
        },
        allowed: {
          label: "Consentito",
          description: "Consenti o nega esplicitamente l'accesso alla fonte.",
        },
        weeklyValueBudgetUsd: {
          label: "Budget settimanale (USD)",
          description:
            "Budget settimanale opzionale in USD per questo utente su questa fonte.",
        },
      },
      errors: {
        userNotFound: "Utente {{userId}} non trovato.",
      },
    },
    delete: {
      title: "Elimina autorizzazione utente",
      titleShort: "Elimina autorizzazione",
      description: "Rimuovi un'autorizzazione fonte utente.",
      success: {
        title: "Autorizzazione eliminata",
        description: "Autorizzazione utente rimossa.",
      },
      submit: "Elimina autorizzazione",
      fields: {
        userId: {
          label: "ID utente",
          description: "UUID dell'utente.",
        },
        source: {
          label: "Fonte",
          description: "Identificatore fonte.",
        },
        deleted: { label: "Eliminato" },
      },
    },
  },
  errors: {
    unknownSource:
      "Fonte sconosciuta '{{source}}'. Fonti valide: {{validSources}}.",
    policyUnavailable:
      "Impossibile leggere le regole della fonte. Riprova quando saranno di nuovo disponibili.",
    validation: {
      title: "Errore di validazione",
      description:
        "Controlla fonte, valori di ritmo, fuso orario o dati autorizzazione.",
    },
    unauthorized: {
      title: "Non autorizzato",
      description:
        "Accedi come proprietario dell'istanza per gestire le politiche.",
    },
    forbidden: {
      title: "Vietato",
      description:
        "Solo i proprietari possono visualizzare o modificare le politiche d'uso.",
    },
    notFound: {
      title: "Non trovato",
      description: "Utente o record politica non trovato.",
    },
    internal: {
      title: "Errore politica",
      description: "Impossibile leggere o salvare la politica d'uso.",
    },
    network: {
      title: "Errore di rete",
      description: "Impossibile raggiungere il server.",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Si è verificato un errore imprevisto.",
    },
    unsaved: {
      title: "Modifiche non salvate",
      description: "Rilevato conflitto di modifiche non salvate.",
    },
    conflict: {
      title: "Conflitto",
      description: "Si è verificato un aggiornamento in conflitto.",
    },
    admission: {
      paused:
        "{{model}} ({{source}}) è in pausa per eccezione fino a {{overrideExpiry}}. {{details}}",
      exhausted:
        "La quota {{window}} di {{model}} ({{source}}) è esaurita ({{used}}% usato, reset {{resetsAt}}). {{details}}",
      reserve:
        "La quota {{window}} di {{model}} ({{source}}) ha raggiunto la riserva proprietario ({{used}}% usato, {{reserve}}% riserva, obiettivo {{target}}, reset {{resetsAt}}). Le richieste interattive dirette del proprietario possono ancora usare la riserva. {{details}}",
      pace: "La quota {{window}} di {{model}} ({{source}}) supera il ritmo obiettivo ({{used}}% usato vs {{target}}, {{reserve}}% riserva, reset {{resetsAt}}). Le esecuzioni autonome potranno ripartire dal {{resumesAt}}. {{details}}",
      unknown:
        "{{model}} ({{source}}) non ha uno snapshot di reset quota valido per il ritmo autonomo ({{reserve}}% riserva). Aggiorna l'uso o esegui in modo interattivo come proprietario. {{details}}",
      probeFailed:
        "{{model}} ({{source}}) non ha una misura aggiornata della quota per il ritmo autonomo ({{reserve}}% riserva): il controllo in tempo reale è fallito con {{error}}. Eseguilo in modo interattivo come proprietario o sistema la CLI. {{details}}",
      sourceWeeklyBudget:
        "{{model}} ({{source}}) ha raggiunto il budget settimanale ({{usedUsd}} / {{budgetUsd}}). {{details}}",
      sourceRunBudget:
        "{{model}} ({{source}}) supera il limite per esecuzione ({{estimatedUsd}} > {{maxUsd}}). {{details}}",
      grantRequired:
        "{{model}} ({{source}}) richiede un'autorizzazione esplicita del proprietario per il tuo account.",
      grantDenied:
        "L'accesso del tuo account a {{model}} ({{source}}) è disabilitato dalla politica del proprietario.",
      grantWeeklyBudget:
        "Il tuo budget settimanale per {{model}} ({{source}}) è stato raggiunto ({{usedUsd}} / {{budgetUsd}}).",
      rawHostToolsForbidden:
        "{{model}} ({{source}}) non può sbloccare strumenti host per account non proprietari.",
      overrideDetail: "Eccezione attiva: {{mode}} fino a {{expiresAt}}.",
      noOverrideDetail: "Eccezione attiva: nessuna.",
      unavailable: "non disponibile",
    },
    noEligibleRoute: {
      header:
        "Nessun abbonamento nativo installato è idoneo al momento: {{summary}}",
      notInstalled: "{{source}}: CLI non installata",
      candidateDetail:
        "{{source}}: {{reason}} (usato {{used}}, obiettivo {{target}}, riserva {{reserve}}%, eccezione {{override}})",
    },
  },
};
