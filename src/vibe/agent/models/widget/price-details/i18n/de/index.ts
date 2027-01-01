import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  unit: {
    answer: "Credits pro Antwort",
    picture: "Credits pro Bild",
    clip: "Credits pro Musikstück",
    video: "Credits pro Video",
    voice: "Credits fürs Vorlesen",
    sound: "Credits fürs Mitschreiben",
  },
  example: {
    chat: "Deine nächste Nachricht hier",
    short: "Eine kurze Frage",
    long: "Eine Antwort in einem langen Chat",
    tools: "Eine Aufgabe mit Websuche oder Dateien",
    fixed: "Jede Antwort, kurz oder lang",
    fixedTools: "Eine Antwort mit einer Websuche",
    picture: "Ein Bild",
    pictures: "Zehn Bilder",
    clip: "Ein Musikstück",
    clips: "Fünf Musikstücke",
    seconds: "{{count}} Sekunden Video",
    message: "Eine kurze Nachricht",
    minuteSpeech: "Eine Minute Sprache",
    minuteSound: "Eine Minute Ton",
    minutesSound: "Zehn Minuten Ton",
  },
  note: {
    answerCached:
      "Lange Chats kosten mehr: Das Modell liest für jede Antwort alles noch einmal. Was es schon kennt, kostet {{percent}} weniger.",
    answer:
      "Lange Chats kosten mehr: Das Modell liest für jede Antwort alles noch einmal.",
    fixed:
      "Die Länge spielt keine Rolle. Jede Websuche oder Datei ist ein weiterer Schritt und kostet noch einmal so viel.",
    picture: "Du zahlst pro Bild. Wie lang dein Text ist, spielt keine Rolle.",
    clip: "Du zahlst pro Musikstück. Wie lang dein Text ist, spielt keine Rolle.",
    video: "Du zahlst pro Sekunde. Eine höhere Auflösung kann mehr kosten.",
    voice: "Du zahlst pro vorgelesenem Zeichen.",
    sound: "Du zahlst pro Sekunde Ton.",
    soundVaries:
      "Der Endpreis kann leicht abweichen: Wir berechnen, was der Anbieter meldet.",
    free: "Dieses Modell ist gratis. Es kostet keine Credits.",
    unknown: "Den Preis dieses Modells kennen wir nicht.",
  },
  rates: {
    title: "Pro 1 Million Tokens (750.000 Wörter)",
    reads: "Lesen",
    cached: "Erneut lesen",
    stores: "Zum erneuten Lesen speichern",
    writes: "Schreiben",
    draws: "Zeichnen",
    characters: "1.000 Zeichen",
  },
  unknown: "Preis unbekannt",
};
