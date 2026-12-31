import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Buchhaltung und Warenwirtschaft mit {{appName}}",
    category: "Unternehmenssoftware",
    description:
      "Rechnungen, Belege, Bankabgleich, Buchhaltung, Steuer, CRM, Kasse, Lager, Projekte und Personal: eine Unternehmenssoftware von next-vibe auf deinem Server.",
  },
  hero: {
    label: "Buchhaltung und Warenwirtschaft",
    title: "Feierabend ohne Belegstapel",
    subtitle:
      "Der Laden ist zu. Trotzdem fehlen noch Rechnungen, Kontobewegungen müssen den Belegen zugeordnet werden und für die Umsatzsteuer brauchst du die richtigen Zahlen.",
    demo: "Beispielbetrieb ansehen",
    start: "Zur Einrichtung",
  },
  launcher: {
    hint: "App antippen und direkt hinspringen",
  },
  workflow: {
    title: "Vom Verkauf bis zur Buchung",
    intro:
      "Jede App aus dem Starter oben, sortiert nach der Aufgabe, die sie erledigt. Die Beispiele zeigen die echten Ansichten mit Daten einer fiktiven Möbelwerkstatt.",
    sample: "Beispieldaten · Nur zur Ansicht",
  },
  features: {
    contracts: {
      title: "Kündigungsfristen im Blick behalten",
      subline:
        "Kunden- und Lieferantenverträge mit Laufzeit, Kündigungsfrist und monatlichen Kosten.",
      body: "Öffne den Vertrag aus der Liste, wenn du ihn verlängern oder kündigen willst.",
      cta: "Verträge ansehen",
    },
    payroll: {
      title: "Offene Lohnzahlungen im Blick",
      subline:
        "Importierte Lohnabrechnungen zeigen den Nettolohn und den offenen Betrag.",
      body: "Prüfe die Abrechnung und erfasse die Zahlungen, sobald sie rausgehen.",
      cta: "Lohnabrechnungen ansehen",
    },
    invoices: {
      title: "Offene Kundenrechnungen im Blick",
      subline:
        "Schreib Rechnungen und sieh auf einen Blick, bei wem noch eine Zahlung aussteht.",
      body: "Mach aus einem Angebot eine Rechnung und erfasse eingehende Zahlungen. In der Rechnungsübersicht siehst du die Restbeträge und Fälligkeiten pro Kunde.",
      cta: "Offene Rechnungen ansehen",
    },
    bills: {
      title: "Fällige Zahlungen im Blick",
      subline:
        "Prüfe Lieferantenrechnungen, Fälligkeitstermine und offene Beträge in derselben Übersicht.",
      body: "Erfasse Lieferantenrechnungen und gib sie zur Buchung frei. Vor der nächsten Überweisung siehst du, wie viel noch offen ist.",
      cta: "Offene Beträge prüfen",
    },
    bank: {
      title: "Kontobewegungen richtig zuordnen",
      subline:
        "Ordne Zahlungen den passenden Ausgangs- und Eingangsrechnungen zu.",
      body: "Importiere einen Kontoauszug oder übernimm Umsätze von einer unterstützten Bank. Prüfe die vorgeschlagenen Zuordnungen anhand deiner Belege und bestätige sie.",
      cta: "Beispielumsätze prüfen",
    },
    reports: {
      title: "Was vom Umsatz bleibt",
      subline:
        "Sieh dir für den gewünschten Zeitraum Erträge, Aufwendungen und Ergebnis an.",
      body: "Die Berichte greifen auf deine gebuchten Geschäftsvorfälle zu. Für den Monatsabschluss kannst du etwa die Bilanz oder den Umsatzsteuerbericht aufrufen.",
      cta: "Gewinn- und Verlustrechnung ansehen",
    },
    crm: {
      title: "Angebote rechtzeitig nachfassen",
      subline:
        "Sieh, welche Aufträge in Aussicht stehen und wann du dich wieder melden solltest.",
      body: "Halte fest, was deine Kunden anfragen und wie weit die Gespräche sind. Sobald die Eckdaten stehen, erstellst du das Angebot direkt aus der Verkaufschance.",
      cta: "Laufende Verkaufschancen prüfen",
    },
    pos: {
      title: "Ladenverkäufe jederzeit wiederfinden",
      subline:
        "Erfasse Artikel und Zahlungen und schlage abgeschlossene Verkäufe nach.",
      body: "Öffne eine Kassensitzung und lege die Artikel in den Warenkorb. Nach dem Bezahlen findest du den Verkauf über die Belegnummer wieder.",
      cta: "Abgeschlossene Verkäufe ansehen",
    },
    projects: {
      title: "Wohin die Stunden fließen",
      subline:
        "Jede Aufgabe zeigt, wer daran arbeitet, bis wann sie fertig sein muss und wie viele Stunden schon gebucht sind.",
      body: "Plane die Arbeit auf einem Aufgabenboard und erfasse die Zeit nebenbei. Ist der Auftrag erledigt, rechnest du die Stunden direkt aus dem Projekt ab.",
      cta: "Aufgabenliste ansehen",
    },
    employees: {
      title: "Das ganze Team auf einer Liste",
      subline:
        "Stellenbezeichnung, Abteilung und Vertragsart für alle, die bei dir arbeiten.",
      body: "Lege Mitarbeiter an, ordne sie Abteilungen zu und gib Urlaubsanträge frei. Ein Login bekommt nur, wer wirklich einen braucht.",
      cta: "Teamliste ansehen",
    },
    salesOrders: {
      title: "Verkauft, aber noch nicht berechnet?",
      subline:
        "Jeder Auftrag zeigt den Liefertermin und ob er schon abgerechnet ist.",
      body: "Mach aus einem angenommenen Angebot einen Auftrag, liefere aus und berechne, was rausgegangen ist. So bleibt keine Lieferung ohne Rechnung.",
      cta: "Offene Aufträge ansehen",
    },
    contacts: {
      title: "Jeder Kunde und Lieferant genau einmal",
      subline:
        "Eine Liste mit Adresse, Steuernummer, Zahlungsziel und Bankverbindung.",
      body: "Kunden und Lieferanten stehen in derselben Liste, also nutzen Rechnungen und Eingangsrechnungen immer dieselben Daten. Ein Filter zeigt nur die eine Seite.",
      cta: "Kontaktliste ansehen",
    },
    purchasing: {
      title: "Bestellen und die Lieferung im Blick",
      subline: "Jede Bestellung zeigt Lieferant, Summe und Liefertermin.",
      body: "Schick die Bestellung raus, buche den Wareneingang und ordne die Lieferantenrechnung zu. Du siehst sofort, was noch unterwegs ist.",
      cta: "Bestellungen ansehen",
    },
    expenses: {
      title: "Belege rein, Geld zurück",
      subline:
        "Mitarbeiter reichen Belege ein, du gibst frei, Buchung und Erstattung folgen.",
      body: "Ein Mitarbeiter fasst seine Belege zu einer Abrechnung zusammen. Du gibst sie frei oder lehnst ab, buchst sie und markierst sie als erstattet.",
      cta: "Spesenabrechnungen ansehen",
    },
    tax: {
      title: "Die Umsatzsteuer, schon zusammengerechnet",
      subline:
        "Umsatzsteuer, Vorsteuer und Zahllast aus deinen gebuchten Vorgängen.",
      body: "Zeitraum wählen, fertig. Länder mit eigenem Steuerprofil bekommen das amtliche Formular, alle anderen eine klare Übersicht nach Steuersätzen.",
      cta: "Umsatzsteuer prüfen",
    },
    products: {
      title: "Eine Preisliste für alles",
      subline:
        "Produkte, Leistungen und Preise, gleich für Rechnungen und Kasse.",
      body: "Den Preis einmal festlegen, und er steht auf Angebot, Rechnung und an der Kasse. Leistungen wie die Montage rechnest du nach Stunden ab.",
      cta: "Artikel ansehen",
    },
    inventory: {
      title: "Erst den Bestand kennen, dann zusagen",
      subline:
        "Vorrätig, reserviert, bestellt und verfügbar für jeden Artikel, mit Warnung bei knappem Bestand.",
      body: "Der Bestand bewegt sich bei Wareneingang, Verkauf und Umlagerung. Artikel unter dem Meldebestand fallen sofort auf.",
      cta: "Lagerbestand ansehen",
    },
    documents: {
      title: "Jeder Beleg beim richtigen Vorgang",
      subline:
        "Unterschriebene Aufträge, Lieferscheine und Eingangsrechnungen, abgelegt beim passenden Datensatz.",
      body: "Hänge eine Datei an Auftrag, Rechnung oder Kontakt und finde sie in einer Liste wieder. Fragt die Steuerberatung nach, filterst du nach Belegart.",
      cta: "Dateiliste ansehen",
    },
    notifications: {
      title: "Erinnert, bevor Fristen ablaufen",
      subline:
        "Ein Hinweis, bevor ein Kundenvertrag endet oder die Kündigungsfrist beginnt.",
      body: "Benachrichtigungen sammeln, was deine Aufmerksamkeit braucht, Ungelesenes zuerst. So entscheidest du rechtzeitig statt zu spät.",
      cta: "Benachrichtigungen ansehen",
    },
    newsletter: {
      title: "Wer bekommt deinen Rundbrief?",
      subline:
        "Sieh nach, wer den Rundbrief deines Unternehmens abonniert hat.",
      body: "Prüfe vor dem Schreiben, wie viele Menschen du erreichst und in welchen Sprachen sie lesen.",
      cta: "Empfängerliste ansehen",
    },
    support: {
      title: "Hilfe, wenn es hakt",
      subline:
        "Stell unserem Team eine Frage und verfolge das Ticket bis zur Lösung.",
      body: "Jede Frage wird zum Ticket mit komplettem Verlauf. Du siehst sofort, wenn eine Antwort auf dich wartet.",
      cta: "Ticketliste ansehen",
    },
    settings: {
      title: "Firmendaten an einer Stelle",
      subline:
        "Name, USt-IdNr., Land, Währung und Kontaktdaten für alle Belege.",
      body: "Das Firmenprofil einmal pflegen, und jede Rechnung und Auswertung nutzt es. Teammitglieder und eigene Felder verwaltest du in derselben App.",
      cta: "Firmenprofil ansehen",
    },
    chat: {
      title: "Fragen statt klicken",
      subline:
        "Frag ganz normal, und die KI ruft das passende Werkzeug für dich auf.",
      body: "Hier fragt jemand nach den offenen Rechnungen und bekommt die echte Rechnungsliste zurück. Du wählst gängige, offene oder unzensierte Modelle und so viel Filter, wie du willst.",
      cta: "Chat ansehen",
    },
  },
  groups: {
    sell: {
      label: "Verkauf",
      title: "Auftrag gewinnen, Geld bekommen",
      intro:
        "Verfolge jeden Deal, halte alle Kunden in einer Kontaktliste und mach aus gelieferten Aufträgen Rechnungen.",
    },
    buy: {
      label: "Einkauf",
      title: "Bestellen, annehmen, bezahlen",
      intro:
        "Schick Bestellungen an Lieferanten, erfasse ihre Rechnungen und erstatte die Belege deiner Mitarbeiter.",
    },
    books: {
      label: "Geld und Buchhaltung",
      title: "Zahlen fertig fürs Finanzamt",
      intro:
        "Ordne Kontobewegungen den Rechnungen zu, lies Gewinn und Verlust ab und prüfe die Umsatzsteuer aus denselben Buchungen.",
    },
    shop: {
      label: "Laden und Lager",
      title: "Kassenumsatz und Bestand, die stimmen",
      intro:
        "Kassiere am Tresen, pflege eine Artikelliste für Laden und Rechnungen und sieh, was noch im Lager liegt.",
    },
    team: {
      label: "Team und Projekte",
      title: "Arbeit planen, Team auf dem Laufenden halten",
      intro:
        "Aufgaben und Stunden je Projekt, Personalakten mit Urlaub, alle angehängten Dokumente und Kundenanfragen, die auf Antwort warten.",
    },
    workspace: {
      label: "Immer dabei",
      title: "Chat und Einstellungen inklusive",
      intro:
        "Frag ein KI-Modell, wenn du nicht weiterkommst, und verwalte Profil, Anmeldung und Abrechnung an einer Stelle.",
    },
  },
  coverage: {
    title: "Was wo verfügbar ist",
    tax: {
      title: "Länderspezifische Steuerprofile",
      body: "Für {{countries}} gibt es eigene Profile mit lokalen Umsatzsteuerregeln und Berichtsformaten. Für andere Länder steht ein allgemeines Profil zur Verfügung.",
    },
    einvoice: {
      title: "Elektronische Rechnungen",
      body: "Exportiere XML-Dateien im Peppol- oder XRechnung-Format. Den Peppol-Versand kannst du lokal testen. Für die tatsächliche Zustellung über das Peppol-Netz brauchst du einen aktiven Anbieter.",
    },
    banks: {
      title: "Bankanbindungen",
      body: "Enable Banking listet die verfügbaren Banken nach Land und Kontoart auf. Sieh beim Einrichten nach, ob dein Geschäfts- oder Privatkonto unterstützt wird. Andernfalls kannst du einen Kontoauszug importieren.",
    },
  },
  start: {
    title: "So richtest du deinen Betrieb ein",
    intro:
      "Du betreibst die Unternehmenssoftware auf deinem eigenen Server. Wenn du zusätzlich Chat und KI-Werkzeuge von unbottled.ai nutzen möchtest, findest du dafür eigene Guthabentarife.",
    selfHostTitle: "Software auf deinem Server",
    selfHostBody:
      "Für die selbst betriebene Software fällt keine Lizenzgebühr an. Server und angebundene externe Dienste können eigene Kosten verursachen.",
    selfHostCta: "Einrichtungsanleitung ansehen",
    plansTitle: "Optionale KI-Tarife",
    plansBody:
      "Der KI-Tarif {{plan}} kostet {{price}} im Monat. Die Tarifübersicht zeigt das enthaltene Guthaben und die Zahlungsoptionen.",
    plansCta: "KI-Tarife vergleichen",
  },
  help: {
    title: "Fragen zur Einrichtung?",
    body: "Sag uns, in welchem Land du tätig bist und welche Rechnungen, Kontoauszüge oder Auswertungen du brauchst.",
  },
  sample: {
    account: "Geschäftskonto",
    sales: "Möbelverkäufe",
    materials: "Material und Zubehör",
    stage: "Angebot versandt",
    opportunity: "Esszimmermöbel",
    terminal: "Ladenkasse",
    project: "Showroom Casa Riva",
    taskTable: "Esstisch aus Eiche bauen",
    taskDelivery: "Liefern und aufbauen",
    carpenter: "Tischler",
    shopAssistant: "Verkäuferin",
    workshop: "Werkstatt",
    shop: "Laden",
    expenseTrip: "Holzmesse, Bahn und Hotel",
    expenseSupplies: "Leim und Schleifpapier",
    productTable: "Esstisch aus Eiche",
    productBench: "Sitzbank aus Eiche",
    unitPiece: "Stück",
    unitHour: "Stunde",
    stockBoards: "Eichenbretter, 27 mm",
    warehouse: "Werkstattlager",
    documentSigned: "Vom Kunden unterschrieben",
    documentDelivery: "Lieferschein beigefügt",
    notifyEndingTitle: "Servicevertrag mit Casa Riva endet bald",
    notifyEndingBody:
      "Er endet am 31. Januar. Verlängern oder auslaufen lassen.",
    notifyNoticeTitle: "Kündigungsfrist für Atelier Nora beginnt",
    notifyNoticeBody:
      "Bis 15. Januar kündigen, wenn er sich nicht verlängern soll.",
    ticketTitle: "Wie lege ich ein zweites Lager an?",
    ticketReply:
      "Öffne Lager, dann Einstellungen, dann Lagerorte, und leg dort das neue an.",
    chatQuestion: "Welche Kundenrechnungen sind noch offen?",
  },
};
