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
    breakdownSubtitle: "Le fonti sono ordinate per numero di potenziali clienti. I primi pagamenti contano i clienti che hanno pagato per la prima volta nel periodo.",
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
  },
};
