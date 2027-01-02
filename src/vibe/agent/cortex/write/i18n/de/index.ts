import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  upload: {
    title: "Datei hochladen",
    description: "Eine Datei vom Gerät in einen Ordner legen.",
    folder: "Ordner",
    file: "Datei",
    tooLarge: "Größer als erlaubt",
  },
  post: {
    title: "Datei speichern",
    titleShort: "Datei schreiben",
    description:
      "Speichert eine Datei unter /documents/ oder /memories/. Gib Pfad und Inhalt an.",
    dynamicTitle: "Gespeichert: {{path}}",
    plannedTitle: "{{path}} speichern",
    status: {
      loading: "Schreiben...",
      done: "Gespeichert",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Pfad",
        description:
          "Zielort. Deutsche Wurzel: /erinnerungen/, /dokumente/. Beispiel: /dokumente/notizen/ideen.md. Verwende Bindestriche anstelle von % oder _.",
      },
      content: {
        label: "Inhalt",
        description: "Was reinschreiben (Markdown)",
      },
      createParents: {
        label: "Ordner anlegen",
        description: "Fehlende Ordner automatisch erstellen",
      },
    },
    submitButton: {
      label: "Speichern",
      loadingText: "Wird gespeichert...",
    },
    response: {
      path: { content: "Pfad" },
      size: { text: "Größe" },
      created: { text: "Neue Datei" },
      updated: { text: "Aktualisiert" },
      updatedAt: { content: "Aktualisiert" },
      revisionId: { content: "Revision" },
      diff: { content: "Änderungen" },
      pinned: { text: "Angeheftet" },
      pinFits: { text: "Passt in den Prompt" },
      note: { content: "Hinweis zur Anheftung" },
      downloadUrl: { content: "Download-Link" },
      content: { content: "Inhalt" },
    },
    errors: {
      invalidFilePath:
        "Verwende einen kurzen Dateipfad mit benannten Ordnern. Vermeide aufeinanderfolgende Punkte und Steuerzeichen.",
      pathWildcards: "Ersetze % im Dateipfad durch Bindestriche.",
      pathNeedsFileName:
        "Ergänze den Ordnerpfad um einen Dateinamen wie notizen.md.",
      skillNotFound:
        "Zu diesem Dateinamen gibt es keinen Skill. Lege den Skill zuerst mit skill-create an und schreib dann seine Datei.",
      outsideWritableRoots:
        "Dieser Pfad liegt außerhalb der beschreibbaren Cortex-Ordner. Schreibe unter {{documentsRoot}} oder {{memoriesRoot}}.",
      readOnlyMount:
        "Dieser Cortex-Ordner ist schreibgeschützt. Schreibe stattdessen unter {{documentsRoot}} oder {{memoriesRoot}}.",
      validation: {
        title: "Ungültige Eingabe",
        description: "Pfad und Inhalt prüfen",
      },
      network: { title: "Offline", description: "Server nicht erreichbar" },
      unauthorized: { title: "Nicht eingeloggt", description: "Erst anmelden" },
      forbidden: {
        title: "Nur lesen",
        description: "Dieser Pfad ist schreibgeschützt",
      },
      notFound: {
        title: "Ordner fehlt",
        description: "Übergeordneter Ordner existiert nicht",
      },
      server: {
        title: "Serverfehler",
        description: "Etwas ist schiefgelaufen",
      },
      unknown: { title: "Fehler", description: "Etwas ist schiefgelaufen" },
      unsavedChanges: {
        title: "Nicht gespeichert",
        description: "Erst speichern oder verwerfen",
      },
      conflict: { title: "Existiert schon", description: "Da ist schon etwas" },
    },
    success: {
      title: "Gespeichert",
      description: "Datei gespeichert",
    },
  },
};
