import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Automatische Registrierungswellen",
  titleShort: "Registrierungswellen",
  description:
    "Konten aus einer automatischen Registrierungswelle teilen sich ein monatliches Gratiskontingent. Gekaufte Credits bleiben beim Konto, niemand wird gesperrt.",
  submit: "Ausführen",
  fields: {
    dryRun: {
      label: "Nur Vorschau",
      description: "Zeigt, was sich ändern würde, ohne etwas zu ändern",
    },
    lookbackDays: {
      label: "Tage zurück",
      description: "Ältere Wellen bleiben, wie sie sind",
    },
    undo: {
      label: "Welle zurücknehmen",
      description:
        "ID der Welle. Ihre Konten bekommen wieder ein eigenes Gratiskontingent, und die Regel lässt diese Welle künftig in Ruhe",
    },
  },
  result: {
    wave: "Welle",
    accounts: "Konten",
    inUse: "Echt genutzt",
    alreadyShared: "Teilen bereits",
    toPool: "Zusammenlegen",
    none: "Keine automatische Registrierungswelle in diesem Zeitraum.",
    preview: "Vorschau, nichts geändert",
    pooled: "Zusammengelegte Konten",
    released: "Wieder eigenständige Konten",
    undone: "Zurückgenommene Konten",
  },
  success: {
    title: "Erledigt",
    description:
      "Konten aus einer automatischen Registrierungswelle teilen sich ein monatliches Gratiskontingent. Gekaufte Credits bleiben beim Konto, niemand wird gesperrt.",
  },
  mail: {
    subject: "{{count}} automatische Registrierungen: {{wave}}",
    summary:
      "Bisher {{count}} Konten aus einer automatischen Welle. Dazu kommt nur diese eine E-Mail, weitere Konten stehen im Tool und im Tagesbericht.",
    effect:
      "Sie teilen sich ein monatliches Gratis-Kontingent. Sie bekommen ihren Registrierungscode und sonst keine E-Mail: keine Begrüßung, keinen Newsletter, keine einzelne Meldung an uns. Wer bezahlt oder an zwei Tagen aktiv ist, verlässt die Welle.",
    action:
      "Prüfe, ob echte Personen darunter sind. Falls ja, mach die Welle dort rückgängig.",
  },
  errors: {
    validation: {
      title: "Ungültige Eingabe",
      description: "Prüfe die Anzahl der Tage und die ID der Welle.",
    },
    access: {
      title: "Nur für Admins",
      description: "Melde dich mit einem Admin-Konto an.",
    },
    notFound: {
      title: "Keine zusammengelegte Welle mit dieser ID",
      description: "Die Vorschau zeigt die IDs der Wellen.",
    },
    server: {
      title: "Registrierungswellen konnten nicht verarbeitet werden",
      description: "Die Ursache steht im Serverprotokoll.",
    },
  },
};
