import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/it";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  title: "Andamento campagne",
  description:
    "Se le email di campagna stanno partendo, cosa è bloccato in coda e come rende ogni percorso",
  enums: {
    emailJourneyVariantFilter: {
      all: "Tutti",
      uncensoredConvert: "Convertito senza censura",
      sideHustle: "Entrata extra",
      quietRecommendation: "Consiglio discreto",
      signupNurture: "Onboarding nuovi iscritti",
      retention: "Fidelizzazione",
      winback: "Recupero utenti",
      newsletterMay2026: "Newsletter maggio 2026",
      newsletterNov2026: "Newsletter novembre 2026",
    },
    emailJourneyVariant: {
      uncensoredConvert: "Convertito senza censura",
      sideHustle: "Entrata extra",
      quietRecommendation: "Consiglio discreto",
      signupNurture: "Onboarding nuovi iscritti",
      retention: "Fidelizzazione",
      winback: "Recupero utenti",
      newsletterMay2026: "Newsletter maggio 2026",
      newsletterNov2026: "Newsletter novembre 2026",
    },
    emailCampaignStageFilter: {
      all: "Tutte",
    },
    emailCampaignStage: {
      notStarted: "Non avviata",
      initial: "Contatto iniziale",
      followup1: "Follow-up 1",
      followup2: "Follow-up 2",
      followup3: "Follow-up 3",
      nurture: "Fidelizzazione",
      reactivation: "Riattivazione",
    },
  },
  get: {
    title: "Andamento campagne",
    titleShort: "Campagne",
    description:
      "Stato del motore, salute della coda e rendimento email nel tempo: inviate, aperte, cliccate, disiscritte, respinte e non inviate per variante, fase e lingua. Ogni numero apre i lead corrispondenti.",
    fields: {
      journeyVariant: {
        label: "Variante di percorso",
        description: "Solo questo percorso email",
        placeholder: "Qualsiasi percorso",
      },
      stage: {
        label: "Fase",
        description: "Solo email di questa fase della campagna",
        placeholder: "Qualsiasi fase",
      },
      locale: {
        label: "Lingua/regione",
        description: "Lingua renderizzata (it-IT) o codice lingua (it)",
        placeholder: "Qualsiasi lingua",
      },
    },
    response: {
      variantTrend: "Inviate per percorso",
      window: "Periodo",
      engine: "Stato del motore",
      queue: "Salute della coda",
      kpis: "KPI",
      totals: "Totali",
      trend: "Inviate, aperte, clic",
      problems: "Errori, rimbalzi, disiscrizioni",
      funnel: "Funnel email",
      byVariant: "Per variante di percorso",
      byStage: "Per fase",
      byLocale: "Per lingua",
      topErrors: "Principali errori di invio",
    },
    errors: {
      unauthorized: {
        title: "Non autorizzato",
        description:
          "Devi accedere per visualizzare le statistiche delle campagne",
      },
      forbidden: {
        title: "Accesso negato",
        description:
          "Non hai i permessi per visualizzare le statistiche delle campagne",
      },
      server: {
        title: "Errore del server",
        description:
          "Errore durante il caricamento delle statistiche delle campagne",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Si è verificato un errore imprevisto",
      },
      validation: {
        title: "Errore di validazione",
        description: "Parametri di input non validi",
      },
    },
    success: {
      title: "Statistiche caricate",
      description: "Statistiche delle campagne recuperate con successo",
    },
  },
  widget: {
    noSends: "Nessuna email inviata in questo periodo.",
    bounceProcessingOff:
      "I rimbalzi potrebbero essere sottostimati: la gestione rimbalzi è disattivata.",
    groups: {
      now: "In questo momento",
      period: "Nel periodo selezionato",
    },
    stuck: "Nessun invio nel periodo",
    title: "Andamento campagne",
    loading: "Caricamento dati campagne...",
    filters: "Filtri",
    openQueue: "Apri coda",
    empty: "Nessun invio in questo periodo.",
    emptySendingOff:
      "Nessun invio in questo periodo. L'invio è disattivato, vedi sopra.",
    noProblems: "Nessun errore, rimbalzo o disiscrizione in questo periodo.",
    noErrors: "Nessun errore di invio in questo periodo.",
    sentNoteOff:
      "Zero invii qui significa che il motore è spento, non che nessuno interagisca.",
    errors: {
      duplicate: "Saltata: destinatario duplicato",
      statusChange: "Saltata: il lead è passato a {{status}}",
    },
    engine: {
      dryRun: "Simulazione",
      dryRunNote:
        "In modalità simulazione nessuna email reale esce dalla coda.",
      delayed: "Invio in ritardo",
      delayedNote:
        "Controlla lo stato del cron e la pianificazione del dispatcher.",
      waiting: "In attesa della prima esecuzione",
      waitingNote:
        "Il dispatcher ha una pianificazione, ma la prima esecuzione è ancora in sospeso.",
      details: "Dettagli automazione",
      missingSummary: "Il dispatcher non ha una pianificazione.",
      disabledSummary: "Il dispatcher è disattivato.",
      starterOff:
        "Anche campaign-starter è spento, quindi nessun nuovo lead entra nei percorsi.",
      otherPath:
        "Questi invii arrivano da un altro canale (invio massivo o esecuzione manuale), non dal dispatcher.",
      openDispatcher: "Apri impostazioni dispatcher",
      neverSent: "Non è mai stata inviata alcuna email di campagna.",
      lastSend:
        "Ultimo invio {{when}}. Inviate nelle ultime 24 ore: {{count}}.",
      offTitle: "L'invio è disattivato",
      failingTitle:
        "Il dispatcher sta fallendo ({{count}} esecuzioni consecutive)",
      onTitle: "L'invio è attivo",
      missing:
        "Il dispatcher email-campaigns non ha una pianificazione cron. Ci sono {{count}} email pronte in coda che non partiranno finché non viene pianificato.",
      disabled:
        "Il dispatcher email-campaigns è disattivato. Ci sono {{count}} email pronte in attesa nella coda.",
      on: "Ultima esecuzione {{last}}, prossima esecuzione {{next}}.",
      noError: "Nessun messaggio di errore registrato.",
      openDue: "Mostra {{count}} lead",
      state: {
        dryRun: "Simulazione",
        delayed: "Invio in ritardo",
        waiting: "In attesa della prima esecuzione",
        missing: "non pianificato",
        disabled: "disattivato",
        failing: "in errore",
        running: "attivo",
      },
    },
    queue: {
      oldestBiggest:
        "{{emails}} lead. Coda più grande: {{journey}} ({{count}} email)",
      stuckClaims: "Invii bloccati",
      stuckClaimsHint: "L’invio è iniziato, ma manca ancora la conferma.",
      stuckDaysHint: "In scadenza dal {{when}}",
      stuckDays: "Più vecchio in attesa, giorni",
      nothingScheduled: "Nulla di pianificato",
      dueNow: "Email in scadenza",
      oldest: "{{emails}} lead in attesa",
      nothingDue: "Nessuna attesa",
      scheduled: "Pianificate per dopo",
      scheduledHint: "{{count}} nelle prossime 24h, prossima {{when}}",
    },
    kpi: {
      bouncedOff:
        "bounce-processor è spento, quindi i rimbalzi potrebbero essere sottostimati. {{rate}} delle inviate",
      ofSentRate: "{{rate}} delle inviate",
      skippedHint:
        "Saltate per duplicato o cambio stato non conteggiate: {{count}}",
      sent: "Inviate",
      openRate: "Tasso di apertura",
      clickRate: "Tasso di clic",
      ofSent: "{{count}} delle email inviate",
      unsubscribed: "Disiscritti",
      bounced: "Respinte",
      failed: "Errori di invio nel periodo",
    },
    series: {
      sent: "Inviate",
      opened: "Aperte",
      clicked: "Clic",
      failed: "Errori di invio",
      bounced: "Respinte",
      unsubscribed: "Disiscritti",
    },
    charts: {
      errorsHint:
        "Solo errori reali. Saltate per duplicato o stato escluse: {{count}}",
      variantTrendHint:
        "Email inviate per intervallo, suddivise per variante di percorso",
      variantTrend: "Inviate per percorso",
      trend: "Inviate, aperte, clic",
      trendHint:
        "Per giorno di invio: email spedite e quante sono state aperte o cliccate in seguito. Clicca su un giorno per vedere quei lead.",
      problems: "Problemi",
      problemsHint:
        "Invii non riusciti, rimbalzi e disiscrizioni per intervallo",
      funnel: "Funnel email",
      funnelHint: "Email inviate nel periodo e azioni compiute dai destinatari",
      byVariant: "Per variante di percorso",
      byVariantHint:
        "Inviate nel periodo. In attesa = attualmente pronte nella coda.",
      byStage: "Per fase",
      byLocale: "Per lingua",
      errors: "Errori di invio",
    },
    columns: {
      failed: "Errori di invio",
      sent: "Inviate",
      openRate: "Aperture",
      clickRate: "Clic",
      unsubscribed: "Disiscr.",
      bounced: "Respinte",
      due: "In attesa",
      variant: "Percorso",
      stage: "Fase",
      locale: "Lingua",
      error: "Errore",
      count: "Conteggio",
    },
    definitions:
      "I tassi di apertura e clic contano le email inviate nel periodo che sono state aperte o cliccate in qualsiasi momento. In attesa = email in coda con data già scaduta: solo il dispatcher email-campaigns le invia. Lingua = lingua renderizzata, oppure lingua e paese del lead.",
  },
  figures: {
    signupsJoined: "Registrazioni con newsletter scelta e davvero iscritte",
    signupsJoinedOf:
      "{{joined}} su {{ticked}} persone che hanno scelto la casella e confermato l’indirizzo",
    latestNewsletter: "Ultima newsletter",
    newsletterIssue: "Numero",
    newsletterDate: "Primo invio",
    newsletterDetails: "Vedi i risultati del numero",
    noNewsletter: "Non è stata ancora inviata alcuna newsletter.",
    title: "Email delle campagne",
    description:
      "Email delle campagne inviate, aperte e bloccate, rispetto al periodo precedente.",
    sent: "Email delle campagne inviate",
    openRate: "Email delle campagne aperte",
    clickRate: "Email delle campagne cliccate",
    unsubscribed: "Disiscritti dalle email delle campagne",
    bounced: "Email delle campagne respinte",
    failed: "Email delle campagne non riuscite",
    due: "Email delle campagne in ritardo",
    overTime: "Email delle campagne nel tempo",
    byJourney: "Email delle campagne per percorso",
  },
};
