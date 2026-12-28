import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { maintenance: "Wartung" },
  post: {
    title: "Gast-Inhalte an Konten übergeben",
    titleShort: "Gast-Inhalte übergeben",
    description:
      "Ordnet Create-Ergebnisse, Chats und Ordner aus der Gastzeit dem Konto zu, mit dem sich der Besucher registriert hat. Besucher mit zwei Konten bleiben unberührt.",
    submit: "Ausführen",
    dryRun: "Probelauf",
    dryRunHint: "Zeigt nur, was übergeben würde, und ändert nichts",
    undoKeys: "Diese Einträge zurücknehmen",
    undoKeysHint:
      "Rücknahme-Schlüssel aus einem früheren Lauf. Sie gehen an den Gast zurück, sonst ändert sich nichts.",
    found: "Gefunden",
    changed: "Geändert",
    accounts: "Konten",
    rows: "Einträge",
    nothing: "Nichts mehr offen",
    nothingHint:
      "Alle Gast-Einträge mit eindeutigem Besitzer liegen bereits im Konto.",
    kindLabel: "Art",
    kind: { studio: "Create-Ergebnis", folder: "Ordner", chat: "Chat" },
    undoKey: "Rücknahme-Schlüssel",
    account: "Konto",
    success: "Lauf beendet",
    errors: {
      validation: {
        title: "Rücknahme-Schlüssel prüfen",
        description: "Mindestens ein Schlüssel ist ungültig.",
      },
      access: {
        title: "Kein Zugriff",
        description: "Nur Admins dürfen das ausführen.",
      },
      server: {
        title: "Lauf fehlgeschlagen",
        description:
          "Es wurde nichts geändert. Die Ursache steht im Fehlerprotokoll.",
      },
      network: {
        title: "Keine Verbindung",
        description: "Prüfe deine Verbindung und starte den Lauf erneut.",
      },
      unsavedChanges: {
        title: "Nicht gespeichert",
        description: "Deine Eingaben wurden noch nicht gesendet.",
      },
    },
  },
};
