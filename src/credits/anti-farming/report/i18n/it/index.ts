import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/it";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  tags: { antiFarming: "anti-abuso", admin: "admin" },
  get: {
    title: "Report abuso crediti gratuiti",
    titleShort: "Report anti-abuso",
    description:
      "Chi sta abusando dei crediti gratuiti. Principali sottoreti per tentativi bloccati e per quote gratuite richieste, principali domini email tra iscrizioni duplicate e temporanee, e limiti attivi.",
    fields: {
      days: {
        label: "Finestra (giorni)",
        description:
          "Giorni indietro da analizzare per tentativi bloccati, quote ospiti e domini email. Le quote degli account contano sempre il mese UTC corrente.",
      },
    },
    response: {
      window: "Finestra",
      thresholds: "Limiti attivi",
      totals: "Tentativi bloccati",
      subnetsByBlocked: "Principali sottoreti per tentativi bloccati",
      subnetsByClaims: "Principali sottoreti per quote gratuite richieste",
      emailDomains: "Principali domini email",
    },
    success: {
      title: "Report anti-abuso pronto",
      description: "Report anti-abuso generato",
    },
    errors: {
      unauthorized: {
        title: "Autenticazione richiesta",
        description: "Accedi prima di continuare",
      },
      forbidden: {
        title: "Accesso negato",
        description: "Solo amministratori",
      },
      server: {
        title: "Errore del server",
        description: "Impossibile generare il report anti-abuso",
      },
      unknown: {
        title: "Errore sconosciuto",
        description: "Qualcosa è andato storto",
      },
      validation: {
        title: "Richiesta non valida",
        description: "I giorni devono essere compresi tra 1 e 365",
      },
      notFound: {
        title: "Non trovato",
        description: "Nessun risultato trovato",
      },
      conflict: {
        title: "Conflitto",
        description: "Conflitto nella richiesta",
      },
      network: {
        title: "Errore di rete",
        description: "La richiesta non ha raggiunto il server",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Salva prima le modifiche",
      },
    },
  },
  widget: {
    shadowHits:
      "Simulazione: {{crawler}} richieste di crawler, {{cluster}} addebiti soggetti al limite condiviso, {{model}} addebiti soggetti al limite per modello.",
    refresh: "Aggiorna",
    loading: "Caricamento del report anti-abuso...",
    windowLine:
      "Ultimi {{days}} giorni (dal {{from}}). Quote account: {{month}} (UTC).",
    kpi: {
      total: "Totale bloccati",
      subnetAccountLimit: "Limite account raggiunto",
      subnetGuestLimit: "Limite ospiti raggiunto",
      duplicateEmail: "Email duplicata",
      disposableEmail: "Email temporanea",
      subnetSignupLimit: "Limite iscrizioni raggiunto",
    },
    col: {
      value: "Valore",
      subnet: "Sottorete",
      blocked: "Bloccati",
      accountGranted: "Acc. ok",
      accountBlocked: "Acc. no",
      guestGranted: "Ospite ok",
      guestBlocked: "Ospite no",
      lastSeen: "Ultimo accesso",
      domain: "Dominio",
      duplicate: "Duplicato",
      disposable: "Temporaneo",
      total: "Totale",
    },
    colHint:
      "Acc. = quote account questo mese, Ospite = quote ospiti nella finestra. ok = crediti gratuiti concessi, no = budget sottorete esaurito.",
    empty: {
      subnets: "Nessuna attività di sottorete in questa finestra.",
      domains: "Nessuna iscrizione duplicata o temporanea in questa finestra.",
    },
    limits: {
      accountPerSubnet: "Quote account per sottorete al mese",
      guestPerSubnet: "Quote ospiti per sottorete al giorno",
      guestIpWindow:
        "Ore in cui gli ospiti su uno stesso IP condividono una quota",
      signupLookback: "Ore di spesa ospite riportate nell'iscrizione",
      subnetPrefix: "Dimensione sottorete",
      signupsPerSubnet: "Nuovi account per sottorete ogni 24 h",
    },
  },
  figures: {
    title: "Abuso dei crediti gratuiti",
    description: "Tentativi bloccati di ottenere più volte crediti gratuiti.",
    blocked: "Tentativi di abuso bloccati",
    overTime: "Tentativi di abuso bloccati per motivo",
    other: "Altri motivi",
  },
};
