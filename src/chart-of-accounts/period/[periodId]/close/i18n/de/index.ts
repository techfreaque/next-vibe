import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  checklist: {
    title: "Abschlusscheckliste",
    bank: "Offene Bankumsätze",
    bills: "Eingangsrechnungen zur Prüfung",
    drafts: "Buchungsentwürfe",
    vat: "Abweichende Umsatzsteuersätze",
    vatUnavailable: "Keine Steuersatzdaten vorhanden",
    vatScope:
      "Buchhaltung · Steuersätze auf gebuchten Ausgangsrechnungen mit dokumentiertem Leistungsdatum.",
    accountant: "Zuständig · Buchhaltung",
    openRecord: "{{reference}} öffnen",
    more: "Noch {{count}} Belege. Bearbeiten Sie die angezeigten Belege und laden Sie die Prüfliste neu.",
    backToChecklist: "Zurück zur Abschlusscheckliste",
    refresh: "Prüfliste aktualisieren",
    accruals: "Periodenabgrenzung prüfen",
    accrualEvidence: "Nachweis zur Periodenabgrenzung",
    accrualHelp:
      "Geben Sie die Arbeitsunterlage oder Buchungsnummer an. Falls keine Abgrenzung erforderlich ist, halten Sie den Grund fest.",
    statutory: "Gesetzliche Freigaben",
    statutoryHelp:
      "Gesetzliche Meldungen prüft und genehmigt die Buchhaltung gesondert. Die Sperre dokumentiert die Abschlussprüfung.",
    receipt: "Protokoll der Periodensperre",
    actor: "Gesperrt von",
    time: "Gesperrt am (UTC)",
    lockButton: "Periode sperren",
    lockHelp:
      "Die Sperre verhindert neue Buchungen und Änderungen im Zeitraum. Die Firmenadministration oder der Inhaber kann eine reguläre Sperre aufheben.",
    adminOnly:
      "Die Firmenadministration oder der Inhaber muss die Prüfung bestätigen und die Periode sperren.",
    reviewAccess:
      "Die Buchhaltung, die Firmenadministration und der Inhaber können die Prüfliste einsehen.",
    conflict: "Periode kann nicht gesperrt werden",
    blocked:
      "Erledigen Sie die offenen Punkte und aktualisieren Sie die Prüfliste vor dem Sperren.",
    stale:
      "Die Periode wurde geändert. Laden Sie die Prüfliste neu und prüfen Sie die Angaben erneut.",
  },
  post: {
    title: "Periode abschließen",
    titleShort: "Periode abschließen",
    description:
      "Prüfen Sie die Abschlusscheckliste und sperren Sie die Buchungsperiode.",
    periodId: {
      label: "Buchungsperiode",
      description: "Offene Buchungsperiode auswählen",
      placeholder: "Periode wählen",
    },
    errors: {
      unauthorized: {
        title: "Nicht angemeldet",
        description: "Anmeldung erforderlich",
      },
      validation: {
        title: "Eingabefehler",
        description: "Bitte eine gültige Buchungsperiode auswählen",
      },
      forbidden: {
        title: "Kein Zugriff",
        description:
          "Die Firmenadministration oder der Inhaber muss die Periode sperren.",
      },
      server: {
        title: "Serverfehler",
        description: "Periode konnte nicht abgeschlossen werden",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      conflict: {
        title: "Offene Entwürfe vorhanden",
        description:
          "Alle Buchungen müssen vor dem Abschluss festgeschrieben sein",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Server nicht erreichbar",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Buchungsperiode nicht gefunden",
      },
      unsavedChanges: {
        title: "Ungespeicherte Änderungen",
        description: "Es liegen ungespeicherte Änderungen vor",
      },
    },
    success: {
      title: "Periode abgeschlossen",
      description: "Die Buchungsperiode wurde abgeschlossen",
    },
    widget: {
      closeNamed: "{{name}} abschließen",
      draftCount: "Offene Entwürfe",
      reviewDrafts: "Entwürfe prüfen",
      checkingPeriod: "Buchungsperiode wird geprüft…",
      checkingDrafts: "Offene Entwurfsbuchungen werden geprüft…",
      previewFailed: "Buchungsperiode konnte nicht geladen werden",
      draftCheckFailed: "Offene Entwürfe konnten nicht geprüft werden",
      alreadyClosedTitle: "Periode bereits abgeschlossen",
      alreadyClosedMessage:
        "Diese Buchungsperiode ist bereits abgeschlossen. Es ist keine weitere Aktion erforderlich.",
      notOpenTitle: "Periode kann nicht abgeschlossen werden",
      notOpenMessage:
        "Nur offene Buchungsperioden lassen sich abschließen. Gesperrte Perioden können nicht erneut abgeschlossen werden.",
      draftsBlocking:
        "In dieser Periode sind noch {{count}} Entwurfsbuchungen offen. Buchen oder entfernen Sie diese vor dem Abschluss.",
      unbalancedWarning:
        "Soll und Haben sind für diese Periode nicht ausgeglichen. Prüfen Sie Summen- und Saldenliste sowie Buchungsprüfung vor dem Abschluss.",
      closedLabel: "Abgeschlossen",
      failedLabel: "Fehlgeschlagen",
      confirmTitle: "Buchungsperiode abschließen?",
      confirmDescription:
        "Nach dem Schließen sind keine neuen Buchungen möglich, bis ein berechtigter Administrator die Periode wieder öffnet.",
      confirmButton: "Ja, Periode abschließen",
      cancelButton: "Abbrechen",
    },
  },
  title: "Periode abschließen",
  description: "Eine Buchungsperiode abschließen",
  category: "Kontenplan",
  tag: "Periode",
};
