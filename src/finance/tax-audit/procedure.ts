/**
 * Draft of the process documentation (Verfahrensdokumentation) a German
 * company has to keep, filled with what the books know. Every sentence says
 * what the software does; what only the company knows stays marked.
 */

import type { RtfBlock } from "./rtf";

export interface ProcedureFacts {
  company: {
    name: string;
    address: string;
    taxId: string | null;
    vatNumber: string | null;
    registrationNumber: string | null;
  };
  /** DD.MM.YYYY */
  createdOn: string;
  year: string;
  chart: string;
  accountCount: number;
  people: readonly { name: string; role: string }[];
  lastInvoiceNumber: string | null;
  invoiceCount: number;
  billCount: number;
  originalCount: number;
  cashDesks: readonly string[];
  tillSales: number;
  adviser: { consultantNumber: number; clientNumber: number } | null;
}

const title = (text: string): RtfBlock => ({ kind: "title", text });
const heading = (text: string): RtfBlock => ({ kind: "heading", text });
const line = (text: string): RtfBlock => ({ kind: "text", text });
const bullet = (text: string): RtfBlock => ({ kind: "bullet", text });
const gap = (text: string): RtfBlock => ({
  kind: "gap",
  text: `[Bitte ergänzen: ${text}]`,
});
const known = (label: string, value: string | null): RtfBlock =>
  value ? line(`${label}: ${value}`) : gap(label);

export function procedureBlocks(facts: ProcedureFacts): RtfBlock[] {
  const { company } = facts;
  return [
    title("Verfahrensdokumentation (Entwurf)"),
    line(`${company.name}, Stand ${facts.createdOn}`),
    line(
      "Dieser Entwurf ist mit den Einstellungen der Firma gefüllt. Gelb markierte Stellen kennt nur die Firma. Erst wenn sie ergänzt sind und jemand den Text geprüft hat, ist es die Verfahrensdokumentation der Firma.",
    ),

    heading("1. Firma"),
    line(`Name: ${company.name}`),
    known("Anschrift", company.address || null),
    known("Steuernummer", company.taxId),
    known("USt-IdNr.", company.vatNumber),
    known("Handelsregister", company.registrationNumber),
    line(`Geschäftsjahr: ${facts.year}`),
    gap("Womit verdient die Firma ihr Geld, in zwei Sätzen"),

    heading("2. Wer macht was"),
    line("Zugang zu den Büchern haben heute:"),
    ...facts.people.map(({ name, role }) => bullet(`${name}: ${role}`)),
    gap("Wer erfasst Belege, wer gibt sie frei, wer vertritt wen im Urlaub"),
    facts.adviser
      ? line(
          `Steuerberatung: Beraternummer ${facts.adviser.consultantNumber}, Mandantennummer ${facts.adviser.clientNumber}. Die Übergabe läuft als Datei im DATEV-Format.`,
        )
      : gap("Name der Steuerberatung und was sie übernimmt"),

    heading("3. Ausgangsrechnungen"),
    line(
      `Rechnungen entstehen im Programm. Die Nummer vergibt es beim Ausstellen fortlaufend, Gutschriften nutzen dieselbe Zählung. Bisher: ${facts.invoiceCount} Belege${facts.lastInvoiceNumber ? `, zuletzt ${facts.lastInvoiceNumber}` : ""}.`,
    ),
    line(
      "Beim Ausstellen bucht das Programm Forderung, Erlös und Umsatzsteuer. Eine falsche Rechnung wird storniert, nicht überschrieben.",
    ),

    heading("4. Eingangsrechnungen und Belege"),
    line(
      `Eingangsrechnungen werden als Datei hochgeladen oder erfasst, geprüft und freigegeben. Erst die Freigabe bucht. Im Zeitraum ${facts.year}: ${facts.billCount} Rechnungen.`,
    ),
    line(
      `Die empfangene Originaldatei legt das Programm mit Prüfsumme (SHA-256) ab. Die Datenbank lehnt Änderungen und Löschungen dieser Dateien ab. Abgelegt sind ${facts.originalCount} Originale.`,
    ),
    gap(
      "Wie kommen Belege in die Firma (Post, E-Mail), wer scannt Papier, was passiert danach mit dem Papier",
    ),

    heading("5. Buchungen"),
    line(
      `Kontenrahmen: ${facts.chart}, ${facts.accountCount} Konten. Jede Buchung trägt eine fortlaufende Nummer je Kalenderjahr, den Zeitpunkt der Erfassung und der Festschreibung und wer gebucht hat.`,
    ),
    line(
      "Gebuchte Einträge lassen sich im Programm nicht ändern oder löschen. Eine Korrektur ist eine Gegenbuchung, beide verweisen aufeinander.",
    ),
    line(
      "Ein abgeschlossener Zeitraum nimmt keine Buchungen mehr an. Wer ihn wieder öffnet, muss einen Grund angeben. Name, Zeitpunkt und Grund bleiben gespeichert.",
    ),
    gap("Bis wann ein Monat gebucht und abgeschlossen ist"),

    heading("6. Bargeld"),
    ...(facts.cashDesks.length > 0
      ? [
          line(
            `Kassenbuch für offene Ladenkassen: ${facts.cashDesks.join(", ")}. Jede Einnahme und Ausgabe steht einzeln mit Nachweis, der Bestand wird fortgeführt.`,
          ),
          gap("Wann und von wem die Kasse gezählt wird"),
        ]
      : [line("Im Programm wird kein Kassenbuch geführt.")]),
    ...(facts.tillSales > 0
      ? [
          line(
            `Aus dem Kassenmodul kommen ${facts.tillSales} Buchungen. Das Kassenmodul hat keine zertifizierte technische Sicherheitseinrichtung (TSE) und schreibt keinen DSFinV-K-Export.`,
          ),
          gap(
            "Welche zertifizierte Kasse die Firma nutzt und wo deren Daten liegen",
          ),
        ]
      : []),

    heading("7. Aufbewahrung und Zugriff"),
    line(
      "Aufzubewahren sind Bücher und Abschlüsse 10 Jahre, Buchungsbelege 8 Jahre, Geschäftsbriefe 6 Jahre, jeweils ab Ende des Kalenderjahres (§ 147 AO).",
    ),
    line(
      "Für eine Prüfung erstellt das Programm die Daten eines Geschäftsjahres als Textdateien mit Beschreibung (index.xml) für die Prüfsoftware der Finanzverwaltung. Alternativ bekommt der Prüfer einen Zugang, der nur lesen kann.",
    ),
    gap(
      "Wo Programm und Datenbank laufen, wie oft gesichert wird, wer eine Rücksicherung geprüft hat",
    ),

    heading("8. Änderungen dieses Dokuments"),
    line(`${facts.createdOn}: Entwurf erstellt.`),
    gap("Jede spätere Änderung mit Datum, Name und Inhalt"),
  ];
}
