import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Contatti",
  pacing: {
    title: "Limiti di invio per i contatti",
    titleShort: "Limiti di invio",
    description:
      "Controlla gli invii per giorno UTC, i mancati recapiti e la capacità residua.",
  },
  verify: {
    title: "Verifica indirizzo di contatto",
    titleShort: "Verifica indirizzo",
    description:
      "Controlla le disiscrizioni e i mancati recapiti precedenti. La verifica in diretta interroga il server del destinatario.",
  },
  cold: {
    title: "Invia i primi messaggi",
    titleShort: "Invia il lotto",
    description:
      "Controlla l’anteprima della coda o invia la lista approvata dopo la verifica in diretta.",
  },
  followup: {
    title: "Invia i solleciti",
    titleShort: "Invia i solleciti",
    description:
      "Controlla l’anteprima o invia i solleciti dopo aver verificato i primi messaggi e le risposte.",
  },
  run: "Esegui",
  configMissing:
    "Configura la cartella privata e la casella di posta sulla macchina di invio.",
  queueMissing:
    "Controlla il nome della coda e l’eventuale percorso della cache.",
  fields: {
    address: "Indirizzo e-mail",
    live: "Interroga il server di posta",
    source: "Nome del file o della cartella della coda",
    execute: "Invia la coda approvata",
    skip: "Identificativi da saltare, separati da spazi o virgole",
    scheduled: "Esegui solo nella data UTC della coda",
    strictWindow: "Usa la finestra più stretta per i solleciti",
    stopFile:
      "Percorsi dei file di arresto nella cartella dei contatti, separati da virgole",
    overdueFirstTouch: "Data aggiuntiva ammessa per il primo contatto (UTC)",
    verificationCache:
      "Percorso della cache di verifica nella cartella dei contatti",
    coldSent: "Primi messaggi inviati oggi",
    followupsSent: "Solleciti inviati oggi",
    coldReserved: "Primi messaggi in attesa di conferma",
    followupsReserved: "Solleciti in attesa di conferma",
    bounced: "Mancati recapiti registrati oggi",
    verified: "Indirizzi verificati nel periodo",
    verifiedBounced: "Mancati recapiti per indirizzi verificati",
    allSent: "Indirizzi contattati nel periodo",
    allBounced: "Indirizzi con mancato recapito nel periodo",
    coldMode: "Stato di invio dei primi messaggi",
    coldCap: "Limite giornaliero dei primi messaggi",
    followupCap: "Limite giornaliero dei solleciti",
    followupOpen: "Capacità disponibile per i solleciti",
    status: "Stato della verifica",
    reason: "Motivo",
    result: "Esito del lotto",
    queued: "Voci in coda",
    ready: "Idonei in anteprima",
    skipped: "Saltati",
    sent: "Inviati",
    held: "In sospeso per verifica o per restrizioni del fornitore",
    deferred: "Rimandati",
    sentCopyFailures: "Copie assenti dalla posta inviata",
    crmFailures: "Contatti assenti dalla cronologia CRM",
  },
  status: {
    verified: "Verificato",
    unverified: "Non verificato",
    fail: "Rifiutato",
  },
  reason: {
    syntax: "Indirizzo e-mail non valido",
    optOut: "Il destinatario si è disiscritto",
    junk: "Indirizzo segnaposto o automatico",
    bounced: "Indirizzo o dominio con mancato recapito precedente",
    cache: "Risultato dalla cache di verifica",
    offline: "Nessun risultato recente in cache",
    dnsUnavailable: "Ricerca DNS non disponibile",
    noMx: "Il dominio non ha un server di posta",
    parked: "Server di posta di parcheggio o inoltro",
    confirmed: "Il server ha confermato l’indirizzo",
    nonexistent: "Il server ha rifiutato la casella",
    catchAll: "Dominio che accetta tutti gli indirizzi",
    inconclusive: "Il server non ha dato una risposta conclusiva",
    domainHold: "Invii sospesi per questo fornitore",
  },
  mode: {
    open: "Aperto",
    verifiedOnly: "Solo indirizzi verificati",
    trickle: "Lotto ridotto per gli indirizzi verificati",
    coldCap: "Raggiunto il limite giornaliero dei primi messaggi",
    hardStop: "Primi messaggi sospesi per mancati recapiti",
    trickleCap: "Raggiunto il limite del lotto",
  },
  result: {
    complete: "Terminato",
    stopped: "Interrotto",
    sendLockBusy:
      "Un invio tiene il blocco o è ancora in corso un lotto Python precedente.",
    followupCap: "Raggiunto il limite giornaliero dei solleciti",
    hourlyCap: "Raggiunto il limite orario della casella",
    mailboxUnavailable: "Casella o verifica delle esclusioni non disponibile",
    deliveryUncertain:
      "Consegna incerta. Controlla il registro prima di riprendere.",
    ledgerUncertain:
      "Il server ha accettato il messaggio. Allinea il registro degli invii.",
  },
  errors: {
    validation: {
      title: "Input non valido",
      description: "Controllare i campi evidenziati",
    },
    unauthorized: {
      title: "Accesso non effettuato",
      description: "Accedi come amministratore",
    },
    forbidden: {
      title: "Admins solo",
      description:
        "Gli strumenti di Outreach hanno bisogno del ruolo di amministratore",
    },
    notFound: {
      title: "Account o sessione non trovati",
      description: "Questa voce non esiste",
    },
    conflict: {
      title: "Conflitto",
      description:
        "L'ingresso è cambiato nel frattempo, ricarica e riprovazione",
    },
    server: {
      title: "Errore del server",
      description: "Non è possibile completare la richiesta",
    },
    network: {
      title: "Errore di rete",
      description: "Richiesta non ha raggiunto il server",
    },
    unknown: {
      title: "Errore sconosciuto",
      description: "Qualcosa di imprevisto è fallito",
    },
    unsavedChanges: {
      title: "Modifiche non salvate",
      description: "Salvare o scartare le modifiche prima",
    },
  },
  success: {
    title: "Fatto",
    description: "Salvataggio",
  },
};
