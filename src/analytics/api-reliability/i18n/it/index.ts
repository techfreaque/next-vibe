import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/it";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  providerOpsMail: {
    outage: "{{model}} non risponde tramite {{provider}}",
    outageEvidence:
      "In {{hours}} ore si sono registrate {{count}} richieste fallite e nessun completamento confermato su questa rotta.",
    outageConcurrency:
      "HTTP 429 dal servizio a monte. Raggiunto il limite di richieste simultanee.",
    outageContext:
      "HTTP 400. La richiesta ha superato la finestra di contesto del fornitore.",
    outageWorker: "HTTP 546. Il fornitore ha raggiunto il limite dei processi.",
    outageStream:
      "La risposta del fornitore è terminata con un errore di streaming.",
    outageHttp: "Il fornitore ha restituito HTTP {{status}}.",
    action: "Cosa fare",
    dailySpend: "Spesa di oggi",
    dailyCap: "Limite giornaliero",
    remaining: "Disponibilità residua",
    impact: "Conseguenze",
    zone: "Fuso orario",
    creditAmount: "{{amount}} crediti",
    capHit: "La chiave di {{provider}} ha raggiunto il limite giornaliero",
    lowBalance: "Il saldo di {{provider}} non ha coperto una richiesta",
    reached:
      "La chiave di {{provider}} ha usato il {{percent}} del limite giornaliero di {{cap}}",
    statusCap:
      "Alle {{date}}, una richiesta ha raggiunto il limite di spesa del fornitore (429, api_key_usd_limit).",
    statusPayment:
      "Alle {{date}}, il fornitore ha rifiutato la prenotazione dei crediti per una richiesta (402, insufficient_balance).",
    spent: "Spesa odierna registrata presso {{provider}}: {{amount}}.",
    recorded: "Quota Gab utilizzata oggi secondo il registro: {{credits}}.",
    gab: "Gab /v1/credits al momento dell’avviso: {{total}} in totale ({{plan}} mensili + {{purchased}} acquistati).",
    gabUnknown: "Gab /v1/credits non disponibile al momento dell’avviso.",
    reported:
      "Saldo indicato da {{provider}}: {{available}} disponibili{{required}}.",
    required: " (la richiesta richiedeva fino a {{amount}})",
    unavailable: "non disponibile",
    consequence:
      "Al raggiungimento del limite, il fornitore restituisce 429 fino alle 00:00 UTC. Le richieste /v1 restituiscono 503 model_overloaded e le richieste di chat ai modelli interessati non riescono.",
    unexpected:
      "PROVIDER_DAILY_CAPS non prevede limiti giornalieri per questa chiave. Rimuovi il limite nel pannello del fornitore.",
    raiseCap:
      "Aumenta il limite nel pannello del fornitore, poi aggiorna PROVIDER_DAILY_CAPS (ora {{cap}} al giorno) in {{file}}.",
    compare:
      "Confronta la prenotazione della richiesta con il saldo. Verifica quali crediti possono essere usati e se ci sono prenotazioni in corso.",
    retry:
      "Le nuove richieste evitano brevemente {{provider}}, poi riprovano. I modelli che hanno un altro percorso lo usano. Le altre richieste interessate falliscono senza addebiti.",
    topup:
      "Alza la soglia e l’importo della ricarica automatica oltre la prenotazione più alta, oppure ricarica adesso.",
    checked: "Controllato alle {{date}}.",
    usage:
      "Spesa odierna registrata presso {{provider}}: {{spent}} di {{cap}} ({{percent}}).",
    ledger:
      "Il registro usa il costo del fornitore oppure, quando non è disponibile, il prezzo di listino senza ricarico. Il contatore del fornitore può mostrare un totale più alto.",
  },
  category: "API",
  tags: {
    api: "API",
    reliability: "Affidabilità",
  },

  get: {
    title: "Affidabilità API",
    titleShort: "Affidabilità API",
    description:
      "Tasso di successo, latenza e tipi di errore delle richieste /v1, per modello e per chiave API.",
    hours: "Periodo (ore)",
    since: "Dal",
    empty: "Nessuna richiesta /v1 in questo periodo.",
    successRateHint:
      "Il tasso di successo non conta gli errori lato client (richiesta non valida, chiave mancante, crediti esauriti).",
    totals: {
      requests: "Richieste",
      ok: "Riuscite",
      successRate: "Tasso di successo",
      p50Ms: "p50 totale",
      p95Ms: "p95 totale",
      ttftP50Ms: "p50 primo token",
      ttftP95Ms: "p95 primo token",
      latency: "p50 / p95 totale",
      firstToken: "p50 / p95 primo token",
      credits: "Crediti addebitati",
    },
    sections: {
      models: "Per modello",
      keys: "Per chiave API",
      errors: "Errori per tipo",
    },
    columns: {
      model: "Modello",
      provider: "Provider",
      key: "Chiave API",
      user: "Account",
      requests: "Richieste",
      successRate: "Successo",
      p50Ms: "p50",
      p95Ms: "p95",
      ttftP50Ms: "p50 primo token",
      ttftP95Ms: "p95 primo token",
      retries: "Tentativi ripetuti",
      topErrorClass: "Errore più frequente",
      status: "Stato",
      errorClass: "Tipo",
      errorCode: "Codice",
      count: "Numero",
      credits: "Crediti",
    },
    success: {
      title: "Report caricato",
      description: "Esiti /v1 per il periodo selezionato.",
    },
  },

  cleanup: {
    title: "Elimina i vecchi esiti /v1",
    titleShort: "Pulizia esiti",
    description:
      "Elimina le righe degli esiti delle richieste /v1 più vecchie del periodo di conservazione.",
    taskName: "Pulizia esiti /v1",
    taskDescription:
      "Ogni giorno: elimina le righe degli esiti /v1 oltre il periodo di conservazione.",
    deleted: "Righe eliminate",
    retentionDays: "Conservazione (giorni)",
    success: {
      title: "Pulizia completata",
      description: "Le vecchie righe degli esiti sono state eliminate.",
    },
  },

  capAlert: {
    title: "Avviso limite giornaliero provider",
    titleShort: "Avviso limite",
    description:
      "Avvisa il team ops via mail quando una chiave provider raggiunge l'80% o il 100% del limite di spesa giornaliero. Una mail per provider, soglia e giorno UTC.",
    taskName: "Avviso limite giornaliero provider",
    taskDescription:
      "Ogni 15 minuti: confronta la spesa di oggi registrata nel ledger per ogni provider con il limite giornaliero della sua chiave.",
    alertsSent: "Avvisi inviati",
    providersChecked: "Provider controllati",
    success: {
      title: "Limiti controllati",
      description:
        "La spesa dei provider è stata confrontata con i limiti giornalieri.",
    },
  },

  errors: {
    validation: {
      title: "Dati non validi",
      description: "Controlla i valori e riprova.",
    },
    network: {
      title: "Errore di rete",
      description: "La richiesta non è arrivata al server.",
    },
    unauthorized: {
      title: "Accesso richiesto",
      description: "Accedi come admin per continuare.",
    },
    forbidden: {
      title: "Accesso negato",
      description: "Solo per admin.",
    },
    notFound: {
      title: "Non trovato",
      description: "Nessun risultato.",
    },
    server: {
      title: "Errore del server",
      description: "Impossibile caricare o modificare i dati sugli esiti.",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Si è verificato un problema imprevisto.",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Salva o annulla prima le modifiche.",
    },
    conflict: {
      title: "Conflitto",
      description: "Nel frattempo i dati sono cambiati.",
    },
  },
  figures: {
    title: "Affidabilità API",
    description:
      "Quante richieste API sono arrivate, quante sono riuscite e quanto sono durate.",
    requests: "Richieste API",
    successRate: "Richieste API riuscite",
    slowRequests: "Il 95% delle richieste API finisce entro",
    firstToken: "Il 95% delle risposte API inizia entro",
    overTime: "Richieste API nel tempo",
    byModel: "Richieste API per modello",
    succeeded: "Riuscite",
    failed: "Non riuscite",
    callerError: "Errore di chi chiama",
  },
};
