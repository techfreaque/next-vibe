import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Alle Dateien prüfen",
    titleShort: "Dateien prüfen",
    description: "Jede Datei eines Ordners oder des ganzen Cortex prüfen. Der Server nennt die Dateien, speichert zu jeder ein Ergebnis und zählt mit. Erst die Datei ganz lesen, dann das Ergebnis senden, bis nichts mehr offen ist.",
    tags: { cortex: "Cortex" },
    status: { loading: "Wird geprüft...", done: "Geprüft" },
    fields: {
      path: { label: "Ordner", description: "Ordner, der geprüft wird. / umfasst Erinnerungen, Dokumente, Skills, Favoriten und Aufgaben." },
      findings: { label: "Ergebnisse", description: "Ein Eintrag je vollständig gelesener Datei: Pfad und Ergebnis." },
      findingsFrom: { label: "Ergebnisse ab Nummer", description: "Gespeicherte Ergebnisse ab dieser Stelle lesen." },
      restart: { label: "Neu beginnen", description: "Frühere Ergebnisse verwerfen und alle Dateien neu prüfen." },
    },
    state: { complete: "Alle {{total}} Dateien sind geprüft.", open: "{{done}} von {{total}} Dateien sind geprüft. Noch offen: {{open}}." },
    rejected: { partly: "Nur teilweise gelesen. Erst den Rest lesen.", changed: "Die Datei wurde nach dem Lesen geändert. Bitte neu lesen.", unread: "In diesem Chat noch nicht gelesen.", missing: "Diese Datei gibt es in dem Ordner nicht." },
    response: {
      filesDone: { content: "Geprüft" },
      filesTotal: { content: "Dateien" },
      complete: { text: "Alles geprüft" },
      note: { content: "Stand" },
      file: { content: "Datei" },
      read: { text: "Gelesen" },
      reason: { content: "Grund" },
      finding: { content: "Ergebnis" },
    },
    errors: {
      onlyInChat: "Dateien lassen sich nur in einem Chat prüfen.",
      notCounted: "Dieser Ordner wird nicht gezählt. Möglich sind /, /memories, /documents, /skills, /favorites und /tasks.",
      validation: { title: "Ungültige Anfrage", description: "Ordner und Ergebnisse prüfen" },
      network: { title: "Keine Verbindung", description: "Die Ergebnisse wurden nicht gespeichert. Bitte die Verbindung prüfen." },
      unauthorized: { title: "Bitte anmelden", description: "Melde dich an, um deine Dateien zu prüfen" },
      forbidden: { title: "Nicht erlaubt", description: "Du kannst diese Dateien nicht prüfen" },
      notFound: { title: "Nicht gefunden", description: "Diesen Ordner gibt es nicht" },
      server: { title: "Nicht gespeichert", description: "Der Server konnte die Ergebnisse nicht speichern" },
      unknown: { title: "Nicht gespeichert", description: "Etwas Unerwartetes ist passiert" },
      unsavedChanges: { title: "Nicht gespeicherte Änderungen", description: "Erst die Änderungen speichern oder verwerfen" },
      conflict: { title: "Konflikt", description: "Bitte noch einmal versuchen" },
    },
    success: { title: "Gespeichert", description: "Die Ergebnisse bleiben bei diesem Chat" },
  },
};
