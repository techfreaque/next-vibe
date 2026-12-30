import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  emailTemplate: {
    name: "Zahlungsbenachrichtigung",
    description:
      "Zahlungsmails, die wir selbst senden: Beleg mit Rechnung, Erstattung mit Gutschrift, fehlgeschlagene Verlängerung, Kündigung, Abo beendet",
    category: "Zahlungen",
    preview: {
      kind: {
        planChangeScheduled: "Tarifwechsel geplant",
        planChangeReminder: "Dein Tarifwechsel steht bevor",
        partialCryptoCredit: "Kryptozahlung gutgeschrieben",
        label: "Art",
        description: "Um welches Zahlungsereignis es in der Mail geht",
        receipt: "Zahlungsbeleg",
        refund: "Erstattung",
        delayedPaymentFailed: "Ausstehende Zahlung fehlgeschlagen",
        paymentFailed: "Verlängerung fehlgeschlagen",
        cancelScheduled: "Abo gekündigt, aktiv bis Periodenende",
        planEndsSoon: "Einmalig bezahlte Laufzeit endet bald",
        renewalReminder: "Erinnerung vor der Verlängerung",
        planEnded: "Abo beendet",
      },
      privateName: {
        label: "Name",
        description: "Vorname der Kundin oder des Kunden",
      },
      itemName: {
        label: "Abo oder Paket",
        description: "Wofür bezahlt wurde",
      },
      amount: {
        label: "Betrag",
        description: "Formatierter Betrag (Beleg und Erstattung)",
      },
      date: {
        label: "Datum",
        description:
          "Zahltag, Erstattungstag, Ende der Nachfrist oder Ende des Zugangs",
      },
      processorName: {
        label: "Zahlungsdienstleister",
        description: "Name auf der Kartenabrechnung",
      },
      documentUrl: {
        label: "Rechnungslink",
        description: "Link zur Rechnung oder Gutschrift",
      },
      accountUrl: {
        label: "Konto-Link",
        description: "Link zur Abo-Seite des Kunden",
      },
    },
  },

  email: {
    planChangeScheduled: {
      internalTitle: "Tarifwechsel geplant",
      subject: "Tarifwechsel geplant",
      headline: "Tarifwechsel geplant",
      previewText:
        "Am {{date}} wechselst du zu {{itemName}}. An diesem Tag werden {{amount}} abgebucht.",
      body: "Am {{date}} wechselst du zu {{itemName}}. An diesem Tag werden {{amount}} abgebucht.",
      next: "Heute zahlst du nichts. Bis zum Wechsel behältst du deinen aktuellen Tarif und deine Credits. Du kannst den Wechsel auf deiner Abo-Seite stornieren, bevor er wirksam wird.",
      cta: "Abo verwalten",
    },
    planChangeReminder: {
      subject: "Dein Tarifwechsel steht bevor",
      headline: "Dein Tarifwechsel steht bevor",
      previewText:
        "Am {{date}} wechselst du zu {{itemName}}. An diesem Tag werden {{amount}} abgebucht.",
      body: "Am {{date}} wechselst du zu {{itemName}}. An diesem Tag werden {{amount}} abgebucht.",
      next: "Du kannst den Wechsel auf deiner Abo-Seite stornieren, bevor er wirksam wird.",
      cta: "Abo verwalten",
    },
    partialCryptoCredit: {
      reference: "NOWPayments-Referenz {{itemName}}.",
      details:
        "Wir haben {{received}} von {{expected}} {{currency}} erhalten. Es fehlen {{shortfall}} {{currency}}. Für diesen Kauf wurden {{amount}} von {{fullCredits}} Credits berücksichtigt.",
      active:
        "Dein Abo wurde für den regulären Abrechnungszeitraum aktiviert. Die nächste Verlängerung kostet den vollen Preis.",
      remainderHelp: "Restbetrag mit dem Support klären",
      subject: "Deine Kryptozahlung wurde als Credits gutgeschrieben",
      previewText: "{{amount}} Credits gutgeschrieben.",
      headline: "Kryptozahlung gutgeschrieben",
      body: "Wir haben weniger als den angezeigten Betrag erhalten. Das tut uns leid. Für den erhaltenen Betrag haben wir dir {{amount}} Credits gutgeschrieben.",
      next: "Der ursprüngliche Kauf ist nicht abgeschlossen. Die Credits stehen in deinem Guthaben bereit. NOWPayments-Referenz {{itemName}}.",
      cta: "Credits ansehen",
    },
    greeting: "Hallo {{privateName}},",
    greetingNoName: "Hallo,",
    processor:
      "Auf deiner Kartenabrechnung erscheint die Zahlung unter der Bezeichnung {{processorName}}.",
    help: "Fragen? Antworte einfach auf diese Mail.",
    signoff: "Dein {{appName}}-Team",
    receipt: {
      subject: "Deine Zahlungsbestätigung von {{appName}}",
      previewText: "{{amount}} für {{itemName}} sind eingegangen.",
      headline: "Zahlung eingegangen",
      body: "Am {{date}} haben wir deine Zahlung von {{amount}} für {{itemName}} erhalten. Vielen Dank!",
      next: "Deine Rechnung steht zum Abruf bereit. Informationen zu deinem Abo und deinem Credit-Guthaben findest du in deinem Konto.",
      documentCta: "Rechnung ansehen",
      cta: "Zum Konto",
    },
    refund: {
      subject: "Deine Erstattung von {{appName}}",
      previewText: "Wir haben dir {{amount}} für {{itemName}} erstattet.",
      headline: "Betrag erstattet",
      body: "Am {{date}} haben wir dir {{amount}} für {{itemName}} erstattet.",
      next: "Das Geld geht zurück auf die Karte, mit der du bezahlt hast. Bis deine Bank es anzeigt, können 5 bis 10 Werktage vergehen.",
      documentCta: "Gutschrift ansehen",
      cta: "Zum Konto",
    },
    delayedPaymentFailed: {
      subject: "Deine Zahlung für {{appName}} ist fehlgeschlagen",
      previewText:
        "Deine Zahlung ist nicht durchgegangen. Du kannst eine andere Zahlungsart wählen.",
      headline: "Deine Zahlung ist fehlgeschlagen",
      body: "Der Zahlungsanbieter konnte deine ausstehende Zahlung nicht abschließen.",
      next: "In deinem Konto siehst du dein Abo und deine Credits. Dort kannst du auch eine andere Zahlungsart wählen.",
      cta: "Zum Konto",
    },
    paymentFailed: {
      subject: "Deine Verlängerung bei {{appName}} ist fehlgeschlagen",
      previewText: "Aktualisiere deine Karte, damit {{itemName}} weiterläuft.",
      headline: "Die Verlängerungszahlung hat nicht geklappt",
      body: "Wir konnten deine Karte für {{itemName}} nicht belasten. Dein Abo bleibt bis zum {{date}} aktiv.",
      next: "Hinterlege bis dahin in deinem Konto eine gültige Zahlungsmethode, damit Abo und monatliche Credits weiterlaufen.",
      cta: "Zahlungsmethode aktualisieren",
    },
    planCreditExpiry:
      "Abo-Credits verfallen am Ende des Zeitraums, für den du sie erhalten hast. Im Jahresabo gilt jede monatliche Gutschrift bis zum Ende des jeweiligen Abomonats. Du kannst ungenutzte Abo-Credits nicht in den nächsten Zeitraum mitnehmen. Dauerhafte Credits, etwa aus separat gekauften Paketen, bleiben auf deinem Konto und verfallen nie.",
    cancelScheduled: {
      subject: "Dein {{appName}}-Abo verlängert sich nicht mehr",
      previewText: "{{itemName}} bleibt bis zum {{date}} aktiv.",
      headline: "Dein Abo ist gekündigt",
      body: "{{itemName}} verlängert sich nicht mehr, wir buchen nichts mehr ab. Dein Abo bleibt bis zum {{date}} aktiv.",
      next: "Du kannst jederzeit mit demselben Konto wieder ein Abo abschließen.",
      cta: "Zum Konto",
    },
    renewalReminder: {
      subject: "Dein {{appName}}-Abo verlängert sich am {{date}}",
      previewText:
        "{{itemName}} verlängert sich am {{date}}. Willst du es behalten, musst du nichts tun.",
      headline: "Dein Abo verlängert sich bald",
      body: "{{itemName}} verlängert sich am {{date}}. An diesem Tag buchen wir erneut von deiner Karte ab und deine Monats-Credits werden aufgefüllt.",
      bodyWithAmount:
        "{{itemName}} verlängert sich am {{date}}. An diesem Tag buchen wir {{amount}} von deiner Karte ab und deine Monats-Credits werden aufgefüllt.",
      next: "Du willst weitermachen? Dann musst du nichts tun. Willst du die Verlängerung stoppen, öffne vor dem {{date}} deine Abo-Seite.",
      cta: "Zur Abo-Seite",
    },
    planEndsSoon: {
      subject: "Dein Zugang zu {{appName}} läuft am {{date}} aus",
      previewText:
        "{{itemName}} läuft bis {{date}}. Mit einer Zahlung geht es weiter.",
      headline: "Deine Laufzeit endet bald",
      body: "{{itemName}} läuft bis {{date}}. Du hast einmalig bezahlt, wir buchen also nichts automatisch ab.",
      next: "Du willst weitermachen? Bezahl jetzt die nächsten 30 Tage. Sie beginnen, sobald die aktuelle Laufzeit vorbei ist. Wenn nicht, lass sie einfach auslaufen.",
      cta: "Weitermachen",
    },
    planEnded: {
      subject: "Dein {{appName}}-Abo ist beendet",
      previewText: "{{itemName}} ist beendet.",
      headline: "Dein Abo ist beendet",
      body: "{{itemName}} ist am {{date}} ausgelaufen. Wir buchen nichts mehr ab.",
      next: "Du kannst jederzeit mit demselben Konto wieder ein Abo abschließen.",
      cta: "Abos ansehen",
    },
  },
};
