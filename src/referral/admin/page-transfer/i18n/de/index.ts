import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Empfehlung",
  tags: {
    referral: "empfehlung",
    admin: "admin",
  },
  post: {
    title: "Anmeldungen einer Seite einem Code zuordnen",
    titleShort: "Anmeldungen zuordnen",
    description:
      "Ordnet alle, die über die Seite eines Partners gekommen sind, seinem Code zu. Provision gibt es auch auf das, was sie schon bezahlt haben. Wer bereits einen Werber hat, bleibt dort. Standardmäßig Probelauf.",
    fields: {
      code: {
        label: "Empfehlungscode",
        description:
          "Der eigene Code des Partners. Er legt ihn in seinem Konto an.",
        placeholder: "PARTNER",
      },
      hosts: {
        label: "Adressen der Seiten",
        description: "Hostnamen der Partnerseiten, durch Kommas getrennt",
        placeholder: "my-ai-list.example.com",
      },
      from: {
        label: "Erster Besuch ab",
        description: "Nur wer an diesem Tag oder später zum ersten Mal kam",
      },
      to: {
        label: "Erster Besuch bis",
        description: "Nur wer an diesem Tag oder früher zum ersten Mal kam",
      },
      undoMovedAt: {
        label: "Zuordnung zurücknehmen",
        description:
          "Der Zeitpunkt, der nach der Zuordnung angezeigt wird. Die Adressen dann leer lassen.",
        placeholder: "2026-12-31T12:00:00.000Z",
      },
      dryRun: {
        label: "Probelauf",
        description: "Summen zeigen, ohne etwas zu ändern",
      },
    },
    response: {
      dryRunApplied: "Probelauf",
      undone: "Zurückgenommen",
      transferCode: "Empfehlungscode",
      ownerEmail: "Inhaber des Codes",
      accounts: "Konten von diesen Seiten",
      alreadyReferred: "Haben schon einen Werber",
      ownAccounts: "Eigene Konten des Partners",
      moved: "Konten für den Code",
      takenBack: "Zurückgenommene Konten",
      payers: "Zahlende Kunden",
      payments: "Zahlungen mit Provision",
      paymentsLeftOut: "Ausgelassene Zahlungen",
      revenueUsdCents: "Bezahlt",
      commissionUsdCents: "Provision",
      keptConfirmed: "Bleiben, Provision schon bestätigt",
      movedAt: "Zeitpunkt der Zuordnung",
    },
    widget: {
      hint: "Prüfen Sie, ob die Seiten der Person gehören, der auch der Code gehört. Erst den Probelauf starten, dann ausschalten und zuordnen.",
      submit: "Anmeldungen zuordnen",
      preview: "Probelauf. Nichts geändert.",
      nothing: "Niemand zuzuordnen. Nichts geändert.",
      done: "Konten zugeordnet.",
      undone: "Zuordnung zurückgenommen.",
      movedAt: "Zeitpunkt der Zuordnung: {{at}}",
    },
    note: "{{people}} Konten von {{hosts}} dem Empfehlungscode {{code}} zugeordnet. Zahlungen mit Provision: {{payments}}. Zeitpunkt: {{at}}.",
    noteUndo:
      "Zuordnung vom {{at}} zum Empfehlungscode {{code}} zurückgenommen. Zurückgenommene Konten: {{people}}. Entfernte Provisionen: {{payments}}.",
  },
  errors: {
    validation: {
      title: "Ungültige Eingabe",
      description: "Code, Adressen und Daten prüfen",
    },
    unauthorized: {
      title: "Nicht angemeldet",
      description: "Als Admin anmelden, um Anmeldungen zuzuordnen",
    },
    forbidden: {
      title: "Nur für Admins",
      description: "Nur Admins dürfen Anmeldungen einem Code zuordnen",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Den Code oder die Zuordnung gibt es nicht",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Jemand hat inzwischen einen Werber bekommen. Nichts geändert. Bitte noch einmal starten.",
    },
    server: {
      title: "Serverfehler",
      description: "Die Zuordnung ist fehlgeschlagen. Nichts geändert.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Anfrage hat den Server nicht erreicht",
    },
    unknown: {
      title: "Unbekannter Fehler",
      description: "Etwas Unerwartetes ist schiefgelaufen",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Änderungen erst speichern oder verwerfen",
    },
    codeNotFound: "Empfehlungscode {{code}} existiert nicht",
    hostsOrUndo:
      "Entweder Adressen eingeben oder den Zeitpunkt einer Zuordnung, die zurückgenommen werden soll",
    transferNotFound:
      "Für den Code {{code}} gibt es zu diesem Zeitpunkt keine Zuordnung",
  },
  success: {
    title: "Erledigt",
    description: "Fertig",
  },
};
