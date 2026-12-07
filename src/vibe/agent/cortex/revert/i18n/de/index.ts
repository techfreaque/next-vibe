import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Dateiänderung rückgängig machen",
    titleShort: "Änderung rückgängig",
    description:
      "Macht ein cortex-edit oder cortex-write rückgängig: Die Datei bekommt wieder den Stand direkt vor dieser Änderung. Übergib die revisionId aus dem Ergebnis der Änderung. Wurde die Datei danach erneut geändert, bricht der Aufruf mit einem Konflikt ab; mit force: true wird der alte Stand trotzdem wiederhergestellt und die späteren Änderungen gehen verloren.",
    dynamicTitle: "{{path}} zurückgesetzt",
    status: {
      loading: "Wird zurückgesetzt...",
      done: "Zurückgesetzt",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      revisionId: {
        label: "Revision",
        description:
          "revisionId aus dem Ergebnis von cortex-edit oder cortex-write",
      },
      force: {
        label: "Spätere Änderungen überschreiben",
        description:
          "Alten Stand auch dann wiederherstellen, wenn die Datei nach der Änderung bearbeitet wurde",
      },
    },
    submitButton: {
      label: "Zurücksetzen",
      loadingText: "Wird zurückgesetzt...",
    },
    response: {
      path: { content: "Pfad" },
      changed: { text: "Wiederhergestellt" },
      forced: { text: "Spätere Änderungen überschrieben" },
      size: { text: "Größe" },
      updatedAt: { content: "Aktualisiert" },
      newRevisionId: { content: "Revision zum Rückgängigmachen" },
      diff: { content: "Änderungen" },
    },
    errors: {
      validation: {
        title: "Ungültige Eingabe",
        description: "Gib eine revisionId aus einem Bearbeitungsergebnis an",
      },
      network: { title: "Offline", description: "Server nicht erreichbar" },
      unauthorized: {
        title: "Nicht angemeldet",
        description: "Bitte zuerst anmelden",
      },
      forbidden: {
        title: "Kein Zugriff",
        description: "Diese Datei darfst du nicht ändern",
      },
      notFound: {
        title: "Revision nicht gefunden",
        description: "Der Verlauf dieser Änderung ist nicht mehr gespeichert",
      },
      revisionNotFound:
        "Der Verlauf dieser Änderung ist nicht mehr gespeichert. Pro Datei bleiben nur die letzten {{perFile}} Änderungen erhalten.",
      server: {
        title: "Serverfehler",
        description: "Zurücksetzen fehlgeschlagen",
      },
      unknown: { title: "Fehler", description: "Etwas ist schiefgelaufen" },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Erst speichern oder verwerfen",
      },
      conflict: {
        title: "Datei inzwischen geändert",
        description: "Die Datei wurde nach dieser Änderung bearbeitet",
      },
      changedSince:
        "{{path}} wurde nach dieser Änderung erneut bearbeitet. Ein Zurücksetzen verwirft auch diese späteren Änderungen. Rufe erneut mit force: true auf, um den alten Stand trotzdem wiederherzustellen.",
      fileGone:
        "{{path}} wurde nach dieser Änderung gelöscht oder verschoben. Rufe erneut mit force: true auf, um die Datei mit dem alten Inhalt neu anzulegen.",
    },
    success: {
      title: "Zurückgesetzt",
      description: "Datei hat wieder den Stand vor der Änderung",
    },
    widget: {
      showAll: "Ganzen Diff anzeigen ({{count}})",
      showLess: "Weniger anzeigen",
      truncated: "Diff gekürzt. Den Rest siehst du in der Datei.",
      noLineChanges: "Keine Zeilen geändert",
      revert: "Änderung rückgängig machen",
      reverting: "Wird zurückgesetzt...",
      reverted:
        "Rückgängig gemacht. Die Datei hat wieder den Stand vor dieser Änderung.",
      revertedForced:
        "Rückgängig gemacht. Der alte Stand hat die späteren Änderungen ersetzt.",
      alreadyReverted:
        "Nichts zu tun. Die Datei hat bereits den Stand vor dieser Änderung.",
      conflictTitle: "Datei wurde nach dieser Änderung bearbeitet",
      conflictDescription:
        "Wer den alten Stand wiederherstellt, verliert auch alles, was danach geändert wurde.",
      restoreAnyway: "Alten Stand trotzdem wiederherstellen",
      confirmTitle: "Spätere Änderungen überschreiben?",
      confirmDescription:
        "{{path}} bekommt wieder den Stand vor dieser Änderung. Alles, was danach geändert wurde, geht verloren, außer du machst das Zurücksetzen wieder rückgängig.",
      confirmCancel: "Aktuelle Datei behalten",
      confirmProceed: "Trotzdem wiederherstellen",
      undoRevert: "Zurücksetzen rückgängig machen",
      cliHint: "Rückgängig: vibe cortex-revert --revisionId={{revisionId}}",
    },
  },
};
