import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    accountType: {
      ASSET: "Vermögenswert",
      LIABILITY: "Verbindlichkeit",
      EQUITY: "Eigenkapital",
      REVENUE: "Umsatz",
      EXPENSE: "Aufwand",
    },
    accountSubtype: {
      CURRENT_ASSET: "Umlaufvermögen",
      FIXED_ASSET: "Anlagevermögen",
      BANK: "Bank",
      CASH: "Kasse",
      ACCOUNTS_RECEIVABLE: "Forderungen",
      INVENTORY: "Vorräte",
      PREPAID: "Vorauszahlungen",
      ACCOUNTS_PAYABLE: "Verbindlichkeiten aus L&L",
      VAT_PAYABLE: "Umsatzsteuer",
      VAT_RECEIVABLE: "Vorsteuer",
      ACCRUED_LIABILITY: "Rückstellungen",
      SHORT_TERM_DEBT: "Kurzfristige Schulden",
      LONG_TERM_DEBT: "Langfristige Schulden",
      SHARE_CAPITAL: "Stammkapital",
      RETAINED_EARNINGS: "Gewinnrücklagen",
      REVENUE_SALES: "Umsatzerlöse",
      REVENUE_SERVICE: "Dienstleistungserlöse",
      COGS: "Herstellungskosten",
      PAYROLL: "Lohnkosten",
      RENT: "Miete",
      UTILITIES: "Betriebskosten",
      OPEX: "Betriebsaufwendungen",
      FINANCIAL_INCOME: "Finanzerträge",
      FINANCIAL_EXPENSE: "Finanzaufwendungen",
      TAX_EXPENSE: "Steueraufwand",
      GOODS_RECEIVED_NOT_INVOICED: "Noch nicht abgerechnete Wareneingänge",
      CUSTOMER_ADVANCE: "Erhaltene Anzahlungen",
      SUPPLIER_ADVANCE: "Geleistete Anzahlungen",
      EMPLOYEE_PAYABLE: "Verbindlichkeiten gegenüber Mitarbeitern (Auslagen)",
      OTHER: "Sonstiges",
    },
  },
  post: {
    title: "Konto erstellen",
    titleShort: "Neues Konto",
    description:
      "Benutzerdefiniertes Konto zum Kontenplan des Unternehmens hinzufügen",
    companyId: {
      label: "Unternehmen",
      description: "Der Kontenplan dieses Unternehmens bekommt das Konto",
      placeholder: "Unternehmen wählen",
    },
    code: {
      label: "Kontonummer",
      description: "Eindeutige numerische Kontonummer",
      placeholder: "z.B. 1150",
    },
    name: {
      label: "Kontobezeichnung",
      description: "Beschreibender Name des Kontos",
      placeholder: "z.B. Handkasse",
    },
    type: {
      label: "Kontotyp",
      description: "Übergeordnete Klassifizierung des Kontos",
      placeholder: "Typ auswählen",
    },
    subtype: {
      label: "Kontountertyp",
      description: "Detaillierte Klassifizierung innerhalb des Typs",
      placeholder: "Untertyp auswählen",
    },
    parentId: {
      label: "Übergeordnetes Konto",
      description: "Optionales übergeordnetes Konto für die Hierarchie",
      placeholder: "Keins (oberste Ebene)",
    },
    response: {
      id: "Konto",
      code: "Kontonummer",
      name: "Bezeichnung",
    },
    errors: {
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Anmeldung erforderlich",
      },
      validation: {
        title: "Validierungsfehler",
        description: "Alle Pflichtfelder prüfen",
      },
      forbidden: {
        title: "Zugriff verweigert",
        description: "Unzureichende Berechtigungen",
      },
      server: {
        title: "Serverfehler",
        description: "Konto konnte nicht erstellt werden",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      conflict: {
        title: "Nummer vergeben",
        description: "Ein Konto mit dieser Nummer existiert bereits",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Server nicht erreichbar",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Unternehmen nicht gefunden",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Sie haben ungespeicherte Änderungen",
      },
    },
    success: {
      title: "Konto erstellt",
      description: "Das Konto wurde hinzugefügt",
    },
    widget: {
      viewButton: "Konto öffnen",
      addAnotherButton: "Weiteres Konto anlegen",
      back: "Zurück",
      save: "Konto anlegen",
      sectionAccount: "Konto",
      sectionClassification: "Einordnung",
    },
  },
  title: "Konto erstellen",
  description: "Benutzerdefiniertes Konto hinzufügen",
  category: "Kontenplan",
  tag: "Konto",
};
