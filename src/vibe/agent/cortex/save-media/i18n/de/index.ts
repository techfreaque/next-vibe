import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Medien im Cortex sichern",
    titleShort: "Im Cortex sichern",
    description:
      "Behalte ein Bild, Video oder eine Aufnahme für immer, auch wenn du den Chat dazu löschst.",
    aiDescription:
      "Bewahrt eine generierte oder hochgeladene Datei dauerhaft auf. /gens/ und /uploads/ sind automatische Sammlungen, die an Chats hängen: Wird ein Chat gelöscht, verschwinden auch seine Medien. Dieses Tool legt eine unabhängige Kopie der Datei ab und schreibt eine Cortex-Datei, die sie zeigt (Standardordner /documents/media/). Löschst du den Chat später, bleibt die Kopie unberührt. Übergib source: einen /gens/- oder /uploads/-Pfad aus cortex-list oder die exakte gespeicherte Datei-URL (imageUrl, audioUrl, videoUrl) einer Datei, die hier erstellt oder hochgeladen wurde. Optional path: wohin die Cortex-Datei kommt, unter /documents/ oder /memories/, mit Endung .md. Optional title. In Inkognito-Chats nicht verfügbar. Gibt path, link (gehört in eine Notiz, die auf die Datei verweist, und gilt auch nach Verschieben oder Umbenennen) und mediaUrl zurück (mediaUrl taugt als Eingabe für andere Medien-Tools). Kopiere Dateipfade Zeichen für Zeichen aus einer imageUrl, videoUrl, audioUrl oder fileUrl, die dir gezeigt wurde; tippe oder rekonstruiere nie eine Datei-ID. Zum Löschen der Kopie verwendest du ihren Cortex-Pfad. Mit cortex-preview und change=delete kannst du vorher prüfen, ob sie sich löschen lässt.",
    dynamicTitle: "Gesichert unter {{path}}",
    status: {
      loading: "Wird gesichert...",
      done: "Gesichert",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      source: {
        label: "Zu sichernde Datei",
        description:
          "Ein /gens/- oder /uploads/-Pfad oder die gespeicherte Datei-URL einer deiner Dateien",
        placeholder: "/gens/images/2026-12/red-fox-...md",
      },
      path: {
        label: "Speichern unter",
        description:
          "Cortex-Datei unter /documents/ oder /memories/. Leer: /documents/media/<name>.md",
        placeholder: "/documents/media/red-fox.md",
      },
      title: {
        label: "Titel",
        description:
          "Überschrift der Cortex-Datei. Leer: der Prompt oder der Dateiname",
      },
    },
    submitButton: {
      label: "Im Cortex sichern",
      loadingText: "Wird gesichert...",
    },
    response: {
      path: { content: "Cortex-Pfad" },
      link: { content: "Link für Notizen" },
      mediaUrl: { content: "Medienadresse" },
      mimeType: { content: "Typ" },
      size: { text: "Größe" },
    },
    errors: {
      validation: {
        title: "Eingabe prüfen",
        description:
          "Gib einen /gens/- oder /uploads/-Pfad oder eine gespeicherte Datei-URL an",
      },
      network: { title: "Offline", description: "Server nicht erreichbar" },
      unauthorized: {
        title: "Nicht angemeldet",
        description: "Melde dich zuerst an",
      },
      forbidden: {
        title: "Nicht erlaubt",
        description: "Diese Datei lässt sich nicht in deinem Cortex sichern",
      },
      notFound: {
        title: "Datei nicht gefunden",
        description: "Die Datei existiert nicht oder gehört nicht dir",
      },
      server: { title: "Serverfehler", description: "Sichern fehlgeschlagen" },
      unknown: { title: "Fehler", description: "Etwas ist schiefgelaufen" },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Erst speichern oder verwerfen",
      },
      conflict: {
        title: "Name vergeben",
        description: "Unter diesem Pfad gibt es schon eine Cortex-Datei",
      },
      sourceNotFound:
        "Die Datei wurde nicht gefunden. Nutze einen /gens/- oder /uploads/-Pfad aus cortex-list oder die exakte gespeicherte Datei-URL einer Datei, die du erstellt oder hochgeladen hast.",
      incognito:
        "Inkognito-Medien landen nie in deinem Konto. Öffne die Datei in einem normalen Chat, um sie zu sichern.",
      tooLarge: "Die Datei ist größer als {{limit}} MB.",
      destinationNotWritable:
        "Speichere die Datei unter /documents/ oder /memories/, zum Beispiel /documents/media/name.md.",
      destinationExists:
        "{{path}} gibt es schon. Wähle einen anderen Pfad oder lass das Feld leer.",
      storeFailed:
        "Die Kopie ließ sich nicht speichern. Versuch es noch einmal.",
    },
    success: {
      title: "Im Cortex gesichert",
      description: "Die Datei bleibt, auch wenn ihr Chat gelöscht wird",
    },
    widget: {
      deleteHint:
        "Zum Löschen der Kopie verwendest du ihren Cortex-Pfad. Mit cortex-preview und change=delete kannst du vorher prüfen, ob sie sich löschen lässt.",
      keptHint:
        "Diese Kopie gehört dir: Löschst du den Chat, aus dem sie stammt, bleibt sie erhalten.",
      open: "Im Cortex öffnen",
    },
  },
};
