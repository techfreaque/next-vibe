import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Kortex",
  backToChat: "Zurück zum Chat",
  description:
    "Das Langzeitgedächtnis deiner KI. Dateien, Dokumente, Threads, Skills: durchsuchen, bearbeiten, löschen.",
  openFullPage: "Vollständige Seite öffnen",
  signIn: {
    title: "Deine KI vergisst nichts. Sobald sie dich kennt.",
    description:
      "Kortex ist das Gedächtnis deiner KI über alle Chats hinweg. Melde dich an, um zu sehen, was sie weiß und es zu steuern.",
    logIn: "Anmelden",
    signUp: "Kostenloses Konto erstellen",
  },
  modal: {
    title: "Kortex",
    description:
      "Durchsuche und verwalte das persistente Gedächtnis deiner KI.",
  },
  workspace: {
    explorer: "Explorer",
    searchTab: "Suche",
    filterPlaceholder: "Nach Dateiname filtern",
    refresh: "Aktualisieren",
    loading: "Wird geladen",
    emptyFolder: "Leerer Ordner",
    loadFailed: "Ordner konnte nicht geladen werden",
    retry: "Erneut versuchen",
    noFilterMatch:
      "Keine geladene Datei passt. Öffne weitere Ordner oder durchsuche die Inhalte.",
    showTree: "Dateibaum einblenden",
    hideTree: "Dateibaum ausblenden",
    quickOpen: "Gehe zu Datei",
    quickOpenPlaceholder: "Dateiname eingeben",
    quickOpenEmpty: "Keine Datei gefunden",
    quickOpenOpenFiles: "Geöffnete Dateien",
    quickOpenFiles: "Dateien",
    quickOpenSearch: 'Inhalte nach "{{query}}" durchsuchen',
    emptyTitle: "Keine Datei geöffnet",
    emptyMessage:
      "Wähle links eine Datei oder springe mit {{shortcut}} direkt hin.",
    newFile: "Neue Datei",
    newFileTitle: "Pfad der neuen Datei",
    newFileMessage:
      "Erinnerungen ({{memories}}) sind das, was deine KI über dich weiß und in jedem Chat nutzt. Dokumente ({{documents}}) sind deine Notizen und Projektdateien. Gib einen Pfad unter einem der beiden an.",
    newFileInvalid:
      "Der Pfad muss eine Datei unter {{memories}} oder {{documents}} sein.",
    newFileFailed: "Datei konnte nicht erstellt werden: {{message}}",
    newFileCreate: "Erstellen",
    cancel: "Abbrechen",
    delete: "Löschen",
    deleteTitle: "{{name}} löschen?",
    deleteMessage:
      "Die Datei kommt in den Papierkorb und deine KI sieht sie nicht mehr. Von dort holst du sie jederzeit zurück.",
    deleteFailed: "Löschen fehlgeschlagen: {{message}}",
    emptyGuide:
      "Erinnerungen sind das, was sich deine KI in jedem Chat über dich merkt. Dokumente sind deine Notizen und Projektdateien. Threads, Skills, Uploads und die übrigen Ordner entstehen aus deinen Chats und sind hier schreibgeschützt. Lege unter {{memories}} oder {{documents}} eine Datei an, um eigene Inhalte hinzuzufügen.",
    save: "Speichern",
    saving: "Speichert",
    saveFailed: "Nicht gespeichert: {{message}}",
    readOnly: "Schreibgeschützt",
    readOnlyHint:
      "Entsteht aus deinen Chats, Skills oder Aufgaben. Ändere sie dort.",
    unsaved: "Ungespeicherte Änderungen",
    closeTab: "{{name}} schließen",
    discardTitle: "Änderungen an {{name}} verwerfen?",
    discardMessage: "Alles seit dem letzten Speichern geht verloren.",
    discard: "Verwerfen",
    keepEditing: "Weiter bearbeiten",
    stats: "{{lines}} Zeilen, {{size}}",
    history: "Verlauf",
    closeHistory: "Verlauf schließen",
    restoreDiff: "Das ändert eine Wiederherstellung an der aktuellen Datei",
    changeDiff: "Das hat diese Änderung bewirkt",
    noDiff: "Kein Unterschied",
    diffTruncated: "Langer Diff, gekürzt.",
    unsavedBeforeRestore:
      "Speichere oder verwirf deine Änderungen, bevor du eine Version wiederherstellst.",
    searchPlaceholder: "Namen und Inhalte durchsuchen",
    searchHint:
      "Drücke Enter, um nach Dateinamen, Dokumenttexten und Text in unterstützten Uploads zu suchen.",
    searchNoResults: "Keine Treffer",
    searchFailed: "Suche fehlgeschlagen: {{message}}",
    fileFailed: "Datei konnte nicht geöffnet werden",
  },
};
