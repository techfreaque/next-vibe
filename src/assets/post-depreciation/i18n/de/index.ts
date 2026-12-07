import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Buchmäßige Abschreibung",
  description:
    "Prüfe eine Anlage und einen Monat. Mit der Bestätigung buchst du den Aufwand im Hauptbuch. Steuerliche Abschreibung und Planwerte bleiben getrennt.",
  company: "Unternehmen",
  asset: "Anlage",
  month: "Abschreibungsmonat",
  monthHelp: "Gib den Monat im Format JJJJ-MM ein.",
  from: "Berechnung ab",
  through: "Berechnung bis",
  bookingDate: "Buchungsdatum",
  amount: "Abschreibungsbetrag",
  receiptAmount: "Ursprünglicher Betrag",
  currency: "Funktionale Währung",
  debit: "Soll · Abschreibungsaufwand",
  credit: "Haben · Kumulierte Abschreibungen",
  approvalReference: "Freigabereferenz der Buchhaltung",
  preview: "Buchung prüfen",
  post: "Abschreibung buchen",
  confirmHelp: "Prüfe Betrag, Konten und Buchungsdatum vor der Buchung.",
  confirm: "Ich gebe diese Buchungszeilen für das Hauptbuch frei.",
  token: "Prüfreferenz",
  blocked: "Buchung gesperrt",
  receipt: "Buchungsverlauf",
  status: "Status",
  posted: "Gebucht",
  reversed: "Storniert",
  journal: "Ursprüngliche Buchung",
  reversal: "Stornobuchung",
  blockers: {
    currency:
      "Anlage und Freigabe müssen auf die funktionale Währung des Unternehmens lauten.",
    precision:
      "Anschaffungskosten und Restwert müssen auf ganze Untereinheiten der funktionalen Währung lauten.",
    unsupported:
      "Für diesen Monat liegt kein unterstützter Abschreibungsplan für eine in Betrieb genommene Anlage vor.",
    zero: "Der Abschreibungsbetrag dieses Monats rundet auf null.",
    future: "Die Buchung ist ab dem letzten Tag dieses Monats möglich.",
    period:
      "Das Buchungsdatum muss in einer offenen Periode liegen. Eine überschneidende gesperrte oder geschlossene Periode verhindert die Buchung.",
    year: "Ein Jahresabschluss deckt dieses Buchungsdatum oder ein späteres Datum ab. Kläre die Korrektur mit der Buchhaltung.",
    approval:
      "Die Buchhaltung muss für diese Anlage, das Unternehmen, das Land und den Monat ein gültiges Kontenpaar freigeben.",
    accounts:
      "Die freigegebenen Konten im Kontenplan des Unternehmens müssen weiterhin aktiv, bebuchbar und korrekt eingeordnet sein.",
  },
  errors: {
    validation: "Prüfe Monat, Anlage und Bestätigung.",
    signIn: "Melde dich an, um die Abschreibung zu prüfen.",
    forbidden:
      "Dafür brauchst du in diesem Unternehmen die Rolle Buchhaltung, Admin oder Inhaber.",
    notFound: "Die Anlage wurde in diesem Unternehmen nicht gefunden.",
    stale: "Rufe vor der Buchung eine neue Vorschau auf.",
    posted:
      "Für diese Anlage und diesen Monat existiert bereits eine Buchung. Öffne die Prüfung für den Buchungsverlauf.",
    history:
      "Die Verknüpfungen im Buchungsverlauf sind widersprüchlich. Lass sie von der Buchhaltung abstimmen.",
    server: "Der Abschreibungsvorgang konnte nicht abgeschlossen werden.",
    network: "Der Buchhaltungsdienst ist nicht erreichbar.",
    unsaved: "Deine Bestätigung wurde noch nicht gesendet.",
  },
};
