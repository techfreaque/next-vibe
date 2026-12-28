import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    category: "KI-Modelle",
    title: "Welches KI-Modell wofür? Aufgaben-Guide | {{appName}}",
    description:
      "Finde das passende KI-Modell für deine Aufgabe auf {{appName}}: Foto animieren, Bild bearbeiten, unzensierte Geschichten schreiben, Roleplay, Coden oder Audio erzeugen, mit aktuellen Credit-Preisen.",
    imageAlt: "Aufgaben-Guide für KI-Modelle auf {{appName}}",
    keywords:
      "welches KI Modell nutzen, Foto animieren KI, Bild zu Video KI, unzensierte KI schreiben, KI Coding Modell, {{appName}}",
  },
  breadcrumb: {
    models: "Modelle",
    guide: "Welches Modell wofür",
  },
  hero: {
    title: "Welches Modell wofür",
    subtitle:
      "Starte bei der Aufgabe, die du erledigen willst, nicht bei einer langen Modellliste. Jede Empfehlung kommt direkt aus unserem aktuellen Katalog mit live Credit-Preisen und Direktlink.",
  },
  tip: {
    title: "So vergleichst du Modelle",
    body: "Im gehosteten Chat und beim Self-Hosting mit einem externen API-Anbieter laufen die Modelle im Speicher des Anbieters. Teste eine typische Aufgabe zuerst mit einem günstigen Modell. Wenn du Modelle lokal ausführst, lass genug Speicher für den Kontext frei und vergleiche die Antwortqualität und das Tempo anhand derselben Aufgabe.",
  },
  roles: {
    budget: "Am günstigsten zum Testen",
    flagship: "Höhere Qualität",
    uncensored: "Unzensiert",
    open: "Open Weights",
    voice: "Stimme",
  },
  actions: {
    tryModel: "Modell nutzen",
    details: "Daten & Preis",
    browseAll: "Alle {{count}} Modelle ansehen",
    compareModels: "Modelle direkt vergleichen",
  },
  tasks: {
    animatePhoto: {
      title: "Ein Foto zu einem Video animieren",
      summary:
        "Lade ein Standbild als Startframe hoch, beschreibe Kamera- oder Objektbewegung und erstelle einen kurzen Clip.",
      how: "Öffne das Video-Studio, wähle dein Foto als erstes Bild und eines der Bild-zu-Video-Modelle unten, oder hänge das Foto im Chat an und bitte den Assistenten um eine Animation.",
      cta: "Video-Studio öffnen",
    },
    editImage: {
      title: "Ein Bild bearbeiten oder umgestalten",
      summary:
        "Ändere Licht, Kleidung, Hintergrund oder Stil eines bestehenden Fotos, ohne das Motiv zu verlieren.",
      how: "Öffne das Bild-Studio im Bearbeiten-Modus mit einem Modell für Bildeingabe oder lade dein Bild im Chat hoch und beschreibe die Änderung.",
      cta: "Bildbearbeitung öffnen",
    },
    uncensoredWriting: {
      title: "Unzensierte Geschichten & heikle Themen",
      summary:
        "Fiktion, Satire, politische Debatten und erwachsene Themen ohne die Filter-Wände klassischer Anbieter.",
      how: "Wähle unten ein unzensiertes oder abliteriertes Chat-Modell (für unzensierte Modelle ist einmalig eine 18+-Bestätigung nötig).",
      cta: "Schreib-Skills ansehen",
    },
    roleplay: {
      title: "Roleplay & eigene Charaktere",
      summary:
        "Bleib über lange Gespräche hinweg in der Rolle, mit konsistentem Ton, Gedächtnis und optional unzensierten Modellen.",
      how: "Starte direkt mit einem Roleplay-Modell unten oder wähle einen fertigen Charakter auf der Skills-Seite.",
      cta: "Charakter-Skills entdecken",
    },
    coding: {
      title: "Programmieren, Debuggen & Code-Review",
      summary:
        "Patches schreiben, Fehler finden, Module umbauen und fremde Codebases verstehen.",
      how: "Nutze ein schnelles Modell für kurze Änderungen und wechsle für komplexes Debugging über mehrere Dateien zu einem stärkeren Modell.",
      cta: "Alle Chat-Modelle ansehen",
    },
    everydayResearch: {
      title: "Recherche, Analyse & Alltagsfragen",
      summary:
        "Dokumente zusammenfassen, Optionen vergleichen, E-Mails entwerfen und mehrstufige Fragen durchdenken.",
      how: "Ein günstiges Modell reicht für den Alltag; für präzise Analysen lohnt sich ein Reasoning-Modell.",
      cta: "Alle Chat-Modelle ansehen",
    },
    musicVoice: {
      title: "Musik & gesprochene Stimme erzeugen",
      summary:
        "Erstelle eigene Hintergrundmusik, Songs oder natürliche Sprachaufnahmen aus Text.",
      how: "Öffne das Musik- oder Sprach-Studio, prüfe die Credit-Kosten pro Clip und starte direkt im Browser.",
      cta: "Musik-Studio öffnen",
    },
  },
};
