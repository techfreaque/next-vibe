import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Python ausführen",
    titleShort: "Python",
    description:
      "Mach aus deinen Daten Tabellen, Dokumente, PDFs oder Diagramme. Python sortiert und bereinigt sie.",
    aiDescription:
      'Führt Python 3 in einer Sandbox auf den Cortex-Dateien des Nutzers aus. Damit erstellst oder konvertierst du Dateien (Excel .xlsx, Word .docx, PDF, CSV, JSON, Diagramme als PNG) und bereinigst, filterst, verknüpfst, sortierst oder fasst Daten zusammen. Sofort importierbar: pandas, numpy, scipy, openpyxl, xlsxwriter, python-docx (import docx), pypdf, matplotlib, lxml, pillow, cryptography, pycryptodome (import Crypto), reportlab (PDF). Keine Shell, keine Unterprozesse, keine Threads. Kein ffmpeg: Audio und Video werden hier nicht verarbeitet. Es gibt keine Systemschriften: Nutze in Pillow ImageFont.load_default(size=24) und registriere in reportlab matplotlib.get_data_path()/fonts/ttf/DejaVuSans.ttf für polnische, slowakische, griechische oder kyrillische Buchstaben. Kein Netzwerk und kein pip: Lade Daten zuerst mit fetch-url (saveTo) herunter und lies sie dann hier ein. Dateien: Der Cortex liegt unter seinen gewohnten Pfaden. Jede Textdatei unter /documents und /memories ist vorhanden. Gespeicherte Dateien (xlsx, pdf...) sowie Pfade unter /uploads/... und /gens/... werden geladen, wenn dein Code sie als String-Literal nennt oder du sie in files angibst (ein Ordner bringt seine Dateien mit). Speichere Ergebnisse unter /documents/ (z. B. /documents/exports/report.xlsx): Neue oder geänderte Dateien dort landen im Cortex und kommen mit Download-Link zurück. Alles, was woanders geschrieben wird (Arbeitsverzeichnis /work, /tmp), wird verworfen. Neue Ordner zuerst anlegen: os.makedirs("/documents/exports", exist_ok=True). In öffentlichen und Inkognito-Chats und bei ausgeschaltetem Gedächtnis ist der Cortex aus: Übergib eigene Datei-URLs in files (sie erscheinen unter /inputs/) und schreibe Ergebnisse nach /outputs/. Jeder Aufruf startet einen frischen Interpreter (kein Zustand zwischen Aufrufen). Aufrufe laufen nacheinander, auch wenn du sie gleichzeitig sendest: Pack Schritte, für die du kein früheres Ergebnis sehen musst, in ein einziges Skript. Limits pro Lauf: 120 CPU-Sekunden, 1,5 GB Arbeitsspeicher, 5 Minuten, 50 Ausgabedateien mit je bis zu 50 MB. Warten und sleep zählen zu den 5 Minuten. Ein gestoppter Lauf speichert keine Dateien und liefert nur das Ende seiner Ausgabe: Teile Arbeit, die eine Grenze sprengen könnte, auf mehrere Aufrufe auf, die je ein Zwischenergebnis unter /documents/ speichern. stdout und stderr kommen zurück (lange Ausgaben werden in der Mitte gekürzt; den Text einer Datei liest cortex-read Seite für Seite), ein Python-Fehler kommt als error mit Traceback zurück. Download-Links: Zeige jeden Link immer als Markdown-Link [Dateiname](url), nie in Backticks oder im Codeblock. Ein Link funktioniert im angemeldeten Browser des Nutzers (Cookie-Login), per Klick oder im neuen Tab; für Fetch-Tools oder andere Sitzungen ist er nicht gedacht.',
    dynamicTitle: "Python: {{path}}",
    status: {
      loading: "Läuft...",
      done: "Fertig",
    },
    tags: {
      code: "Code",
      files: "Dateien",
    },
    fields: {
      code: {
        label: "Python-Code",
        description:
          "Python-3-Quelltext. Lies und schreibe Cortex-Dateien unter ihren Pfaden, speichere Ergebnisse unter /documents/. Wenn ein Tool eine Task-ID zurückgibt, warte mit await-task auf das Ergebnis. Verzichte im Python-Code auf sleep und Abfrageschleifen.",
        placeholder:
          'import pandas as pd\ndf = pd.read_csv("/documents/data.csv")\ndf.to_excel("/documents/data.xlsx", index=False)',
      },
      files: {
        label: "Weitere Dateien",
        description:
          "Cortex-Pfade (Dateien oder Ordner) oder eigene Datei-URLs, die geladen werden sollen. Pfade, die im Code stehen, werden auch ohne diese Angabe geladen.",
        placeholder: "/uploads/documents/.../sales-xlsx.md",
      },
    },
    submitButton: {
      label: "Ausführen",
      loadingText: "Läuft...",
    },
    response: {
      ok: { text: "Ohne Fehler beendet" },
      stdout: { content: "Ausgabe" },
      stderr: { content: "Fehler und Warnungen" },
      error: { content: "Python-Fehler" },
      outputFiles: {
        path: { content: "Datei" },
        size: { text: "Größe" },
        mimeType: { content: "Typ" },
        created: { text: "Neu" },
        downloadUrl: { content: "Download" },
      },
      notes: { content: "Hinweise" },
      cpuSeconds: { text: "CPU-Sekunden" },
      wallMs: { text: "Laufzeit (ms)" },
      queuePosition: { text: "Platz in der Warteschlange" },
    },
    notes: {
      loaded: "{{path}} geladen",
      loadedAs: "{{source}} als {{path}} geladen",
      inputNotFound:
        "{{source}} existiert nicht oder gehört dir nicht. Prüfe den Pfad mit cortex-list.",
      existsNotLoaded:
        "{{path}} existiert, wurde aber nicht geladen. Nenne die Datei in files und starte den Code noch einmal.",
      moreFilesNotLoaded:
        "{{count}} weitere Dateien, die dein Code brauchen könnte, wurden nicht geladen: Pro Lauf sind es höchstens {{limit}}. Nenne die nötigen in files.",
      inputNotAllowed: "{{source}} lässt sich in Python nicht öffnen.",
      inputTooLarge:
        "{{source}} wurde nicht geladen: Ein Lauf nimmt höchstens {{limit}} MB an Eingabedateien an. Dateien in files werden zuerst geladen. Starte erneut nur mit dem, was dieser Lauf braucht, und teile die Arbeit auf mehrere Läufe auf, wenn das noch zu viel ist.",
      inputWithoutCortex:
        "{{source}} wurde nicht geladen: Dieser Chat hat keinen Cortex. Übergib stattdessen eine eigene Datei-URL.",
      saveFailed: "{{path}} wurde nicht gespeichert: {{reason}}",
      outputSkipped: "{{path}} wurde nicht gespeichert (Limit: {{limit}}).",
      discarded:
        "Nicht gespeichert (außerhalb von /documents und /memories geschrieben): {{paths}}. Schreibe Dateien, die bleiben sollen, unter /documents/.",
      discardedWithoutCortex:
        "Nicht gespeichert (außerhalb von /outputs geschrieben): {{paths}}. Schreibe Dateien, die bleiben sollen, unter /outputs/.",
      gap: {
        process:
          "Die Sandbox kann keine anderen Programme starten, auch nicht beim nächsten Versuch. Erledige diesen Schritt in Python.",
        mediaProcess:
          "Die Sandbox hat kein ffmpeg und kann keine anderen Programme starten, auch nicht beim nächsten Versuch. Für Audio und Video nimm die Medien-Tools: {{tools}}.",
        thread:
          "Die Sandbox kann keine Threads starten, auch nicht beim nächsten Versuch. Führe die Arbeit Schritt für Schritt aus.",
        font: "Die Sandbox hat keine Systemschriften. Nimm in Pillow ImageFont.load_default(size=24).",
        module:
          "Dieses Modul fehlt in der Sandbox, und pip funktioniert hier nicht. Nimm ein Paket aus der Beschreibung des Tools oder schreibe deinen eigenen Code direkt ins Skript.",
        pdfModule:
          "Für PDF-Dateien hat die Sandbox nur pypdf und reportlab, und pip funktioniert hier nicht. Lies, teile oder verbinde PDF-Dateien mit pypdf und erstelle neue mit reportlab. PDF-Seiten in Bilder umwandeln kann die Sandbox nicht.",
        network:
          "Die Sandbox hat kein Netz, auch nicht beim nächsten Versuch. Lade Daten aus dem Web zuerst mit fetch-url und saveTo herunter und lies hier die gespeicherte Datei.",
        networkWithoutCortex:
          "Die Sandbox hat kein Netz, auch nicht beim nächsten Versuch. Lade Daten aus dem Web zuerst mit fetch-url und saveTo herunter, gib den erhaltenen Link in files an und lies die Datei unter /inputs/.",
        networkAddress: "Rufe diese Adresse mit fetch-url ab: {{address}}",
      },
    },
    widget: {
      code: "Code",
      output: "Ausgabe",
      noOutput: "Keine Ausgabe",
      files: "Dateien",
      download: "Herunterladen",
      failed: "Python-Fehler",
      stats: "{{cpu}} CPU-s, {{ms}} ms",
      queued:
        "In der Warteschlange: Platz {{position}}. Der Lauf startet, sobald die Sandbox frei ist.",
    },
    errors: {
      validation: {
        title: "Eingabe prüfen",
        description: "Gib Python-Code an (bis zu 100.000 Zeichen)",
      },
      network: {
        title: "Offline",
        description: "Server nicht erreichbar",
      },
      unauthorized: {
        title: "Nicht angemeldet",
        description:
          "Leg ein kostenloses Konto an, um Code auf deinen Dateien auszuführen",
      },
      forbidden: {
        title: "Nicht erlaubt",
        description: "Hier darfst du keinen Code ausführen",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Eine genannte Datei existiert nicht",
      },
      server: {
        title: "Serverfehler",
        description: "Die Sandbox ist ausgefallen. Versuch es noch einmal.",
      },
      unknown: { title: "Fehler", description: "Etwas ist schiefgelaufen" },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Erst speichern oder verwerfen",
      },
      conflict: {
        title: "Konflikt",
        description: "Eine Datei hat sich während der Ausführung geändert",
      },
      inputsFailed:
        "Deine Dateien konnten nicht geladen werden. Versuch es noch einmal.",
      printedBeforeStop: "Das Ende der Ausgabe vor dem Stopp:\n{{output}}",
      nothingPrinted:
        "Vor dem Stopp hat das Skript nichts ausgegeben. Gib in langen Schleifen mit print den Fortschritt aus: Beim nächsten Stopp siehst du dann, wie weit es kam.",
      limitsLine:
        "Grenzen pro Lauf: {{cpuSeconds}} CPU-Sekunden, {{memoryMb}} MB Arbeitsspeicher, {{wallSeconds}} Sekunden insgesamt (Warten und sleep zählen mit), kein Netzwerk. Jeder Aufruf startet einen frischen Interpreter: Teile längere Arbeit auf mehrere Aufrufe auf, die ihr Zwischenergebnis unter /documents/ speichern und das vorherige einlesen.",
      cpuLimit:
        "Gestoppt: Dieser Lauf hat {{used}} CPU-Sekunden verbraucht, ein Lauf darf {{seconds}} verbrauchen. Python läuft hier in WebAssembly, etwa halb so schnell wie auf einem normalen Rechner. Ersetze Python-Schleifen über Bytes oder Zeilen durch Array-Operationen mit numpy oder pandas, oder verarbeite pro Lauf weniger Daten. {{limits}}",
      memoryLimit:
        "Gestoppt: Dieser Lauf hat {{used}} MB Arbeitsspeicher belegt, ein Lauf darf {{megabytes}} MB belegen. Lies nur die Spalten ein, die du brauchst, oder teile die Daten auf. {{limits}}",
      wallLimit:
        "Nach {{seconds}} Sekunden gestoppt. Der Code hat gewartet oder zu lange gebraucht. {{limits}}",
      outputLimit:
        "Der Lauf hat mehr Ausgabe erzeugt, als die Sandbox zurückgeben kann. Schreibe weniger oder kleinere Dateien.",
      crashed:
        "Die Python-Sandbox ist unerwartet abgebrochen. Starte erneut; passiert es wieder, vereinfache den Code.",
      cancelled: "Abgebrochen: Der Aufrufer hat den Lauf beendet.",
      unavailable:
        "Die Python-Sandbox ist auf diesem Server gerade nicht verfügbar. Versuch es in einer Minute erneut.",
    },
    success: {
      title: "Code ausgeführt",
      description: "Ausgabe und Dateien siehst du unten",
    },
  },
};
