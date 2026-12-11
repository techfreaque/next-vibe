import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Eingangsrechnung stornieren",
  titleShort: "Rechnung stornieren",
  description:
    "Ziehen Sie eine nie freigegebene Rechnung zurück, etwa eine doppelt erfasste oder eine zur falschen Bestellung. Sie bleibt als storniert im Bestand und gilt nicht mehr als abgerechnet.",
  billId: "Rechnungsreferenz",
  reason: "Grund",
  reasonPlaceholder: "Zum Beispiel: doppelt erfasst",
  status: "Status",
  voidedAt: "Storniert am",
  cancel: "Abbrechen",
  confirmTitle: "Diese Rechnung stornieren?",
  confirm: "Rechnung stornieren",
  viewBill: "Zurück zur Rechnung",
  notVoidable:
    "Nur Entwürfe und eingegangene Rechnungen lassen sich stornieren. Freigegebene Rechnungen korrigieren Sie mit einer Lieferantengutschrift.",
  hasPayments:
    "Dieser Rechnung ist bereits Geld zugeordnet. Heben Sie diese Zuordnung zuerst auf.",
  success: {
    title: "Rechnung storniert",
    description: "Die Bestellmengen lassen sich wieder abrechnen.",
  },
  errors: {
    unauthorized: {
      title: "Nicht angemeldet",
      description: "Melden Sie sich an, um Rechnungen zu stornieren",
    },
    validation: {
      title: "Eingabe prüfen",
      description: "Geben Sie einen Grund mit höchstens 500 Zeichen an",
    },
    server: {
      title: "Serverfehler",
      description: "Die Rechnung wurde nicht storniert. Nichts wurde geändert.",
    },
    unknown: {
      title: "Unbekannter Fehler",
      description: "Etwas ist schiefgelaufen. Nichts wurde geändert.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Der Server ist nicht erreichbar",
    },
    forbidden: {
      title: "Kein Zugriff",
      description: "Zum Stornieren brauchen Sie die Rolle Buchhaltung",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Rechnung nicht gefunden",
    },
    conflict: {
      title: "Stornierung nicht möglich",
      description:
        "Die Rechnung ist freigegeben, bezahlt oder bereits storniert",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Es gibt ungespeicherte Änderungen",
    },
  },
  tags: {
    payment: "Zahlung",
    bill: "Eingangsrechnung",
  },
  enums: {
    billStatus: {
      DRAFT: "Entwurf",
      RECEIVED: "Eingegangen",
      APPROVED: "Genehmigt",
      PAID: "Bezahlt",
      DISPUTED: "Strittig",
      VOIDED: "Storniert",
    },
  },
};
