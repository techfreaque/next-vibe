import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Module",
  change: "Modul ändern",
  description:
    "Wählen Sie, welche Module in dieser Installation verfügbar sind.",
  loading: "Module werden geladen …",
  enabled: "An",
  disabled: "Aus",
  locked: "In dieser Installation stehen alle Module zur Verfügung.",
  requiredBy: "Wird von {{names}} genutzt",
  requires: "Benötigt {{names}}",
  background:
    "Zahlungen, automatische Buchungen und wichtige Aufgaben laufen weiter, auch wenn Module ausgeschaltet sind.",
  changeOn: "Damit werden auch {{names}} eingeschaltet.",
  changeOff: "Damit werden auch {{names}} ausgeschaltet.",
  apply: "Änderung übernehmen",
  cancel: "Abbrechen",
  reviewFirst:
    "Prüfen Sie die betroffenen Module und bestätigen Sie die Änderung.",
  changed:
    "Die Moduleinstellungen wurden geändert. Prüfen Sie sie und versuchen Sie es erneut.",
  unavailable: "Die Moduleinstellungen sind derzeit nicht verfügbar.",
  denied:
    "Das Modul {{module}} ist ausgeschaltet. Ein Administrator kann es unter Einstellungen > Module einschalten.",
  signInRequired: "Melden Sie sich an, um das zu nutzen.",
  preview: "Änderung prüfen",
  back: "Zurück",
  continue: "Weiter",
  skip: "Vorerst überspringen",
  retry: "Erneut versuchen",
  modules: {
    website: {
      name: "Webseite",
      description:
        "Öffentliche Seiten, Registrierung und Nutzung ohne Konto. Ausgeschaltet führt jede Adresse zur Anmeldung, und Sie legen die Benutzer an.",
    },
    creditSales: {
      name: "Verkauf von Credits",
      description:
        "Alle sehen Preise und Pakete und kaufen Credits. Ausgeschaltet arbeiten alle mit den Limits, die Sie festlegen, und bitten Sie um mehr.",
    },
    invoicing: {
      name: "Kunden und Rechnungen",
      description: "Serienrechnungen und Zahlungserinnerungen laufen weiter.",
    },
    purchasing: {
      name: "Einkauf und Ausgaben",
      description: "Einkäufe, Lieferantenrechnungen und Ausgaben erfassen.",
    },
    accounting: {
      name: "Buchhaltung und Steuern",
      description: "Buch führen und Steuererklärungen vorbereiten.",
    },
    bank: {
      name: "Bank",
      description: "Bankumsätze importieren und abgleichen.",
    },
    stock: {
      name: "Lager und Produkte",
      description: "Produkte und Lagerbestände verwalten.",
    },
    pointOfSale: {
      name: "Kasse",
      description: "An der Kasse Zahlungen annehmen und Verkäufe erfassen.",
    },
    projects: {
      name: "Projekte",
      description: "Projekte planen und Arbeitszeit erfassen.",
    },
    people: {
      name: "Personal",
      description: "Personal, Abwesenheiten und Dienstpläne verwalten.",
    },
    assets: {
      name: "Anlagevermögen",
      description: "Anlagen und Abschreibungen erfassen.",
    },
    sales: {
      name: "Vertrieb und Verträge",
      description: "Verkaufschancen und Verträge verfolgen.",
    },
    marketing: {
      name: "Interessenten und Empfehlungen",
      description: "Bei Interessenten nachfassen und Empfehlungen belohnen.",
    },
    newsletter: {
      name: "Newsletter",
      description: "Newsletter und Mailserien, mit An- und Abmeldung.",
    },
    support: {
      name: "Support und E-Mail",
      description: "Supportanfragen und gemeinsame Postfächer bearbeiten.",
    },
    documents: {
      name: "Dokumente",
      description: "Geschäftsdokumente ablegen und wiederfinden.",
    },
    ai: {
      name: "KI-Chat",
      description: "Mit KI chatten und Medien erstellen.",
    },
    reports: {
      name: "Berichte",
      description: "Budgets und Geschäftszahlen prüfen.",
    },
    browser: {
      name: "Browser steuern",
      description:
        "Die KI öffnet Seiten in einem echten Browser, klickt und füllt Formulare aus.",
      danger:
        "Sie handelt mit jeder Anmeldung, die in diesem Browser gespeichert ist. Nur Administratoren können das nutzen.",
    },
    desktop: {
      name: "Computer steuern",
      description:
        "Die KI sieht den Bildschirm dieses Computers und bedient Maus und Tastatur.",
      danger:
        "Sie kann auf diesem Computer alles öffnen, lesen und ändern. Der Computer braucht einen Bildschirm. Nur Administratoren können das nutzen.",
    },
    vibewerkCloud: {
      name: "Vibewerk Cloud",
      description:
        "Bestellungen und Installationen der Vibewerk Cloud. Nur auf der Vibewerk-Seite.",
    },
  },
};
