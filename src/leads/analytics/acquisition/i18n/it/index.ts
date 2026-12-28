import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/it";

import { translations as leadAnalyticsTranslations } from "@/leads/analytics/i18n/it";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  ...leadAnalyticsTranslations,
  tags: {
    leads: "lead",
    analytics: "analisi",
  },
  get: {
    title: "Da dove arrivano i clienti",
    titleShort: "Provenienza dei clienti",
    description:
      "Scopri come ti hanno trovato i visitatori e quali fonti hanno portato nuovi clienti paganti.",
    response: {
      window: "Periodo",
      kpis: "Numeri chiave",
      trend: "Andamento",
      breakdown: "Suddivisione",
      agents: "Agenti",
      browserLanguagesLast30Days: "Lingue del browser (ultimi 30 giorni)",
      coverage: "Copertura del tracciamento",
    },
    errors: {
      unauthorized: {
        title: "Non autorizzato",
        description: "Accedi come admin.",
      },
      validation: {
        title: "Filtri non validi",
        description: "Controlla il periodo e i valori dei filtri.",
      },
      server: {
        title: "Impossibile caricare il report",
        description: "Ricarica il report sulla provenienza dei clienti.",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Qualcosa è andato storto.",
      },
      network: {
        title: "Errore di rete",
        description: "Server non raggiungibile.",
      },
      forbidden: { title: "Accesso negato", description: "Solo per admin." },
      notFound: {
        title: "Non trovato",
        description: "Nessun dato nel report.",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Applica o annulla le modifiche ai filtri.",
      },
      conflict: {
        title: "Conflitto",
        description: "I dati sono cambiati. Ricarica.",
      },
    },
    success: {
      title: "Report pronto",
      description: "Report di acquisizione caricato.",
    },
  },
  widget: {
    firstPayments: "Primi pagamenti",
    retry: "Riprova",
    noActivity: "Nessuna attività nel periodo",
    clearFilters: "Rimuovi i filtri",
    showLast90Days: "Mostra gli ultimi 90 giorni",

    revenue: "Ricavi",
    humanVisits: "Visite umane",
    botVisits: "Visite bot",
    botVisitsHint: "{{count}} visite bot",
    unknownLeadsHint: "Altri {{count}} senza user agent (sconosciuto)",
    botsTitle: "Lead bot",
    botsSubtitle:
      "Crawler, anteprime link e script. Clicca una barra per i suoi lead.",
    loading: "Caricamento del report di acquisizione...",
    pageSubtitle:
      "La tabella mostra da dove arrivano i clienti che hanno pagato per la prima volta nelle date scelte.",
    coverage:
      "Le visite sono tracciate dal {{date}}. I lead precedenti contano, ma senza visite.",
    botShareHint: "{{percent}} dei nuovi lead",
    leadsTitle: "Lead umani",
    leadsSubtitle: "Nuovi lead umani. Clicca una barra per i suoi lead.",
    visitsTitle: "Visite tracciate",
    visitsSubtitle: "Arrivi tracciati. Umani vs lead classificati come bot.",
    conversionsTitle: "Iscrizioni e paganti",
    conversionsSubtitle: "In base al giorno in cui è avvenuta ogni fase.",
    breakdownTitle: "Provenienza e primi pagamenti",
    breakdownSubtitle:
      "Le fonti sono ordinate per numero di potenziali clienti. I primi pagamenti contano i clienti che hanno pagato per la prima volta nel periodo.",
    agentsTitle: "Chi si presenta",
    agentsSubtitle: "Famiglia di agente ricavata dallo user agent.",
    browserLanguagesTitle: "Lingue del browser (ultimi 30 giorni)",
    browserLanguagesSubtitle:
      "Lingua principale del browser dei lead non bot, indipendente dalla lingua nell'URL.",
    filtersTitle: "Segmento",
    filtersSubtitle: "Restringe ogni numero di questa pagina.",
    apply: "Applica",
    empty: "Nessun lead in questo periodo.",
    emptyHint: "Scegli un altro periodo o rimuovi un filtro.",
    visitorToSignup: "Visitatore a iscrizione",
    automatedSignups: "Iscrizioni automatiche",
    automatedSignupsHint:
      "Comprese nelle iscrizioni. Molti account in un'ora dallo stesso browser obsoleto, senza alcuna attività sulla pagina",
    bridgeWithoutAutomated:
      "Il confronto non comprende le iscrizioni automatiche.",
    visitorToSignupHint:
      "Iscrizioni senza quelle automatiche, divise per le visite umane",
    visitorToSignupNoVisits: "Nessuna visita registrata in questo periodo",
    botsExcludedChip: "{{count}} visite bot escluse",
    coverageUnknownChip:
      "{{percent}} sorgente sconosciuta ({{unknown}} su {{total}} iscrizioni)",
    coverageFullChip: "100% attribuito",
    coverageNoSignupsChip: "Nessuna iscrizione in questo periodo",
    completeDaysCaption: "{{days}} giorni completi, allineati per giorno",
    todayPaceLabel: "Oggi finora ({{day}} fino alle {{time}} UTC)",
    todayPaceHeadline: "{{signups}} iscrizioni, {{payers}} primi paganti",
    todayPaceDetail:
      "Ieri alle stesse ore: {{signups}} iscrizioni, {{payers}} primi paganti",
    todayPaceOpen: "Vedi oggi",
    answerZero:
      "Nessuna iscrizione o primo pagamento in questo periodo (0 anche nel periodo precedente).",
    answerZeroNoPrior:
      "Nessuna iscrizione o primo pagamento in questo periodo.",
    answerFromZero:
      "{{signups}} iscrizioni (da 0) e {{payers}} primi paganti in questo periodo.",
    answerUp:
      "{{signups}} iscrizioni (+{{change}} rispetto a {{prior}}) e {{payers}} primi paganti (rispetto a {{priorPayers}}).",
    answerDown:
      "{{signups}} iscrizioni (-{{change}} rispetto a {{prior}}) e {{payers}} primi paganti (rispetto a {{priorPayers}}).",
    answerSteady:
      "{{signups}} iscrizioni (invariato rispetto a {{prior}}) e {{payers}} primi paganti (rispetto a {{priorPayers}}).",
    answerCurrent:
      "{{signups}} iscrizioni e {{payers}} primi paganti in questo periodo.",
    whyTitle: "Perché è cambiato",
    whySubtitle:
      "Scomposizione esatta tra volume di traffico e tasso di conversione, più il contributo per sorgente.",
    bridgeTitle: "Ponte traffico vs conversione",
    bridgePrior: "Periodo precedente",
    bridgeTraffic: "Effetto volume traffico",
    bridgeTrafficDetail: "{{visitDelta}} visite al tasso precedente {{rate}}",
    bridgeConversion: "Effetto tasso conversione",
    bridgeConversionDetail: "Tasso a {{rate}} su {{visits}} visite",
    bridgeCurrent: "Periodo attuale",
    bridgeFormula:
      "{{prior}} {{traffic}} {{conversion}} = {{current}} iscrizioni",
    bridgeUnavailableCoverage:
      "Il tracciamento visite inizia il {{date}}, quindi il ponte è disponibile solo quando entrambi i periodi sono coperti.",
    bridgeUnavailableZero:
      "Le visite umane sono 0 in almeno un periodo, quindi la scomposizione non può essere calcolata.",
    bridgeUnavailableNoPrior:
      "Seleziona un periodo con confronto precedente per calcolare il ponte.",
    contributionTitle: "Contributo per sorgente",
    contributionSubtitle:
      "Variazione iscrizioni per sorgente, ordinata per impatto",
    contributionEmpty: "Nessuna variazione per sorgente in questo periodo.",
    contributionRate: "{{rate}} conv.",
    signalsTitle: "Cosa fare",
    signalsSubtitle: "{{matched}} su {{checked}} regole attivate",
    signalsEmptyTitle:
      "Nessun segnale attivato ({{checked}} regole verificate)",
    signalsEmptyDetail:
      "Le regole controllano sorgenti creator o campagne con 30+ iscrizioni e 0 paganti, aumenti del 50%+ (30+ iscrizioni), cali del 10%+ (20+ iscrizioni), copertura sotto il 70% e nuove sorgenti con 10+ iscrizioni.",
    signalCreatorTitle: "{{source}}: {{signups}} iscrizioni, 0 primi paganti",
    signalCreatorDetail:
      "{{visits}} visite umane e {{signups}} iscrizioni senza ancora un primo pagamento.",
    signalCreatorRule:
      "Regola: Sorgente creator o campagna con 30+ iscrizioni e 0 paganti",
    signalSurgeTitle: "{{source}} è cresciuta del {{percent}}",
    signalSurgeDetail:
      "{{signups}} iscrizioni contro {{prior}} precedenti ({{payers}} primi paganti).",
    signalSurgeRule: "Regola: Sorgente in crescita del 50%+ con 30+ iscrizioni",
    signalDropTitle: "{{source}} è scesa del {{percent}}",
    signalDropDetail:
      "{{signups}} iscrizioni contro {{prior}} precedenti ({{payers}} primi paganti).",
    signalDropRule: "Regola: Sorgente in calo del 10%+ con 20+ iscrizioni",
    signalCoverageTitle: "{{percent}} delle iscrizioni senza sorgente nota",
    signalCoverageDetail:
      "{{unknown}} su {{total}} iscrizioni sono arrivate senza sorgente esterna attribuita.",
    signalCoverageRule: "Regola: Copertura sorgenti note sotto il 70%",
    signalNewTitle: "Nuova sorgente: {{source}} ({{signups}} iscrizioni)",
    signalNewDetail:
      "{{signups}} iscrizioni (0 nel periodo precedente) e {{payers}} primi paganti.",
    signalNewRule: "Regola: Nuova sorgente con 10+ iscrizioni",
    signalOpenSignups: "Vedi {{count}} iscrizioni",
    signalOpenPayers: "Vedi {{count}} paganti",
    moreBreakdowns: "Altre suddivisioni",
    peakDayChip: "Picco: {{date}} ({{count}})",
  },
};
