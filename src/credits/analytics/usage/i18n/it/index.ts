import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/it";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  margin: {
    title: "Valore e margine",
    description:
      "Quanto valgono i crediti usati, quanto costano e chi li ha pagati.",
  },
  get: {
    title: "Utilizzo e costi",
    titleShort: "Utilizzo e costi",
    description:
      "Chi usa l’IA, con quale modello e quanto costa, giorno per giorno.",
    tags: {
      usage: "consumo crediti",
      margin: "margine",
    },
    fields: {
      actor: {
        label: "Consumatore",
        description: "Account, ospiti (senza account) o entrambi",
      },
      creditKind: {
        label: "Crediti",
        description: "Quota mensile gratuita, crediti da pacchetti o entrambi",
      },
      model: {
        label: "Modello",
        description: "Solo la spesa su questo ID modello",
      },
      feature: {
        label: "Funzione",
        description:
          "Solo la spesa su questa funzione (chat, Generate Image, ...)",
      },
      provider: {
        label: "Provider",
        description:
          "Solo il consumo che questo provider ci fattura, con la sua chiave, ad esempio openrouter",
      },
      person: {
        label: "Persona",
        description: "Solo ciò che ha usato questa persona",
      },
      peopleBy: {
        label: "Ordina le persone per",
        description: "La colonna che ordina l’elenco delle persone.",
      },
      peopleDescending: {
        label: "Prima i valori più alti",
        description: "Disattivato: prima il valore più basso.",
      },
      includeInternal: {
        label: "Includi account admin",
        description: "Conta anche ciò che usano gli amministratori",
      },
    },
    response: {
      personLimits: "Limiti della persona",
      window: "Periodo",
      appliedFilters: "Filtri applicati",
      kpis: "Dati chiave",
      spendByActor: "Spesa per consumatore",
      spendByKind: "Spesa per tipo di credito",
      costVsSpend: "Valore speso vs costo provider",
      byModel: "Per modello",
      byFeature: "Per funzione",
      byProvider: "Provider",
      featureLabels: "Nomi delle funzioni",
      topSpenders: "Maggiori consumatori",
    },
    errors: {
      validation: {
        title: "Filtri non validi",
        description: "Controlla periodo e filtri, poi riprova.",
      },
      unauthorized: {
        title: "Accesso richiesto",
        description: "Accedi come admin per vedere il consumo crediti.",
      },
      forbidden: {
        title: "Solo admin",
        description: "Solo gli admin vedono il consumo crediti.",
      },
      notFound: {
        title: "Nessun risultato",
        description: "Nessun dato di consumo per questa richiesta.",
      },
      server: {
        title: "Report non riuscito",
        description: "Impossibile generare il report di consumo. Riprova.",
      },
      unknown: {
        title: "Errore imprevisto",
        description:
          "Qualcosa è andato storto durante il caricamento del report.",
      },
      network: {
        title: "Errore di connessione",
        description: "Il server non è raggiungibile.",
      },
      unsavedChanges: {
        title: "Modifiche non salvate",
        description: "Prima applica o scarta le modifiche ai filtri.",
      },
      conflict: {
        title: "Conflitto di dati",
        description:
          "I dati sono cambiati durante il caricamento. Aggiorna il report.",
      },
    },
    success: {
      title: "Report pronto",
      description: "Consumo crediti caricato",
    },
  },
  widget: {
    counted: "Sono conteggiati: {{groups}}",
    group: {
      admins: "Amministratori",
      noAdmins: "senza amministratori",
    },
    extra: {
      creditsPurchased: "Crediti acquistati",
      creditsUnused: "Crediti pagati inutilizzati",
      nothingRecorded: "Nulla registrato",
      paidShareHint2:
        "Pacchetti acquistati e abbonamenti, sul consumo con finanziamento noto; {{missing}} senza origine",
      costedPct: "Costo noto %",
      paidShare: "Quota pagata",
      paidShareHint:
        "Consumo da pacchetti acquistati e abbonamenti; valore totale {{value}}",
      freeCostHint3:
        "Costo fornitore di {{credits}} crediti gratuiti; costo registrato sul {{coverage}} del consumo",
      fundGrants: "Assegnati",
      boughtPct: "Acquistati %",
      subPct: "Abb. %",
      grantsPct: "Assegnati %",
      unknownPct: "Origine mancante %",
      fundingChart: "Consumo per finanziamento",
      fundingNote:
        "Quale fondo ha pagato ogni addebito: quota gratuita, bonus account / newsletter, pacchetti acquistati, abbonamento, crediti referral o assegnazioni admin. Salvato all'addebito; origine mancante solo per addebiti più vecchi.",
      fundAllowance: "Quota gratuita",
      fundPurchased: "Acquistati",
      fundSubscription: "Abbonamento",
      fundBonus: "Bonus assegnati",
      fundEarned: "Guadagni referral",
      fundUnknown: "Origine mancante",
      fundFreeBonus: "Bonus account / newsletter",
      fundFreeUnknown: "Gratuito, livello non registrato",
      fundAdminGrant: "Assegnazione admin",
      change: "vs prec.",
      paidPct: "Pagato %",
      freeCostHint2:
        "Costo fornitore dell’uso gratuito; costo registrato sul {{coverage}} del consumo",
      notLoaded: "Report non caricato. Aggiorna per riprovare.",
      freeCost: "Costo dell’uso gratuito",
      freeCostHint:
        "Costo fornitore dell’uso della quota gratuita, dove registrato",
      markup: "Utile lordo (costo noto)",
      markupPct: "Margine sui crediti",
      markupPctHint:
        "Resta dopo il costo fornitore, a valore di listino ({{creditValue}}/credito), non cassa",
      kindNote2:
        "I crediti dei pacchetti uniscono acquisti, abbonamenti e assegnazioni admin; il consumo non registra quali.",
      costedSpend: "Consumo con costo registrato",
      costChart: "Consumo con costo registrato vs costo fornitore",
      marginHint2: "Su {{value}} di consumo con costo registrato",
      marginHint:
        "{{value}} del valore consumato ha dati di costo; margine = questo valore meno il costo del fornitore",
      guestPct: "Ospiti %",
      freePct: "Gratis %",
      noCost: "nessun dato di costo",
      notEnoughCost: "dati di costo insufficienti",
      newSpend: "nuovo",
      before: "era {{value}}",
    },
    kpi: {
      planValueUsd: "Usato con abbonamenti",
      answers: "Risposte",
      creditsSpent: "Crediti spesi",
      spendUsd: "Valore speso",
      guestShare: "Quota ospiti",
      freeShare: "Quota gratuita",
      upstreamCostUsd: "Costo dell’IA",
      marginUsd: "Margine lordo",
      marginPct: "Margine",
      activeSpenders: "Persone che hanno usato crediti",
    },
    hint: {
      peopleAll: "Account, amministratori e ospiti che hanno usato l’IA",
      planValueUsd:
        "Prezzo di listino di ciò che è passato dai tuoi abbonamenti. Non fa parte del costo dell’IA: un abbonamento non costa nulla per richiesta.",
      costMadeOf:
        "{{reported}} comunicati dai fornitori, {{calculated}} calcolati dai loro listini",
      costWithoutPlan:
        "{{value}} a prezzo di listino sono passati da abbonamenti e non sono inclusi",
      answers: "Risposte ricevute in chat",
      spendUsd:
        "Valore di listino a {{creditValue}} per credito, non incassato",
      guestShare: "Speso da visitatori senza account",
      freeShare: "Pagato con la quota mensile gratuita",
      upstreamCostUsd: "Noto per il {{coverage}} dell’utilizzo",
      marginUsd: "Valore meno costo provider, solo righe con costo",
      marginPct: "Del valore speso con dati di costo",
    },
    chart: {
      creditsByDay: "Crediti al giorno",
      costByDay: "Costo al giorno",
      actor: "Crediti usati: account, ospiti e account eliminati",
      kind: "Spesa: quota gratuita vs crediti da pacchetti",
      kindNote:
        "I crediti da pacchetti includono acquisti, abbonamenti e accrediti admin.",
      cost: "Valore speso vs costo provider",
      costNote:
        "Il costo provider esiste solo dove l'addebito lo ha registrato.",
    },
    series: {
      users: "Account",
      guests: "Ospiti",
      free: "Quota gratuita",
      pack: "Crediti da pacchetti",
      spendUsd: "Valore speso",
      upstreamCostUsd: "Costo dell’IA",
    },
    breakdown: {
      deletedHint:
        "Il costo include gli account eliminati, il numero di persone no",
      deletedPeopleHint:
        "Apri una riga per vedere chi è. Gli account eliminati stanno in una riga sola: l’utilizzo resta, la persona non c’è più.",
      model: "Modello",
      feature: "Funzione",
      provider: "Provider",
      spender: "Persona",
      byModel: "Crediti per modello",
      byFeature: "Crediti per funzione",
      byProvider: "Crediti per fornitore",
      topSpenders: "Chi ha usato più crediti",
      topSpendersHint: "Apri una riga per vedere l'account o l'ospite.",
      drillHint: "Apri una riga per restringere il report.",
    },
    column: {
      planValueUsd: "In abbonamento",
      answers: "Risposte",
      topModel: "Usa soprattutto",
      last: "Ultimo uso",
      credits: "Crediti",
      usd: "Valore",
      costUsd: "Costo",
      marginPct: "Margine",
      spenders: "Persone",
      guestShare: "Ospiti",
      freeShare: "Gratis",
      transactions: "Addebiti",
    },
    label: {
      noModel: "Strumenti senza modello",
      noFeature: "Non registrato",
      noProvider: "Non registrato",
      chat: "Chat",
      guest: "Ospite {{id}}",
    },
    filter: {
      actor: "Consumatore",
      creditKind: "Crediti",
      model: "Modello",
      feature: "Funzione",
      provider: "Provider",
      notCounted: "non conteggiati",
    },
    empty: "Nessuna spesa di crediti in questo periodo.",
    findPerson: "Cerca una persona",
    moreFilters: "Altri filtri",
    fewerFilters: "Meno filtri",
    includeInternal: "Includi admin",
  },
  enums: {
    actor: {
      all: "Tutti",
      users: "Account",
      guests: "Ospiti",
      deleted: "Account eliminati",
    },
    creditKind: {
      all: "Tutti i crediti",
      free: "Gratuiti",
      pack: "Tutti i pacchetti",
      purchased: "Acquistati",
      subscription: "Abbonamento",
      grants: "Assegnati",
    },
  },
};
