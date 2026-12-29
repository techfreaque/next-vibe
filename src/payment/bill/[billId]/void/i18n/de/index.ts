import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Eingangsrechnung stornieren",
  titleShort: "Rechnung stornieren",
  description:
    "Zieh eine Rechnung zurück, die noch nie freigegeben wurde, etwa ein Duplikat oder eine Rechnung zur falschen Bestellung. Sie bleibt als storniert erhalten und gilt nicht mehr als abgerechnet.",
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
    "Entwürfe und eingegangene Rechnungen kannst du stornieren. Freigegebene Rechnungen korrigierst du mit einer Lieferantengutschrift.",
  hasPayments:
    "Dieser Rechnung ist bereits Geld zugeordnet. Hebe zuerst die Zuordnung auf.",
  success: {
    title: "Rechnung storniert",
    description: "Die Bestellmengen lassen sich wieder abrechnen.",
  },
  errors: {
    unauthorized: {
      title: "Nicht angemeldet",
      description: "Melde dich an, um Rechnungen zu stornieren",
    },
    validation: {
      title: "Eingabe prüfen",
      description: "Gib einen Grund mit höchstens 500 Zeichen an",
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
      description: "Zum Stornieren brauchst du die Rolle Buchhaltung",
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
      APPROVED: "Freigegeben",
      PAID: "Bezahlt",
      DISPUTED: "Strittig",
      VOIDED: "Storniert",
    },
  },
};
