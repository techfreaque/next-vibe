import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Besucherdaten aktualisieren",
  description:
    "Hält die Zahlen hinter dem Akquise-Bericht aktuell, damit er sofort öffnet",
  tag: "Besucher",
  rebuild: "Alles neu aufbauen",
  rebuildHint:
    "Geht alle Besucher noch einmal durch, nicht nur neue und geänderte",
  written: "Aktualisierte Besucher",
  removed: "Entfernte Besucher",
  done: "Besucherdaten sind aktuell",
  errors: {
    title: "Aktualisierung abgebrochen",
    admin: "Melde dich als Admin an, um das auszuführen",
    input: "Prüfe die Angabe zum vollständigen Neuaufbau",
    server:
      "Die Besucher ließen sich nicht lesen. Der Bericht zeigt weiter richtige Zahlen, nur langsamer.",
  },
};
