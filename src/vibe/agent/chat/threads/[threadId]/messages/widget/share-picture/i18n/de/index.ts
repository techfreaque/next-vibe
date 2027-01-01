import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Als Bild teilen",
  hint: "Auf eine Nachricht tippen, um sie wegzulassen oder wieder aufzunehmen. Das Bild entsteht auf dem Gerät, ohne Upload.",
  preview: "Vorschau des Bildes",
  above: "Mehr davor",
  below: "Mehr danach",
  loading: "Lädt…",
  you: "Du",
  onlyAttachment: "Anhang",
  quick: {
    answer: "Diese Antwort",
    screen: "Was ich sehe",
    all: "Alle geladenen ({{count}})",
  },
  none: "Mindestens eine Nachricht auswählen.",
  making: "Das Bild entsteht…",
  one: "Fertig. Alles Ausgewählte ist im Bild.",
  several:
    "Zu lang für ein Bild, deshalb sind es {{count}}. Getrennt wird zwischen Nachrichten, nie mittendrin. Kopieren geht nur mit einem Bild.",
  small:
    "Eine Nachricht ist länger, als ein Bild sein kann. Sie ist vollständig, aber die Schrift ist kleiner.",
  long: "Fertig. Messenger verkleinern so lange Bilder. Als Datei gesendet bleibt es scharf.",
  dark: "Dunkles Bild",
  attachments: "Angehängtes Bild zeigen",
  referral: "Eigenen Empfehlungslink zeigen",
  thread: "Link zu diesem Chat zeigen",
  share: "Teilen",
  save: "Speichern",
  copy: "Kopieren",
  copied: "Kopiert",
  retry: "Noch einmal",
  failed: {
    make: "Das Bild konnte nicht erstellt werden.",
    copy: "Der Browser lässt das Kopieren nicht zu. Bitte das Bild speichern.",
    share: "Das Teilen-Menü ließ sich nicht öffnen. Bitte das Bild speichern.",
  },
};
