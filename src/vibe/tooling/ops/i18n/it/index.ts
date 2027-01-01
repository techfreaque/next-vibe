import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Stato operativo",
  description:
    "Consulta le attività aperte, gli agenti di sviluppo, le quote e le voci di registro irrisolte.",
  read: "Leggi stato",
  instance: "Istanza di produzione",
  instanceDescription:
    "Lascia vuoto per usare l’istanza di produzione configurata.",
  refresh: "Aggiorna quote",
  refreshDescription:
    "Richiedi nuove misurazioni se i dati in cache sono datati.",
  snapshot: "Stato",
  tasks: "Attività aperte dei progetti",
  agents: "Agenti di sviluppo e risultati recenti",
  quota: "Quote degli abbonamenti",
  errors: "Voci irrisolte",
  errorDescription:
    "Conta i gruppi di errori e avvisi irrisolti senza caricarne il contenuto.",
  open: "Gruppi aperti",
  recent: "Rilevati nell’ultima ora",
  unavailable: "Non disponibile",
  local: "Locale",
  shown: "{{shown}} di {{total}} visualizzati",
  recommendation: "Fonte suggerita",
  error: "Impossibile leggere i dati operativi.",
  deploy: "Revisione in produzione",
  head: "HEAD locale",
  deployed: "Revisione in esecuzione",
  commitsAhead: "Commit successivi al rilascio",
  stale: "Misurazione datata",
  started: "Avvio",
  readOnlyQuery: "Query di sola lettura",
  quotaAge: "Misurato {{hours}} h fa",
  hosterWork: "Manutenzione del provider",
  hosterQuiet: "Nessuna annunciata",
  release: {
    title: "Rilascio in produzione",
    description:
      "Controlla un commit, aggiorna entrambi i nodi di produzione e verifica il rilascio da entrambi i punti di ingresso.",
    commit: "Commit",
    mode: "Azione",
    modeDescription:
      "Verifica il rilascio attivo, controlla o distribuisci un commit, riprendi una distribuzione o un ripristino interrotto oppure torna all’immagine precedente salvata. Il ripristino svuota e ripristina un nodo alla volta, poi verifica entrambi. browserTests esegue i test del browser che nessuna release esegue.",
    commitDescription:
      "Commit da controllare, distribuire o verificare. Per un ripristino lascia HEAD per usare l’immagine salvata, oppure indica la versione a cui tornare.",
    checked: "Il commit ha superato i controlli di rilascio",
    verified: "Entrambi i nodi e i punti di ingresso sono verificati",
    complete: "Rilascio completato",
    blocked: "Il rilascio richiede attenzione",
    includes: "Deve contenere",
    includesDescription:
      "Commit che questo rilascio deve contenere, separati da virgole. Si ferma se uno manca o è stato annullato.",
    excludes: "Non deve contenere",
    excludesDescription:
      "Commit trattenuti, separati da virgole. Il rilascio si ferma se ne contiene uno non annullato.",
    toolCommit: "Commit dello strumento",
    toolCommitDescription:
      "Esegue il rilascio con lo strumento di questo commit e distribuisce l’immagine dell’altro. Non parte se differiscono fuori da src/vibe/tooling.",
    toolCommitDiffers:
      "Il commit dello strumento differisce da quello del rilascio fuori da src/vibe/tooling, oppure uno dei due non esiste.",
    newMigrations: "Nuove migrazioni",
    newMigrationsDescription:
      "Quante migrazioni questo rilascio aggiunge al database attivo. Se il numero non corrisponde, si ferma e le elenca.",
    held: "I rilasci sono sospesi.",
    commitMissing:
      "Al commit mancano modifiche che questo rilascio deve contenere:",
    heldCommitPresent: "Il commit contiene modifiche trattenute:",
    heldCommitUnknown:
      "Questi commit trattenuti non sono nel branch, quindi nulla prova che la modifica manchi. Indica i loro ID attuali:",
    migrationsMissing:
      "Il database attivo ha migrazioni assenti da questo commit, applicate il:",
    migrationsUnexpected:
      "Il numero di nuove migrazioni non è quello previsto. Controllale e indica quante sono con --newMigrations:",
    nodeMismatch:
      "I nodi in esecuzione non corrispondono al commit di destinazione.",
    browserFailed:
      "Il controllo nel browser non è riuscito su almeno un punto di ingresso.",
    edgeReportFailed:
      "Impossibile leggere il rapporto degli errori ai punti di ingresso.",
    rollFailed: "Distribuzione non riuscita. Consulta il log di image-push.",
    interruptedRoll:
      "La distribuzione è iniziata. Controlla entrambi i nodi prima di riprovare.",
    browser: "Controlli nel browser superati · S1 {{s1}} · S2 {{s2}}",
    edge: "Risposte agli utenti · 502 {{user502}} · 503 {{user503}} · 504 {{user504}}",
    pageLimit:
      "{{count}} dei 503 vengono dal limite per le raffiche di visite senza accesso. Hanno ricevuto una pagina che si ricarica da sola.",
    site: {
      current: "{{site}}: nessuna modifica, resta la versione attuale",
      shipped: "{{site}}: nuova versione attiva su S2",
      failed: "{{site}}: rilascio fallito, resta attiva la versione precedente",
    },
    configMissing: "Configura entrambi i nodi HA e i comandi di verifica.",
    locked: "È in corso un’altra operazione di rilascio.",
    noCheckpoint: "Nessun rilascio o ripristino salvato per questo commit.",
    duringMaintenance: "Rilascia durante i lavori del provider",
    duringMaintenanceDescription:
      "Motivo per proseguire anche se la pagina di stato del provider annuncia lavori sui server adesso o entro due ore. Il motivo viene registrato. Se il campo è vuoto, in quel caso il rilascio si ferma.",
    hosterMaintenance:
      'Il provider lavora sui server adesso o entro due ore. Riavvia dopo, oppure prosegui con --duringMaintenance="<motivo>":',
    takeover: "Subentra a un rilascio morto",
    takeoverDescription:
      "Prende il blocco del nodo da un rilascio terminato senza liberarlo. Funziona solo se non dà segni di vita da 2 minuti e nessuno dei suoi passaggi è ancora attivo sul nodo.",
    rollbackNodes: "Nodi interessati dal ripristino: {{nodes}}",
    migrationsSince:
      "Il database contiene migrazioni che questa versione non conosce: {{migrations}}. Il codice precedente gira sullo schema nuovo.",
    migrationsUnknown:
      "Impossibile stabilire se ci sono state migrazioni dopo questa versione. Controlla lo schema prima di affidarti al codice precedente.",
    nodeUnavailable:
      "Impossibile leggere i container dell’app su entrambi i nodi. Questo passaggio non ha modificato nulla.",
    noRollbackImage:
      "Un nodo non ha un’immagine di ripristino salvata. Distribuisci invece un commit corretto.",
    rollbackIsRunning: "L’immagine di ripristino salvata è già in esecuzione.",
    rollbackAmbiguous:
      "I nodi non hanno una versione comune a cui tornare. Indicala con --commit.",
    rollbackChanged:
      "Un nodo esegue ora un’immagine estranea a questo ripristino. Avviane uno nuovo o distribuisci un commit.",
    rollbackFailed:
      "Il ripristino si è fermato. Controlla il log di svuotamento, poi continua con --mode=resume.",
  },
};
