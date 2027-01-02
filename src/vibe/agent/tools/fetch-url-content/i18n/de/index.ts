import type { translations as enTranslations } from "../en";
export const translations: typeof enTranslations = {
  category: "Information",
  get: {
    title: "URL-Inhalt Abrufen",
    titleShort: "URL abrufen",
    description:
      "Lies eine Webseite als reinen Text oder speichere eine Datei aus dem Netz in deinen Dokumenten.",
    aiDescription:
      "Lies Inhalte als Markdown oder lade die Originaldatei per GET von einer bekannten HTTP- oder HTTPS-Adresse herunter (nimmt kein method, headers oder body an). Suche Seiten zuerst mit web-search und übergib dann die gefundene URL. Der optionale Suchausdruck filtert den Inhalt dieser Seite. Wenn du angemeldet bist, kannst du stattdessen eine Datendatei herunterladen (CSV, JSON, GeoJSON, XLSX, ZIP, PDF, bis 50 MB). Gib dafür saveTo mit einem Cortex-Pfad wie /documents/data/ (behält den Dateinamen) oder /documents/data/shops.csv: Die Rohdatei wird unverändert gespeichert. Download-Links: Zeige jeden Link immer als Markdown-Link [Dateiname](url), nie in Backticks oder im Codeblock. Ein Link funktioniert im angemeldeten Browser des Nutzers (Cookie-Login), per Klick oder im neuen Tab; für Fetch-Tools oder andere Sitzungen ist er nicht gedacht.",
    form: {
      title: "URL-Abruf-Parameter",
      description:
        "Konfigurieren Sie die URL, von der Inhalte abgerufen werden sollen",
    },
    fields: {
      url: {
        title: "URL",
        description:
          "Die vollständige URL, beginnend mit http:// oder https://. Der Link einer Datei aus diesem Chat beginnt mit /api/: übernimm ihn genau so und setze keine Domain davor. Private und lokale Adressen (etwa localhost oder LAN-IPs) sind nicht erreichbar. Wenn du eine Aktion in dieser App ausführen möchtest, suche das passende Werkzeug mit tool-help.",
        placeholder: "https://beispiel.de",
      },
      query: {
        title: "Seitenfilter (optional)",
        description:
          "Regex-Filter nach dem Abrufen von url (erfordert url; für Websuchen ohne URL nutze web-search). Nur Absätze, die das Muster treffen, werden zurückgegeben, nach Trefferzahl gewichtet, bis zum Zeichenlimit. Ohne Angabe erhält man die vollständige Seite (bei großen Seiten mittig gekürzt). Syntax: JS-Regex - 'Authentifizierung', '(login|signup)', 'class\\s+\\w+'. Ungültiger Regex fällt auf wörtliche Übereinstimmung zurück.",
        placeholder: "Authentifizierung",
      },
      saveTo: {
        title: "Als Datei speichern (optional)",
        description:
          "Cortex-Pfad, unter dem die Rohdatei gespeichert wird, statt sie als Text zu lesen, z. B. /documents/data/ oder /documents/data/shops.csv. Bis 50 MB. Zum Speichern von Dateien musst du angemeldet sein. Lass saveTo weg, wenn du eine Seite ohne Anmeldung lesen möchtest.",
        placeholder: "/documents/data/",
      },
    },
    saveTo: {
      saved: "{{path}} gespeichert ({{size}} Bytes, {{mimeType}}).",
      savedToChat: "Datei gespeichert ({{size}} Bytes, {{mimeType}}): {{url}}.",
      processHint: "Weiterverarbeiten mit {{processor}}.",
      processUrlHint: "Übergib diese URL an {{processor}} in files.",
    },
    response: {
      message: {
        title: "Nachricht",
        description: "Statusmeldung über den Abrufvorgang",
      },
      content: {
        title: "Inhalt",
        description: "Der extrahierte Inhalt im Markdown-Format",
      },
      truncated: {
        title: "Gekürzt",
        description: "Ob der Inhalt aufgrund der Größe gekürzt wurde",
      },
      truncatedNote: {
        title: "Kürzungshinweis",
        description: "Details zur Kürzung und wie man mehr Inhalt erhält",
      },
      url: {
        title: "Original ansehen",
        description: "Die abgerufene URL",
      },
      statusCode: {
        title: "Statuscode",
        description: "HTTP-Statuscode der Antwort",
      },
      timeElapsed: {
        title: "Verstrichene Zeit (ms)",
        description: "Zeit zum Abrufen des Inhalts in Millisekunden",
      },
      savedPath: {
        title: "Gespeichert unter",
        description: "Cortex-Pfad der gespeicherten Datei",
      },
      downloadUrl: {
        title: "Datei herunterladen",
        description: "Link zur gespeicherten Datei",
      },
      savedBytes: {
        title: "Größe (Bytes)",
        description: "Größe der gespeicherten Datei",
      },
      savedMimeType: {
        title: "Dateityp",
        description: "Inhaltstyp der gespeicherten Datei",
      },
    },
    errors: {
      mediaTooLarge:
        "Diese Adresse ist eine Datei ({{mimeType}}) mit {{size}} MB, keine Seite. Dateien über {{limit}} MB lassen sich hier nicht öffnen. Nimm einen kürzeren Ausschnitt oder eine kleinere Fassung.",
      saveTo: {
        needsAccount:
          "Dateien speichern geht nur mit kostenlosem Konto. Registriere dich und frag dann noch einmal.",
        notWritable:
          "Speichere Dateien unter /documents/, zum Beispiel /documents/data/ oder /documents/data/shops.csv.",
        tooLargeMedia:
          "Die Datei ist größer als {{limit}} MB, mehr lässt sich hier nicht speichern. Audio und Video bis {{mediaLimit}} MB brauchen kein Speichern: Gib den Link direkt an {{tools}}.",
        tooLarge:
          "Die Datei ist größer als {{limit}} MB, mehr lässt sich hier nicht speichern. Dieselbe Adresse scheitert wieder: Nutze einen kleineren Auszug oder einen gefilterten Download-Link, oder lade die Datei selbst von ihrer Adresse herunter.",
        notPublic: "Herunterladen geht nur von öffentlichen http(s)-Adressen.",
        robots:
          "Die robots.txt der Website verbietet automatische Downloads dieser Datei. Nutze eine öffentliche Quelle, die den automatischen Zugriff erlaubt, oder hänge eine Kopie an, die du teilen darfst.",
        httpStatus:
          "Die Website hat für diese Datei mit HTTP {{status}} geantwortet. Prüfe den Link oder nutze eine andere Quelle.",
        empty:
          "Die Website hat eine leere Datei gesendet. Prüfe den Downloadlink oder nutze eine andere Quelle.",
        failed:
          "Die Datei ließ sich nicht herunterladen. Prüfe den Link oder versuch es später noch einmal.",
        storeFailed:
          "Die Datei wurde heruntergeladen, konnte aber nicht gespeichert werden. Versuch es noch einmal.",
      },
      ownApiUrl:
        "Diese URL führt zu einem API-Endpunkt dieser App. Suche mit {{tool}} nach dem Werkzeug für die gewünschte Aktion und rufe es mit den angegebenen Parametern auf.",
      ownInstanceUrl:
        "Diese Seite gehört zur App und zeigt Kontodaten. Sie lässt sich nicht wie eine Webseite abrufen. Finde das passende Tool mit {{tool}} (cortex-read für Dateien). Öffentliche Seiten der App wie Hilfe, Doku, Preise und Blog lassen sich über ihre URL ohne Parameter abrufen.",
      privateCortexFile:
        "Dieser Link öffnet eine private Cortex-Datei. Lies sie mit {{tool}} und dem Pfad {{path}}.",
      privateStorageFile:
        "Unter diesem Link liegt keine deiner Dateien, er lässt sich nicht abrufen. Bau und rate nie einen Dateilink: Kopiere ihn genau aus diesem Chat oder aus einem Tool-Ergebnis. Für ein Cortex-Dokument gib {{reader}} seinen Cortex-Pfad.",
      privateStorageFileNoTools:
        "Unter diesem Link liegt keine deiner Dateien, er lässt sich nicht abrufen. Bau und rate nie einen Dateilink. Arbeite mit dem, was im Chat geteilt wurde.",
      ownStorageFileUnreadable:
        "Die Datei liegt in deinem Speicher, ließ sich gerade aber nicht lesen. Versuch es gleich noch einmal.",
      privateThread:
        "Dieser Link führt zu einem Chat. Nutze {{tool}} mit der Chat-ID. So kannst du die Nachrichten lesen, auf die dein Konto Zugriff hat.",
      validation: {
        title: "Validierungsfehler",
        description: "Die URL ist ungültig oder fehlt",
      },
      internal: {
        title: "Abruffehler",
        description: "Beim Abrufen der URL ist ein Fehler aufgetreten",
        detail: "Abruffehler: {{message}}",
      },
      hostedRestricted:
        "Die gehostete Version ruft nur öffentliche Seiten ab. Wenn du dazu berechtigt bist, kannst du die Seite im Browser [deiner eigenen Instanz]({{url}}) öffnen.",
      hostedBrowserHint:
        "Versuch es mit dem Browser auf [deiner eigenen Instanz]({{url}}).",
      robotsDisallowed:
        "Die robots.txt dieser Website blockiert den automatisierten Abruf dieser URL. Nutze eine öffentliche Quelle, die den automatischen Zugriff erlaubt, oder hänge eine Kopie an, die du teilen darfst.",
      robotsUnavailable:
        "Die robots.txt der Website konnte nicht gelesen werden. Deshalb wurde die Seite nicht abgerufen. Versuche es später erneut oder nutze eine andere öffentliche Quelle.",
      robotsConnectionReset:
        "Die Website hat die Verbindung abgebrochen, bevor ihre robots.txt gelesen werden konnte. Die Seite wurde deshalb nicht abgerufen. So weisen Websites automatische Zugriffe ab, ein neuer Versuch hilft meist nicht. Nutze eine andere öffentliche Quelle.",
      directFileOverReadCap:
        "Unter dieser Adresse liegt eine Datei mit mehr als {{limit}} MB, zu groß, um sie als Seite zu lesen. Ein weiterer Leseversuch scheitert genauso: Lade sie mit saveTo und einem Cortex-Pfad herunter (bis {{saveLimit}} MB).",
      directUnsupportedContent:
        "Diese URL liefert eine Datei, die der Seitenleser nicht auslesen kann. Gib einen Cortex-Pfad in saveTo an, um sie herunterzuladen.",
      scraperUnavailable:
        "Der Dienst konnte die Seite nicht laden. Versuch es später erneut oder nutze eine andere Quelle.",
      target: {
        emptyBody:
          "Diese URL hat eine leere Antwort geliefert. Verwende einen Link, der die gewünschte Seite direkt öffnet.",
        noContent:
          "Diese Adresse liefert keinen Inhalt (HTTP 204). Verwende den direkten Link zur gewünschten Seite.",
        httpStatus:
          "Die Website meldet HTTP {{status}}. Versuche es später erneut oder nutze eine andere Quelle.",
        network: {
          timeout:
            "Die Verbindung zur Website hat zu lange gedauert. Versuche es später erneut oder nutze eine andere Quelle.",
          dns: "Unter dieser Adresse wurde keine Website gefunden. Rate keine andere: Suche nach der Website oder prüfe die Schreibweise des Links.",
          tls: "Zur Website konnte keine sichere Verbindung aufgebaut werden. Prüfe den Link oder nutze eine andere Quelle.",
          reset:
            "Die Verbindung zur Website wurde getrennt. Versuche es später erneut oder nutze eine andere Quelle.",
        },
        badRequest:
          "Die Website hat die Anfrage abgelehnt (HTTP 400). Prüfe den Link und seine Parameter.",
        browserVerification:
          "Die Website sperrt automatische Leser mit einer Überprüfung, deshalb lässt sich diese Seite nicht lesen. Eine Wiederholung hilft nicht. Nutze stattdessen ein Suchergebnis oder eine andere öffentliche Quelle.",
        authenticationRequired:
          "Die Website verlangt eine Anmeldung (HTTP 401). Eine Wiederholung hilft nicht. Nutze stattdessen einen öffentlichen Link, ein Suchergebnis oder eine andere Quelle.",
        accessDenied:
          "Die Website verweigert den Zugriff (HTTP 403). Eine Wiederholung hilft nicht. Nutze stattdessen ein Suchergebnis oder eine andere öffentliche Quelle.",
        notFound:
          "Unter dieser Adresse gibt es auf der Website keine Seite (HTTP 404). Rate keine andere Adresse: Suche nach der Seite oder nimm einen Link aus den Suchergebnissen.",
        methodNotAllowed:
          "Die Website lässt für diese Adresse keine GET-Anfragen zu (HTTP 405). Verwende einen Link, der den Inhalt direkt im Browser öffnet.",
      },
      notConfigured: {
        title:
          "{{label}} API-Schlüssel fehlt. Trage {{envKey}}=<dein-schlüssel> in deine .env-Datei ein. Schlüssel gibt es auf {{url}}",
        description: "{{label}} einrichten, um Webseiten abzurufen",
      },
      timeout: {
        title: "Zeitüberschreitung",
        description: "Der URL-Abruf hat die Zeitgrenze überschritten",
        detail:
          "Zeitüberschreitung beim Abrufen von {{url}}. Die Seite ist möglicherweise zu langsam oder nicht verfügbar.",
      },
    },
    success: {
      title: "Abruf Erfolgreich",
      description: "Der URL-Inhalt wurde erfolgreich abgerufen",
      detail: "{{url}} abgerufen",
      mediaFile:
        "Diese Adresse ist eine Datei ({{mimeType}}), keine Seite. Übergib sie an {{tool}}, um den Inhalt zu sehen oder zu hören.",
    },
  },
  tags: {
    scraping: "Scraping",
    web: "Web",
    content: "Inhalt",
  },
  cleanup: {
    post: {
      title: "URL-Cache Bereinigung",
      titleShort: "Cache leeren",
      description: "Veraltete URL-Cache-Dateien älter als 7 Tage löschen",
      container: {
        title: "Bereinigungsergebnisse",
        description: "Zusammenfassung der gelöschten Cache-Dateien",
      },
      response: {
        deletedCount: "Gelöschte Dateien",
        totalScanned: "Gesamt gescannt",
        retentionDays: "Aufbewahrungstage",
      },
      success: {
        title: "Cache bereinigt",
        description: "Veraltete URL-Cache-Dateien wurden entfernt",
      },
    },
    errors: {
      server: {
        title: "Bereinigungsfehler",
        description:
          "Beim Bereinigen des URL-Caches ist ein Fehler aufgetreten",
      },
    },
    name: "URL-Cache-Bereinigung",
    description: "Wöchentliche Bereinigung veralteter URL-Cache-Dateien",
  },
};
