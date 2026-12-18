import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "KI",
  tags: {
    uploads: "Uploads",
  },
  start: {
    title: "Großen Upload starten",
    description:
      "Lädt eine Video- oder Audiodatei hoch, die für eine einzelne Nachricht zu groß ist.",
    container: {
      title: "Großen Upload starten",
      description:
        "Lädt eine Video- oder Audiodatei hoch, die für eine einzelne Nachricht zu groß ist.",
    },
    threadId: {
      label: "Chat-ID",
      description: "Chat, für den die Datei hochgeladen wird.",
    },
    rootFolderId: {
      label: "Hauptordner",
      description:
        "Ordner des Chats. Inkognito-Uploads gehören zu diesem Browser.",
    },
    filename: {
      label: "Dateiname",
      description: "Name der ausgewählten Datei.",
    },
    mimeType: {
      label: "Dateityp",
      description: "MIME-Typ der Datei.",
      validation: "Nur Video- und Audiodateien laufen über den großen Upload.",
    },
    size: {
      label: "Größe in Byte",
      description: "Genaue Dateigröße.",
      validation: "Die Datei überschreitet das Upload-Limit.",
    },
    response: {
      uploadToken: "Upload-Token",
      partSize: "Byte pro Teil",
      partCount: "Anzahl der Teile",
    },
    success: {
      title: "Upload gestartet",
      description: "Jetzt folgen die Teile.",
    },
    errors: {
      validation: {
        title: "Ungültiger Upload",
        description: "Datei prüfen und erneut versuchen.",
      },
      network: {
        title: "Verbindung unterbrochen",
        description: "Der Upload wurde abgebrochen. Bitte erneut versuchen.",
      },
      unauthorized: {
        title: "Nicht angemeldet",
        description:
          "Melde dich an oder lade die Seite neu und versuche es erneut.",
      },
      forbidden: {
        title: "Nicht erlaubt",
        description: "Dieser Upload gehört jemand anderem.",
      },
      notFound: {
        title: "Upload nicht gefunden",
        description: "Starte den Upload neu.",
      },
      server: {
        title: "Upload fehlgeschlagen",
        description:
          "Der Speicher hat die Datei nicht angenommen. Bitte erneut versuchen.",
      },
      unknown: {
        title: "Upload fehlgeschlagen",
        description: "Etwas ist schiefgelaufen. Bitte erneut versuchen.",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Schließe den Upload zuerst ab oder brich ihn ab.",
      },
      conflict: {
        title: "Upload-Konflikt",
        description:
          "Dieser Upload ist bereits abgeschlossen. Starte einen neuen.",
      },
    },
  },
  part: {
    title: "Teil hochladen",
    description: "Speichert einen Teil eines großen Uploads.",
    container: {
      title: "Teil hochladen",
      description: "Speichert einen Teil eines großen Uploads.",
    },
    uploadToken: {
      label: "Upload-Token",
      description: "Signiertes Token aus dem Startschritt.",
    },
    partNumber: {
      label: "Teilnummer",
      description: "Position dieses Teils, beginnend bei 1.",
    },
    chunk: {
      label: "Teildaten",
      description: "Die Bytes dieses Teils.",
      validation: "Der Teil ist leer oder größer als erlaubt.",
    },
    response: {
      etag: "Prüfsumme des Teils",
    },
    success: {
      title: "Teil gespeichert",
      description: "Teil gesichert.",
    },
    errors: {
      validation: {
        title: "Ungültiger Upload",
        description: "Datei prüfen und erneut versuchen.",
      },
      network: {
        title: "Verbindung unterbrochen",
        description: "Der Upload wurde abgebrochen. Bitte erneut versuchen.",
      },
      unauthorized: {
        title: "Nicht angemeldet",
        description:
          "Melde dich an oder lade die Seite neu und versuche es erneut.",
      },
      forbidden: {
        title: "Nicht erlaubt",
        description: "Dieser Upload gehört jemand anderem.",
      },
      notFound: {
        title: "Upload nicht gefunden",
        description: "Starte den Upload neu.",
      },
      server: {
        title: "Upload fehlgeschlagen",
        description:
          "Der Speicher hat die Datei nicht angenommen. Bitte erneut versuchen.",
      },
      unknown: {
        title: "Upload fehlgeschlagen",
        description: "Etwas ist schiefgelaufen. Bitte erneut versuchen.",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Schließe den Upload zuerst ab oder brich ihn ab.",
      },
      conflict: {
        title: "Upload-Konflikt",
        description:
          "Dieser Upload ist bereits abgeschlossen. Starte einen neuen.",
      },
    },
  },
  complete: {
    title: "Großen Upload abschließen",
    description: "Fügt die Teile zu einer gespeicherten Datei zusammen.",
    container: {
      title: "Großen Upload abschließen",
      description: "Fügt die Teile zu einer gespeicherten Datei zusammen.",
    },
    uploadToken: {
      label: "Upload-Token",
      description: "Signiertes Token aus dem Startschritt.",
    },
    parts: {
      label: "Teile",
      description: "Jede Teilnummer mit ihrer Prüfsumme.",
    },
    response: {
      fileUrl: "Dateilink",
      fileId: "Datei-ID",
      filename: "Dateiname",
      mimeType: "Dateityp",
      size: "Größe in Byte",
    },
    success: {
      title: "Upload abgeschlossen",
      description: "Die Datei kann angehängt werden.",
    },
    errors: {
      validation: {
        title: "Ungültiger Upload",
        description: "Datei prüfen und erneut versuchen.",
      },
      network: {
        title: "Verbindung unterbrochen",
        description: "Der Upload wurde abgebrochen. Bitte erneut versuchen.",
      },
      unauthorized: {
        title: "Nicht angemeldet",
        description:
          "Melde dich an oder lade die Seite neu und versuche es erneut.",
      },
      forbidden: {
        title: "Nicht erlaubt",
        description: "Dieser Upload gehört jemand anderem.",
      },
      notFound: {
        title: "Upload nicht gefunden",
        description: "Starte den Upload neu.",
      },
      server: {
        title: "Upload fehlgeschlagen",
        description:
          "Der Speicher hat die Datei nicht angenommen. Bitte erneut versuchen.",
      },
      unknown: {
        title: "Upload fehlgeschlagen",
        description: "Etwas ist schiefgelaufen. Bitte erneut versuchen.",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Schließe den Upload zuerst ab oder brich ihn ab.",
      },
      conflict: {
        title: "Upload-Konflikt",
        description:
          "Dieser Upload ist bereits abgeschlossen. Starte einen neuen.",
      },
    },
  },
  errors: {
    fileTypeNotAllowed: "Dateityp {{fileType}} kann nicht angehängt werden.",
    storageFailed:
      "Der Speicher hat die Datei nicht angenommen. Bitte erneut versuchen.",
    partMismatch:
      "Ein Teil der Datei kam mit falscher Größe an. Sende die Datei erneut.",
    partsIncomplete:
      "Nicht alle Teile der Datei sind angekommen. Sende die Datei erneut.",
    sessionExpired: "Dieser Upload ist abgelaufen. Sende die Datei erneut.",
    sessionInvalid: "Dieser Upload ist ungültig. Sende die Datei erneut.",
    uploadInterrupted:
      "Der Datei-Upload wurde nicht fertig. Prüfe deine Verbindung und sende erneut.",
  },
};
