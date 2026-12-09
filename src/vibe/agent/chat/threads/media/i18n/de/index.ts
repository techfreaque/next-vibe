import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Dateien aus dem Chat",
  description:
    "Finde Bilder, Videos, Audio und Soundeffekte aus diesem Chat. Die neuesten Dateien stehen oben. Nutze nextCursor als cursor, um ältere Dateien abzurufen.",
  threadId: "Chat-ID",
  threadIdDescription:
    "Leer lassen für diesen Chat. Für einen anderen Chat, auf den du Zugriff hast, dessen ID angeben.",
  type: "Dateityp",
  cursor: "Seitencursor",
  limit: "Dateien pro Seite",
  rootFolderId: "Hauptordner",
  url: "Datei-URL",
  model: "Modell",
  promptSummary: "Kurzfassung der Eingabe",
  messageId: "Nachrichten-ID",
  createdAt: "Erstellt",
  credits: "Credits",
  empty: "Für diese Auswahl gibt es keine generierten Dateien.",
  older: "Ältere Dateien",
  open: "Datei öffnen",
  success: "Dateien geladen",
  validation: "Prüfe die Chat-ID und die Seiteneinstellungen.",
  unauthorized: "Melde dich an, um diesen Chat zu öffnen.",
  forbidden: "Du hast keinen Zugriff auf diesen Chat.",
  notFound: "Chat nicht gefunden.",
  server: "Die generierten Dateien konnten nicht geladen werden.",
  network: "Prüfe deine Verbindung und versuche es erneut.",
  image: "Bilder",
  video: "Videos",
  audio: "Audio",
  sound: "Soundeffekte",
};
