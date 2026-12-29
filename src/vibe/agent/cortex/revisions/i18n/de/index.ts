import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    cortex: "Cortex",
  },
  enums: {
    source: {
      ai: "KI",
      user: "Nutzer",
      background: "Hintergrundlauf",
      sync: "Sync",
    },
    operation: {
      edit: "Bearbeitet",
      write: "Bearbeitet",
      revert: "Zurückgenommen",
      restore: "Wiederhergestellt",
      create: "Erstellt",
      delete: "Gelöscht",
      move: "Verschoben",
      protect: "Schutz geändert",
      pin: "Zur Regel gemacht",
      unpin: "Keine Regel mehr",
    },
  },
  fields: {
    onlyChange: {
      label: "Nur eine Änderung",
      description:
        "Die changeId, um die es geht. Leer lassen für die letzten Änderungen",
    },
    changeId: {
      label: "Änderung",
      description:
        "Leer lassen, um die letzte Änderung aus diesem Chat zurückzunehmen. Für alles andere die changeId aus cortex-changes",
    },
    limit: {
      label: "Anzahl",
      description: "Wie viele Einträge gezeigt werden, neueste zuerst",
    },
    everything: {
      label: "Alles",
      description: "Alles im Papierkorb endgültig löschen",
    },
    path: {
      label: "Datei",
      description: "Pfad der Cortex-Datei, z. B. /memories/identity/name.md",
      placeholder: "/memories/identity/name.md",
    },
    revisionId: {
      label: "Version",
      description: "revisionId eines Eintrags aus cortex-history",
    },
    beforeChange: {
      label: "Stand vor dieser Änderung",
      description:
        "Stellt den Inhalt direkt vor dieser Änderung wieder her statt den direkt danach",
    },
  },
  response: {
    title: { content: "Name" },
    changeId: { content: "Änderung" },
    chatTitle: { content: "Chat" },
    taskName: { content: "Aufgabe" },
    fileCount: { content: "Dateien" },
    previousPath: { content: "Vorher" },
    reason: { content: "Grund" },
    undoId: { content: "Dieses Rückgängigmachen zurücknehmen" },
    deletedAt: { content: "Gelöscht" },
    deletedTotal: { text: "Im Papierkorb" },
    erased: { text: "Endgültig gelöscht" },
    path: { content: "Datei" },
    fileExists: { text: "Datei vorhanden" },
    total: { text: "Versionen" },
    revisions: { content: "Versionen" },
    revisionId: { content: "Version" },
    createdAt: { content: "Geändert" },
    source: { content: "Geändert von" },
    operation: { content: "Werkzeug" },
    added: { content: "Zeilen hinzugefügt" },
    removed: { content: "Zeilen entfernt" },
    firstChange: { content: "Erste geänderte Wörter" },
    size: { content: "Größe" },
    isCurrent: { text: "Aktuelle Version" },
    content: { content: "Inhalt dieser Version" },
    changeDiff: { content: "Was diese Änderung bewirkt hat" },
    currentDiff: { content: "Was die Wiederherstellung ändert" },
    changed: { text: "Wiederhergestellt" },
    newRevisionId: { content: "Version zum Rückgängigmachen" },
    updatedAt: { content: "Aktualisiert" },
  },
  errors: {
    changeNotFound:
      "Diese Änderung ist nicht mehr gespeichert. cortex-changes zeigt, was sich rückgängig machen lässt.",
    notInTrash: "Diese Datei liegt nicht im Papierkorb.",
    chooseTrash:
      "Gib die revisionId einer gelöschten Datei an, oder everything true, um den Papierkorb zu leeren.",
    validation: {
      title: "Ungültige Eingabe",
      description:
        "Gib einen Cortex-Dateipfad oder eine revisionId aus cortex-history an",
    },
    network: { title: "Offline", description: "Server nicht erreichbar" },
    unauthorized: {
      title: "Nicht angemeldet",
      description: "Melde dich zuerst an",
    },
    forbidden: {
      title: "Kein Zugriff",
      description: "Du darfst diese Datei nicht ändern",
    },
    notFound: {
      title: "Version nicht gefunden",
      description: "Diese Version ist nicht mehr gespeichert",
    },
    revisionNotFound:
      "Diese Version ist nicht mehr gespeichert. Pro Datei bleiben nur die letzten {{perFile}} Änderungen erhalten. Mit cortex-history siehst du, was noch da ist.",
    server: {
      title: "Serverfehler",
      description: "Verlauf konnte nicht geladen werden",
    },
    unknown: { title: "Fehler", description: "Etwas ist schiefgelaufen" },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Erst speichern oder verwerfen",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Die Datei hat sich während der Wiederherstellung geändert. Versuch es noch einmal.",
    },
  },
  list: {
    title: "Dateiverlauf",
    titleShort: "Verlauf",
    description:
      "Listet die gespeicherten Versionen einer Cortex-Datei auf, neueste zuerst. Jeder Eintrag ist eine Änderung: wann sie passiert ist, wer sie gemacht hat (KI oder Nutzer), mit welchem Werkzeug (edit, write, revert, restore), wie viele Zeilen hinzukamen und wegfielen und ob sie dem aktuellen Stand entspricht. Mit cortex-revision siehst du eine Version samt Diff zum aktuellen Stand, mit cortex-restore holst du sie zurück. Pro Datei bleiben die letzten 100 Änderungen erhalten.",
    dynamicTitle: "Verlauf von {{path}}",
    status: {
      loading: "Verlauf wird geladen...",
      done: "Verlauf",
    },
    submitButton: {
      label: "Verlauf anzeigen",
      loadingText: "Wird geladen...",
    },
    success: {
      title: "Verlauf geladen",
      description: "Gespeicherte Versionen der Datei",
    },
  },
  view: {
    title: "Dateiversion",
    titleShort: "Version",
    description:
      "Zeigt eine gespeicherte Version einer Cortex-Datei: den vollständigen Inhalt, was diese Änderung bewirkt hat (Diff von vorher zu nachher) und wie sie sich vom aktuellen Stand unterscheidet (currentDiff ist genau das, was cortex-restore anwenden würde). Die revisionId kommt aus cortex-history.",
    dynamicTitle: "Version von {{path}}",
    status: {
      loading: "Version wird geladen...",
      done: "Version",
    },
    submitButton: {
      label: "Version anzeigen",
      loadingText: "Wird geladen...",
    },
    success: {
      title: "Version geladen",
      description: "Gespeicherte Version mit ihren Diffs",
    },
  },
  restore: {
    title: "Dateiversion wiederherstellen",
    titleShort: "Version wiederherstellen",
    description:
      "Holt eine gespeicherte Version einer Cortex-Datei zurück: Der Inhalt direkt nach dieser Änderung wird zum aktuellen Stand. Mit beforeChange: true wird stattdessen der Inhalt direkt vor dieser Änderung wiederhergestellt; damit ist sie samt allem Späteren rückgängig gemacht. Eine gelöschte Datei wird neu angelegt. Die Wiederherstellung wird als neue Version gespeichert und lässt sich zurücknehmen: erneut aufrufen mit der zurückgegebenen newRevisionId und beforeChange: true. Die revisionId kommt aus cortex-history.",
    dynamicTitle: "{{path}} wiederhergestellt",
    status: {
      loading: "Wird wiederhergestellt...",
      done: "Wiederhergestellt",
    },
    submitButton: {
      label: "Wiederherstellen",
      loadingText: "Wird wiederhergestellt...",
    },
    success: {
      title: "Version wiederhergestellt",
      description: "Die Datei hat jetzt den wiederhergestellten Inhalt",
    },
  },
  changes: {
    title: "Letzte Änderungen",
    titleShort: "Änderungen",
    description:
      "Zeigt, was zuletzt in den Dateien des Nutzers geändert wurde, neueste zuerst, ein Eintrag pro Anfrage: alles, was der Assistent für eine Nachricht getan hat, mit Chat und Ergebnis je Datei (erstellt, bearbeitet, verschoben, gelöscht). cortex-undo mit der changeId nimmt eine ganze Anfrage zurück. Die Versionen einer einzelnen Datei zeigt cortex-history.",
    status: { loading: "Änderungen werden geladen...", done: "Änderungen" },
    submitButton: { label: "Änderungen anzeigen", loadingText: "Lädt..." },
    success: {
      title: "Änderungen geladen",
      description: "Das wurde zuletzt geändert",
    },
  },
  undo: {
    title: "Anfrage rückgängig machen",
    titleShort: "Rückgängig",
    description:
      "Nimmt alles zurück, was eine Anfrage in den Dateien des Nutzers geändert hat: Bearbeitete Dateien bekommen ihren alten Text, gelöschte kommen zurück, verschobene liegen wieder am alten Platz, neue wandern in den Papierkorb. Wurde eine Datei seitdem erneut geändert, bleibt sie, wie sie ist, und wird mit Grund genannt. Der Schutz bleibt unverändert. Mit der zurückgegebenen undoId lässt sich auch das rückgängig machen. Ohne changeId geht es um die letzte Änderung aus diesem Chat; für jede andere steht die changeId in cortex-changes.",
    status: {
      loading: "Wird rückgängig gemacht...",
      done: "Rückgängig gemacht",
    },
    submitButton: {
      label: "Rückgängig machen",
      loadingText: "Wird rückgängig gemacht...",
    },
    success: {
      title: "Rückgängig gemacht",
      description: "Die Dateien sind wieder wie vorher",
    },
    changedSince:
      "Die Datei wurde seitdem erneut geändert und bleibt deshalb, wie sie ist. Über cortex-history holst du eine einzelne Version zurück.",
  },
  trash: {
    title: "Papierkorb",
    titleShort: "Papierkorb",
    description:
      "Zeigt die gelöschten Dateien des Nutzers, neueste zuerst. Der Text einer gelöschten Datei bleibt hier, bis der Nutzer sie endgültig löscht. Zurückholen: cortex-restore mit der revisionId und beforeChange true.",
    status: { loading: "Papierkorb wird geladen...", done: "Papierkorb" },
    submitButton: { label: "Papierkorb anzeigen", loadingText: "Lädt..." },
    success: { title: "Papierkorb geladen", description: "Gelöschte Dateien" },
  },
  trashDelete: {
    title: "Endgültig löschen",
    titleShort: "Endgültig löschen",
    description:
      "Löscht eine Datei aus dem Papierkorb oder den ganzen Inhalt endgültig, mit allen gespeicherten Versionen. Das lässt sich nicht rückgängig machen.",
    status: { loading: "Wird gelöscht...", done: "Endgültig gelöscht" },
    submitButton: {
      label: "Endgültig löschen",
      loadingText: "Wird gelöscht...",
    },
    success: {
      title: "Endgültig gelöscht",
      description: "Die Dateien und ihre Versionen sind weg",
    },
  },
  widget: {
    askedUndo: "Diese Dateien werden wieder so, wie sie vorher waren.",
    noChangesTitle: "Noch keine Änderungen",
    noChangesMessage:
      "Sobald du oder der Assistent eine Datei ändert, steht es hier.",
    oneChange: "Ohne Chat geändert",
    moreFiles: "und {{count}} weitere",
    undoChange: "Rückgängig",
    undoFiles: "Alle {{count}} Dateien zurücksetzen",
    undoUndo: "Doch wieder herstellen",
    undoneFiles: "Wieder wie vorher",
    nothingToUndo: "Nichts zu tun. Die Dateien sind schon wie vorher.",
    leftFiles: "Unverändert gelassen",
    confirmUndoTitle: "Alles aus dieser Anfrage rückgängig machen?",
    confirmUndoDescription:
      "Alle geänderten Dateien werden wieder wie vorher. Dateien, die seitdem erneut geändert wurden, bleiben. Auch das kannst du wieder rückgängig machen.",
    cancel: "Abbrechen",
    deleteForGood: "Endgültig löschen",
    emptyTrash: "Papierkorb leeren",
    confirmEraseTitle: "Diese Datei endgültig löschen?",
    confirmEraseDescription:
      "{{path}} und alle Versionen sind danach weg. Es gibt kein Zurück.",
    confirmEmptyTitle: "Papierkorb leeren?",
    confirmEmptyDescription:
      "Alle gelöschten Dateien und ihre Versionen sind danach weg. Es gibt kein Zurück.",
    trashEmptyTitle: "Der Papierkorb ist leer",
    trashEmptyMessage:
      "Gelöschte Dateien bleiben hier, bis du sie endgültig löschst.",
    versionTitle: "Version vom {{date}}",
    emptyTitle: "Noch keine gespeicherten Versionen",
    emptyMessage:
      "Hier steht jede Änderung an dieser Datei. Die letzten {{perFile}} pro Datei bleiben erhalten.",
    fileGone:
      "Diese Datei gibt es nicht mehr. Wenn du eine Version wiederherstellst, wird sie neu angelegt.",
    current: "Aktuell",
    renamed: "Umbenannt",
    byAi: "Von der KI geändert",
    byUser: "Von dir geändert",
    byBackground: "Von deiner KI von selbst geändert",
    earlierChanges: "Frühere Änderungen an dieser Datei: {{count}}",
    bySync: "Von einem anderen Gerät übernommen",
    view: "Ansehen",
    restore: "Wiederherstellen",
    restoreBefore: "Stand vor dieser Änderung wiederherstellen",
    restoring: "Wird wiederhergestellt...",
    restored:
      "Wiederhergestellt. Der vorherige Inhalt ist als neue Version gesichert.",
    alreadyCurrent:
      "Nichts wiederherzustellen. Die Datei hat bereits genau diesen Inhalt.",
    undo: "Wiederherstellung zurücknehmen",
    undone: "Wiederherstellung zurückgenommen.",
    sameAsCurrent: "Diese Version entspricht dem aktuellen Stand.",
    showContent: "Inhalt anzeigen",
    hideContent: "Inhalt ausblenden",
    emptyContent: "Leere Datei",
    confirmTitle: "Diese Version wiederherstellen?",
    confirmDescription:
      "{{path}} bekommt den Inhalt vom {{date}}. Der aktuelle Inhalt bleibt als Version erhalten, du kannst das also zurücknehmen.",
    confirmBeforeTitle: "Stand vor dieser Änderung wiederherstellen?",
    confirmBeforeDescription:
      "{{path}} wird auf den Stand direkt vor der Änderung vom {{date}} zurückgesetzt. Der aktuelle Inhalt bleibt als Version erhalten, du kannst das also zurücknehmen.",
    confirmCancel: "Aktuelle Datei behalten",
    confirmProceed: "Wiederherstellen",
    failedTitle: "{{name}}: nicht geladen",
    failedText: "Deine Dateien sind davon nicht betroffen.",
    retry: "Noch einmal versuchen",
  },
};
