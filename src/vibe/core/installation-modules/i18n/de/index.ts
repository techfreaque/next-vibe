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
  requiredBy: "Wird von {{names}} verwendet.",
  requires: "Benötigt {{names}}.",
  background:
    "Zahlungsabwicklung, automatische Buchungen und erforderliche Aufgaben laufen im Hintergrund weiter.",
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
  preview: "Änderung prüfen",
  modules: {
    invoicing: {
      name: "Kunden und Rechnungen",
      description:
        "Verwalten Sie Kundendaten, versenden Sie Rechnungen und behalten Sie offene Beträge im Blick.",
    },
    purchasing: {
      name: "Einkauf und Ausgaben",
      description:
        "Erstellen Sie Bestellungen, erfassen Sie Lieferantenrechnungen und verwalten Sie Ausgaben.",
    },
    accounting: {
      name: "Buchhaltung und Steuern",
      description:
        "Führen Sie Ihre Bücher, prüfen Sie Abschlüsse und bereiten Sie Steuererklärungen vor.",
    },
    bank: {
      name: "Bank",
      description:
        "Importieren Sie Kontobewegungen, gleichen Sie Bankkonten ab und führen Sie Ihr Kassenbuch.",
    },
    stock: {
      name: "Lager und Produkte",
      description:
        "Pflegen Sie Produkte, kontrollieren Sie Bestände und erfassen Sie Lagerbewegungen.",
    },
    pointOfSale: {
      name: "Kasse",
      description:
        "Nehmen Sie Zahlungen an und erfassen Sie Verkäufe an der Kasse.",
    },
    projects: {
      name: "Projekte",
      description:
        "Planen Sie Projekte, verteilen Sie Aufgaben und erfassen Sie Arbeitszeiten.",
    },
    people: {
      name: "Personal",
      description:
        "Verwalten Sie Personalakten, Abwesenheiten und Arbeitszeitpläne.",
    },
    assets: {
      name: "Anlagevermögen",
      description:
        "Führen Sie ein Anlagenverzeichnis und verfolgen Sie Abschreibungen.",
    },
    sales: {
      name: "Vertrieb und Verträge",
      description:
        "Verwalten Sie Verkaufschancen, Kundenverträge und Provisionen.",
    },
    marketing: {
      name: "Newsletter und Interessenten",
      description:
        "Pflegen Sie Verteiler, verschicken Sie Newsletter und bleiben Sie mit Interessenten in Kontakt.",
    },
    support: {
      name: "Support und E-Mail",
      description:
        "Beantworten Sie Supportanfragen und verwalten Sie gemeinsame Postfächer.",
    },
    documents: {
      name: "Dokumente",
      description:
        "Legen Sie Geschäftsdokumente ab und finden Sie sie schnell wieder.",
    },
    ai: {
      name: "KI-Chat",
      description:
        "Chatten Sie mit KI, richten Sie Assistenten ein und erstellen Sie Medien.",
    },
    reports: {
      name: "Berichte",
      description:
        "Behalten Sie Geschäftsentwicklung, Budgets und Finanzkennzahlen im Blick.",
    },
  },
};
