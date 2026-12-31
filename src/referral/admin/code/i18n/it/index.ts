import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/it";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  category: "Inviti",
  tags: {
    referral: "referral",
    admin: "admin",
    analytics: "analytics",
  },
  get: {
    title: "Report codice invito",
    titleShort: "Report codice",
    description:
      "Un codice invito dall'inizio alla fine: chi ne è il titolare, come i clic diventano lead, registrazioni e utenti paganti, quanto ha incassato, quali commissioni ha generato e i pagamenti al titolare.",
    fields: {
      code: {
        label: "Codice invito",
        description:
          "Il codice da analizzare (maiuscole e minuscole indifferenti)",
        placeholder: "Inserisci un codice invito",
      },
    },
    response: {
      window: "Periodo",
      header: "Codice",
      kpis: "Numeri chiave",
      funnel: "Funnel",
      trend: "Andamento",
      balance: "Saldo del titolare",
      earningsByLevel: "Commissioni per livello",
      referredUsers: "Utenti invitati",
      referredTotal: "Utenti invitati in totale",
      payouts: "Pagamenti al titolare",
    },
    widget: {
      owner: "Titolare",
      ownerEmail: "Email del titolare",
      label: "Etichetta",
      noLabel: "Nessuna etichetta",
      bonus: "Bonus di registrazione",
      bonusValue: "+{{credits}} crediti con il primo piano",
      noBonus: "Nessuno",
      status: "Stato",
      active: "Attivo",
      inactive: "Inattivo",
      created: "Creato",
      uses: "Registrazioni attribuite",
      editBonus: "Modifica bonus",
      reassign: "Riassegna codice",
      balance: {
        pending: "In sospeso (periodo di rimborso)",
        available: "Disponibile prima della coda",
        overCommitted:
          "Le richieste aperte superano il saldo confermato. Non approvarle tutte.",
        low: "Dopo le richieste aperte resta poco. Controllale prima di approvare.",
        covered: "Il saldo copre le richieste aperte.",
      },
      levels: {
        subtitle: "Generate dagli utenti di questo codice, in questo periodo",
        dimension: "Livello",
        direct: "Diretto (titolare del codice)",
        upline: "Upline {{level}}",
        count: "Pagamenti",
        total: "Guadagnato",
        pending: "In sospeso",
        confirmed: "Confermati",
        canceled: "Annullati",
      },
      users: {
        subtitle: "Da sempre, chi paga di più in cima. {{shown}} di {{total}}.",
        dimension: "Utente",
        payments: "Pagamenti",
        revenue: "Entrate",
        commission: "Commissioni",
        signedUpAt: "Iscrizione",
      },
      payouts: {
        subtitle: "Tutte le richieste di questo partner",
        amount: "Importo",
        openAll: "Apri nei pagamenti",
        requestedAt: "Richiesto",
        processedAt: "Elaborato",
        paidIn: "Pagato in",
      },
      pickCode:
        "Scegli un codice dalla tabella della panoramica o inseriscilo qui sopra.",
      pickTitle: "Nessun codice selezionato",
      browseCodes: "Sfoglia i codici",
      subtitle:
        "Clic, iscrizioni, ricavi, commissioni e saldo del partner per un codice.",
      loading: "Caricamento report codice",
    },
  },
  errors: {
    validation: {
      title: "Dati non validi",
      description: "Controlla il codice e il periodo",
    },
    unauthorized: {
      title: "Accesso non effettuato",
      description: "Accedi come admin per vedere le statistiche degli inviti",
    },
    forbidden: {
      title: "Solo admin",
      description: "Solo gli admin vedono le statistiche degli inviti",
    },
    notFound: {
      title: "Codice non trovato",
      description: "Nessun codice invito corrispondente",
    },
    conflict: {
      title: "Conflitto",
      description: "I dati sono cambiati durante il caricamento, riprova",
    },
    server: {
      title: "Errore del server",
      description: "Impossibile generare il report del codice",
    },
    network: {
      title: "Errore di rete",
      description: "La richiesta non ha raggiunto il server",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Si è verificato un errore imprevisto",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Prima salva o annulla le modifiche",
    },
    codeNotFound: "Il codice invito {{code}} non esiste",
  },
  success: {
    title: "Caricato",
    description: "Report codice caricato",
  },
};
