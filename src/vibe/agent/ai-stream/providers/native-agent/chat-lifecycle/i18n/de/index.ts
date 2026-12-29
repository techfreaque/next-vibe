import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  steerUnknown:
    "Die Nachricht ist möglicherweise beim lokalen Agenten angekommen. Prüfe den Chat, bevor du sie erneut sendest.",
  steerUnavailable:
    "Der lokale Agent kann die Nachricht gerade nicht annehmen. Warte, bis die Antwort fertig ist.",
  steerConflict:
    "Diese Nachrichten-ID gehört bereits zu einer anderen Nachricht.",
  cancelUnknown:
    "Der lokale Agent hat den Stoppbefehl möglicherweise erhalten. Prüfe den Chat, bevor du es erneut versuchst.",
  cancelUnavailable:
    "Der lokale Agent war für den Stoppbefehl nicht erreichbar.",
  lost: "Die Verbindung zum lokalen Agenten ist abgebrochen. Der bisherige Teil der Antwort wurde gespeichert.",
};
