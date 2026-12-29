import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    purchasing: "Einkauf",
    mailBindings: "Rechnungsmail",
  },
  list: {
    title: "Absender für Rechnungsmails",
    titleShort: "Mailabsender",
    description:
      "Welche Absender die Rechnungen dieses Lieferanten schicken und auf welches Konto sie gebucht werden.",
    success: {
      title: "Mailabsender geladen",
      description: "Die Liste ist aktuell.",
    },
  },
  add: {
    title: "Mailabsender anlegen",
    titleShort: "Neuer Mailabsender",
    description:
      "Lege fest, welche Absenderrechnungen zu diesem Lieferanten gehören und wohin sie gebucht werden.",
    success: {
      title: "Mailabsender gespeichert",
      description:
        "Der nächste Postfachabruf liest Rechnungen von diesem Absender.",
    },
  },
  edit: {
    title: "Mailabsender bearbeiten",
    titleShort: "Absender bearbeiten",
    description:
      "Absender, Buchungskonto oder die Art der Rechnungsentwürfe ändern.",
    success: {
      title: "Mailabsender aktualisiert",
      description: "Der nächste Postfachabruf nutzt die neuen Einstellungen.",
    },
  },
  remove: {
    title: "Mailabsender entfernen",
    titleShort: "Entfernen",
    description:
      "Rechnungen dieses Absenders für diesen Lieferanten nicht mehr lesen.",
    consequence:
      "Bereits angelegte Rechnungsentwürfe bleiben. Neue Mails dieses Absenders werden für diesen Lieferanten nicht mehr gelesen.",
    success: {
      title: "Mailabsender entfernt",
      description:
        "Neue Mails dieses Absenders werden für diesen Lieferanten ignoriert.",
    },
  },
  fields: {
    vendorId: {
      label: "Lieferant",
      description: "Der Lieferant, dessen Rechnungen per Mail kommen.",
    },
    bindingId: {
      label: "Mailabsender",
      description: "Der Mailabsender, den du änderst.",
    },
    sender: {
      label: "Absenderadresse",
      description:
        "Die Adresse, von der die Rechnungsmails kommen. Bei weitergeleiteten Mails deine eigene Weiterleitungsadresse.",
      placeholder: "rechnung@lieferant.example",
    },
    recipient: {
      label: "Eingang bei",
      description:
        "Nur Mails an diese Adresse zählen. Leer heißt: jede Adresse des Postfachs.",
      placeholder: "rechnungen@deinefirma.example",
    },
    debitAccountId: {
      label: "Buchen auf Konto",
      description:
        "Das Aufwandskonto für diese Rechnungen oder bei Guthabenaufladungen das Konto für das Vorauszahlungsguthaben.",
      placeholder: "Konto wählen",
    },
    nativeCurrency: {
      label: "Rechnungswährung",
      description:
        "Währung des Lieferanten, falls der Beleg keine nennt. Leer heißt: aus dem Beleg lesen.",
      placeholder: "Aus dem Beleg",
    },
    costDocument: {
      label: "Belegart",
      description:
        "Aufladebelege erhöhen ein Vorauszahlungsguthaben, Lieferantenrechnungen werden als Aufwand gebucht. Der Lieferantenkostenlauf braucht diese Angabe.",
      placeholder: "Nicht festgelegt",
    },
    autoDraft: {
      label: "Rechnungsentwürfe automatisch anlegen",
      description:
        "Geplante Läufe speichern vollständige Rechnungen als Entwurf. Dafür braucht es Eingangsadresse, ursprünglichen Absender und Betreffanfang.",
    },
    providerSender: {
      label: "Ursprünglicher Absender",
      description:
        "Bei weitergeleiteten Mails: die eigene Adresse des Lieferanten in der weitergeleiteten Nachricht.",
      placeholder: "belege@lieferant.example",
    },
    providerSubjectPrefix: {
      label: "Betreff beginnt mit",
      description:
        "Nur Mails, deren ursprünglicher Betreff so beginnt, werden automatisch als Entwurf angelegt.",
      placeholder: "Ihre Quittung von",
    },
    allowAiReview: {
      label: "Unterstützte Prüfung erlauben",
      description:
        "Unvollständige Belege dürfen in die unterstützte Prüfung gehen, statt auf dich zu warten.",
    },
    isActive: {
      label: "Aktiv",
      description:
        "Inaktive Absender bleiben gespeichert, werden aber nicht gelesen.",
    },
    bindings: {
      label: "Mailabsender",
    },
    binding: {
      label: "Mailabsender",
    },
    vendorName: {
      label: "Lieferant",
    },
    companyId: {
      label: "Unternehmen",
    },
    canWrite: {
      label: "Darf bearbeiten",
    },
    accounts: {
      label: "Buchbare Konten",
    },
  },
  enums: {
    costDocument: {
      prepaidFunding: "Guthabenaufladung",
      supplierExpense: "Lieferantenaufwand",
    },
  },
  widget: {
    matchingSection: "E-Mails zuordnen",
    bookingSection: "Buchung",
    chooseAccount: "Konto wählen",
    panelTitle: "Rechnungen per Mail",
    panelHint:
      "Mails dieser Absender werden aus dem Rechnungspostfach gelesen und als Entwurf für diesen Lieferanten angelegt.",
    empty:
      "Noch kein Mailabsender. Trag die Adresse ein, von der dieser Lieferant seine Rechnungen schickt.",
    add: "Mailabsender anlegen",
    edit: "Bearbeiten",
    remove: "Entfernen",
    active: "Aktiv",
    inactive: "Inaktiv",
    anyRecipient: "Jede Adresse",
    automatic: "Automatischer Entwurf",
    reviewFirst: "Erst prüfen",
    back: "Zurück",
    cancel: "Abbrechen",
    save: "Absender speichern",
    saveChanges: "Änderungen speichern",
    loading: "Mailabsender werden geladen",
    loadFailed: "Mailabsender konnten nicht geladen werden",
    retry: "Erneut versuchen",
    account: "Konto",
    arrivesAt: "Eingang bei",
    mode: "Entwurf",
  },
  errors: {
    validation: {
      title: "Mailabsender prüfen",
      description: "Mindestens ein Feld fehlt oder ist ungültig.",
    },
    network: {
      title: "Verbindungsproblem",
      description: "Der Server ist nicht erreichbar. Versuch es noch einmal.",
    },
    unauthorized: {
      title: "Anmeldung nötig",
      description: "Melde dich an, um Mailabsender zu verwalten.",
    },
    forbidden: {
      title: "Kein Zugriff",
      description:
        "Dafür musst du die Belege dieses Unternehmens verwalten dürfen.",
    },
    notFound: {
      title: "Mailabsender nicht gefunden",
      description:
        "Dieser Mailabsender existiert nicht oder gehört zu einem anderen Unternehmen.",
    },
    server: {
      title: "Serverfehler",
      description:
        "Der Mailabsender konnte nicht gespeichert werden. Versuch es noch einmal.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Etwas ist schiefgelaufen. Versuch es noch einmal.",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Speichere oder verwirf zuerst deine Änderungen.",
    },
    conflict: {
      title: "Schon eingerichtet",
      description:
        "Dieser Lieferant hat diesen Absender bereits mit denselben Einstellungen.",
    },
    autoDraftIncomplete:
      "Automatische Entwürfe brauchen Eingangsadresse, ursprünglichen Absender und Betreffanfang.",
    accountUnusable:
      "Wähle ein aktives Aufwandskonto oder für Aufladungen ein Konto für Vorauszahlungsguthaben.",
    vendorNotFound:
      "Dieser Lieferant existiert nicht oder gehört zu einem anderen Unternehmen.",
  },
};
