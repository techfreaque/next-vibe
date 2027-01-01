import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Betriebsübersicht",
  description:
    "Offene Projektaufgaben, Coding-Agenten, Kontingente und ungelöste Protokolleinträge für die Betriebsrunde abrufen.",
  read: "Übersicht abrufen",
  instance: "Produktivinstanz",
  instanceDescription:
    "Ohne Eingabe wird die konfigurierte Produktivinstanz verwendet.",
  refresh: "Kontingente aktualisieren",
  refreshDescription:
    "Neue Messwerte abrufen, wenn die gespeicherten Werte veraltet sind.",
  snapshot: "Übersicht",
  tasks: "Offene Projektaufgaben",
  agents: "Coding-Agenten und aktuelle Ergebnisse",
  quota: "Abo-Kontingente",
  errors: "Offene Protokolleinträge",
  errorDescription:
    "Offene Fehler- und Warnungsgruppen zählen, ohne ihre Inhalte zu laden.",
  open: "Offene Gruppen",
  recent: "In der letzten Stunde erfasst",
  unavailable: "Nicht verfügbar",
  local: "Lokal",
  shown: "{{shown}} von {{total}} angezeigt",
  recommendation: "Empfohlene Quelle",
  error: "Die Betriebsdaten konnten nicht abgerufen werden.",
  deploy: "Live-Revision",
  head: "Lokaler HEAD",
  deployed: "Laufende Revision",
  commitsAhead: "Commits seit dem Deployment",
  stale: "Veralteter Messwert",
  started: "Gestartet",
  readOnlyQuery: "Schreibgeschützte Abfrage",
  quotaAge: "Vor {{hours}} Std. erfasst",
  hosterWork: "Wartung beim Hoster",
  hosterQuiet: "Keine angekündigt",
  release: {
    title: "Produktionsrelease",
    description:
      "Prüfe einen Commit, aktualisiere beide Produktivknoten und verifiziere das Release über beide Edges.",
    commit: "Commit",
    mode: "Aktion",
    modeDescription:
      "Live-Release verifizieren, Commit prüfen oder ausrollen, unterbrochenes Rollout oder Rollback fortsetzen oder auf das gespeicherte vorherige Image zurückgehen. Das Rollback leert und erneuert einen Knoten nach dem anderen und prüft dann beide. browserTests führt die Browsertests aus, die kein Release ausführt.",
    commitDescription:
      "Commit zum Prüfen, Ausrollen oder Verifizieren. Beim Rollback steht HEAD für das gespeicherte Image. Alternativ das gewünschte Release angeben.",
    checked: "Commit hat die Freigabeprüfung bestanden",
    verified: "Beide Knoten und Edges verifiziert",
    complete: "Release abgeschlossen",
    blocked: "Release benötigt Aufmerksamkeit",
    includes: "Muss enthalten",
    includesDescription:
      "Commits, die in diesem Release sein müssen, durch Kommas getrennt. Fehlt einer oder wurde er zurückgenommen, stoppt das Rollout.",
    excludes: "Darf nicht enthalten",
    excludesDescription:
      "Zurückgehaltene Commits, durch Kommas getrennt. Ist einer enthalten und nicht zurückgenommen, stoppt das Rollout.",
    toolCommit: "Commit des Werkzeugs",
    toolCommitDescription:
      "Führt das Release mit dem Werkzeug dieses Commits aus und liefert das Image des anderen. Unterscheiden sich beide außerhalb von src/vibe/tooling, startet es nicht.",
    toolCommitDiffers:
      "Der Commit des Werkzeugs weicht außerhalb von src/vibe/tooling vom Release-Commit ab, oder einer der beiden existiert nicht.",
    newMigrations: "Neue Migrationen",
    newMigrationsDescription:
      "So viele Migrationen bringt dieses Release für die Live-Datenbank mit. Weicht die Zahl ab, stoppt das Rollout und nennt sie.",
    held: "Releases sind angehalten.",
    commitMissing:
      "Dem Commit fehlen Änderungen, die dieses Release enthalten muss:",
    heldCommitPresent: "Der Commit enthält zurückgehaltene Änderungen:",
    heldCommitUnknown:
      "Diese zurückgehaltenen Commits liegen nicht auf dem Branch. Ob die Änderung fehlt, ist damit nicht belegt. Gib ihre aktuellen IDs an:",
    migrationsMissing:
      "Die Live-Datenbank hat Migrationen, die in diesem Commit fehlen, angewendet am:",
    migrationsUnexpected:
      "Die Zahl der neuen Migrationen weicht von der erwarteten ab. Prüfe diese und gib ihre Zahl mit --newMigrations an:",
    nodeMismatch: "Die laufenden Knoten entsprechen nicht dem Ziel-Commit.",
    browserFailed:
      "Die Browserprüfung ist an mindestens einer Edge fehlgeschlagen.",
    edgeReportFailed:
      "Der Bericht zu Edge-Fehlern konnte nicht gelesen werden.",
    rollFailed:
      "Das Rollout ist fehlgeschlagen. Prüfe das image-push-Protokoll.",
    interruptedRoll:
      "Das Rollout wurde begonnen. Prüfe beide Knoten vor einem neuen Versuch.",
    browser: "Browserprüfungen bestanden · S1 {{s1}} · S2 {{s2}}",
    edge: "Antworten an Nutzer · 502 {{user502}} · 503 {{user503}} · 504 {{user504}}",
    pageLimit:
      "{{count}} der 503 kommen von der Grenze für viele Seitenaufrufe ohne Anmeldung auf einmal. Sie bekamen eine Seite, die sich selbst neu lädt.",
    site: {
      current: "{{site}}: unverändert, der Stand bleibt",
      shipped: "{{site}}: neuer Stand läuft auf S2",
      failed: "{{site}}: Release gescheitert, der alte Stand läuft weiter",
    },
    configMissing: "Konfiguriere beide HA-Knoten sowie die Prüfkommandos.",
    locked: "Ein Release-Vorgang läuft bereits.",
    noCheckpoint:
      "Für diesen Commit ist weder ein Release noch ein Rollback gespeichert.",
    duringMaintenance: "Trotz Arbeiten des Hosters ausrollen",
    duringMaintenanceDescription:
      "Grund, trotzdem weiterzumachen, wenn die Statusseite des Hosters Arbeiten an den Servern jetzt oder in den nächsten zwei Stunden nennt. Der Grund wird protokolliert. Bleibt das Feld leer, stoppt das Rollout in diesem Fall.",
    hosterMaintenance:
      'Der Hoster arbeitet jetzt oder in den nächsten zwei Stunden an den Servern. Danach neu starten oder mit --duringMaintenance="<Grund>" weitermachen:',
    takeover: "Totes Rollout übernehmen",
    takeoverDescription:
      "Übernimmt die Knotensperre eines Rollouts, das ohne Freigabe abgebrochen ist. Geht nur, wenn sein Lebenszeichen seit 2 Minuten fehlt und keiner seiner Schritte mehr auf dem Knoten läuft.",
    rollbackNodes: "Vom Rollback betroffen: {{nodes}}",
    migrationsSince:
      "Die Datenbank enthält Migrationen, die dieses Release nicht kennt: {{migrations}}. Der ältere Code läuft mit dem neueren Schema.",
    migrationsUnknown:
      "Unklar, ob seit diesem Release Migrationen liefen. Prüfe das Schema, bevor du dich auf den älteren Code verlässt.",
    nodeUnavailable:
      "Die App-Container beider Knoten waren nicht lesbar. Dieser Schritt hat nichts verändert.",
    noRollbackImage:
      "Einem Knoten fehlt das gespeicherte Rollback-Image. Rolle stattdessen einen korrigierten Commit aus.",
    rollbackIsRunning: "Das gespeicherte Rollback-Image läuft bereits.",
    rollbackAmbiguous:
      "Die Knoten haben kein gemeinsames Release für das Rollback. Gib es mit --commit an.",
    rollbackChanged:
      "Auf einem Knoten läuft inzwischen ein anderes Image. Starte ein neues Rollback oder rolle einen Commit aus.",
    rollbackFailed:
      "Das Rollback wurde angehalten. Prüfe das Drain-Protokoll und setze es mit --mode=resume fort.",
  },
};
