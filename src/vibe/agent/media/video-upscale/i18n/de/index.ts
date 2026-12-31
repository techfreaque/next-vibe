import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Video hochskalieren",
  description:
    "Erhöhe die Auflösung eines vorhandenen Clips. Lass dir vor dem Start den Preis anzeigen.",
  source: "Ausgangsvideo",
  sourceHelp:
    "Füge einen gespeicherten Dateipfad oder einen direkten HTTPS-Link zum Video ein.",
  resolution: "Zielauflösung",
  credits: "Credits",
  maxCreditsHelp:
    "Lass das Feld für eine kostenlose Schätzung leer. Gib zum Hochskalieren den angezeigten Betrag an.",
  result: "Hochskaliertes Video",
  failed: "Das Video konnte nicht hochskaliert werden.",
  unavailable:
    "Auf dieser Instanz ist das Hochskalieren von Videos nicht verfügbar.",
  sourceFailed:
    "Wähle ein Video, auf das du Zugriff hast und das höchstens {{limit}} MB groß ist.",
  sourceTooLarge:
    "Das Video ist {{size}} MB groß. Hochskalieren geht bis {{limit}} MB.",
  invalidClip:
    "Wähle einen MP4-, MOV- oder WebM-Clip mit höchstens {{seconds}} Sekunden Laufzeit.",
  quoteChanged:
    "Die Schätzung liegt jetzt bei {{credits}} Credits. Prüfe den Preis erneut.",
  preview: "Preis prüfen",
  confirm: "Hochskalieren",
  running: "Wird verarbeitet …",
  quoted: "Geschätzter Preis: {{credits}} Credits",
  charged: "Abgebucht: {{credits}} Credits",
  download: "Video herunterladen",
  higherResolution:
    "Wähle eine Auflösung, die über der des Ausgangsvideos liegt.",
  dimensions: "Ausgabe: {{width}} × {{height}}",
  resultUnavailable: "Der Link zum fertigen Video ist nicht verfügbar.",
};
