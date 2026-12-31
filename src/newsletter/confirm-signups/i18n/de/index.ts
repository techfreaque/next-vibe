import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Newsletter aus der Registrierung bestätigen",
  description:
    "Bestätigt den Newsletter für alle, die ihn bei der Registrierung angekreuzt und ihre Adresse bestätigt, die Newsletter-Mail aber nie angeklickt haben. Verschickt nichts.",
  failed:
    "Der Lauf ist mit einem Fehler abgebrochen. Starte ihn erneut: Erledigtes bleibt erledigt.",
  otherRun: "Ein anderer Lauf arbeitet noch. Warte, bis er fertig ist.",
  complete: "Fertig.",
  dryRun: "Nur Vorschau",
  dryRunHelp: "Zählt die Personen und ändert nichts.",
  undoRun: "Lauf zurücknehmen",
  undoRunHelp:
    "Trage den Namen eines Laufs ein, um seine Personen wieder auf unbestätigt zu setzen.",
  limit: "Höchstens",
  limitHelp: "So viele Personen bestätigt dieser Lauf.",
  run: "Lauf",
  found: "Gefundene Personen",
  changed: "Geänderte Personen",
  heldWave: "Ausgelassen: automatische Registrierungen",
  heldBanned: "Ausgelassen: gesperrte Konten",
  heldSuppressed: "Ausgelassen: abgemeldet, beschwert oder blockiert",
  heldUndeliverable: "Ausgelassen: Adresse nicht zustellbar",
  heldOtherAddress: "Ausgelassen: andere Adresse als im Konto",
};
