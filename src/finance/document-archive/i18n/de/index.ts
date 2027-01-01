import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  attachBillFile: "Rechnungsdatei oder Foto anhängen",
  list: {
    search: "Lieferant, Rechnungsnummer oder Datei",
    title: "Belegarchiv",
    description:
      "Hier findest du die Originaldateien deiner Lieferantenrechnungen.",
    empty: "Für dieses Jahr sind noch keine Belege abgelegt.",
  },
  register: {
    title: "Originalbeleg archivieren",
    description:
      "Wähle den Originalbeleg als PDF, XML, JPG oder PNG. Die Datei darf höchstens 2 MiB groß sein.",
  },
  original: {
    title: "Prüfen und herunterladen",
    description: "Prüfe die gespeicherte Datei vor dem Herunterladen.",
    provenance: "Angaben zur Archivierung",
  },
  export: {
    title: "Jahr herunterladen",
    description:
      "Lade die ZIP-Teile mit Originalbelegen, Verzeichnis und SHA-256-Prüfsummen herunter.",
    more: "Speichere diesen ZIP-Teil und öffne dann den nächsten.",
    complete: "Dies ist der letzte ZIP-Teil.",
  },
  hold: {
    title: "Aufbewahrung und Löschsperre",
    description: "Halte den Grund und, falls vorhanden, das Aktenzeichen fest.",
    clear: "Keine aktive Löschsperre",
  },
  retention: {
    unconfirmed: "Bis wann du den Beleg aufbewahren musst, ist noch offen.",
    jurisdiction:
      "Kläre, welches Recht und welche Aufbewahrungspflichten gelten. Bewahre den Originalbeleg bis dahin auf.",
    date: "Prüfe, welche Vorschriften am Belegdatum galten. Bewahre den Beleg bis dahin auf.",
    category:
      "Lass Belegart und Buchungszeitraum von der Buchhaltung prüfen. Bewahre den Beleg bis dahin auf.",
    extensions:
      "Lass prüfen, ob Umsatzsteuer, Prüfverfahren oder andere Pflichten die Frist verlängern.",
    vatAct: "Slowakisches Umsatzsteuergesetz, § 76",
  },
  actions: {
    back: "Zurück",
    search: "Suchen",
    first: "Erste Seite",
    next: "Weiter",
    saved: "Im Archiv gespeichert",
    reused: "Diese Datei ist bereits zu dieser Rechnung archiviert.",
    download: "Datei herunterladen",
    downloadStarted:
      "Der Download wurde gestartet. Schau in deinen Downloads nach.",
    openBill: "Lieferantenrechnung öffnen",
    place: "Löschsperre setzen",
    release: "Löschsperre aufheben",
    browserFiles:
      "Öffne den Web-Arbeitsbereich, um Originalbelege hoch- oder herunterzuladen.",
  },
  fields: {
    company: "Unternehmen",
    bill: "Lieferantenrechnung",
    id: "Originalbeleg-ID",
    sequence: "Archivnummer",
    date: "Rechnungsdatum",
    year: "Jahr",
    supplier: "Lieferant",
    amount: "Betrag",
    currency: "Währung",
    filename: "Dateiname",
    file: "Originaldatei",
    format: "Erkanntes Dateiformat",
    bytes: "Größe in Byte",
    digest: "SHA-256-Prüfsumme",
    country: "Sitzstaat des Unternehmens",
    profile: "Aufbewahrungsregel",
    act: "Rechtsgrundlage",
    minimumThrough: "Mindestens aufzubewahren bis",
    review: "Prüfung der Aufbewahrungspflicht",
    held: "Löschsperre aktiv",
    recordedAt: "Datenbankzeit (UTC)",
    actor: "Erfasst von",
    formerMember: "Jemand, der nicht mehr dabei ist",
    platform: "Erfassungsplattform",
    search: "Lieferant, Rechnungsnummer, Datum, Betrag oder Dateiname",
    accountingDocument:
      "Dieser Originalbeleg ist der Buchungsbeleg zur gebuchten Rechnung.",
    reused: "Bereits archivierter Beleg",
    count: "Originalbelege in diesem ZIP-Teil",
    reason: "Grund oder Aktenzeichen",
  },
  errors: {
    forbidden: "Deine Rolle im Unternehmen erlaubt diese Archivaktion nicht.",
    missing: "Kein passender Eintrag oder Originalbeleg verfügbar.",
    invalid:
      "Prüfe die Archivangaben und wähle eine unterstützte Datei mit höchstens 2 MiB.",
    conflict:
      "Die Löschsperre wurde geändert. Öffne den Beleg erneut und prüfe den aktuellen Status.",
    integrity:
      "Die gespeicherten Daten haben die Integritätsprüfung nicht bestanden. Wende dich an die Archivverwaltung.",
    server: "Die Archivaktion konnte nicht abgeschlossen werden.",
    unsaved: "Deine Änderungen sind noch nicht gespeichert.",
  },
};
