import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Zahlungen",
  tag: "Hinweis zum Planwechsel",

  post: {
    title: "Hinweis zum Planwechsel",
    titleShort: "Planwechsel-Hinweis",
    description:
      "Einmalige Mail an alle Kartenabonnenten: Abo zum neuen Zahlungsanbieter umziehen. Der Testlauf listet die Empfänger und rendert eine Vorschau. Ein echter Lauf schreibt jeden Nutzer genau einmal an und startet erst, wenn der neue Anbieter live ist.",
    container: {
      title: "Hinweis zum Planwechsel",
      description:
        "Kartenabonnenten (aktiv, Testphase, überfällig, endet zum Periodenende), die noch keine Mail bekommen haben",
    },
    fields: {
      dryRun: {
        label: "Testlauf",
        description:
          "Empfänger auflisten und Vorschau rendern. Es wird nichts gesendet.",
      },
      reminder: {
        label: "Erinnerung zur Verlängerung",
        description:
          "Erinnert in den letzten 72 Stunden vor der Verlängerung oder während der Zahlungsfrist.",
      },
      batchSize: {
        label: "Batchgröße",
        description:
          "Maximale Anzahl Mails in diesem Lauf (zusätzlich durch das Stundenbudget begrenzt)",
      },
      hourlyCap: {
        label: "Stundenlimit",
        description:
          "Maximale Plattform-Mails pro Stunde, alle Mails eingerechnet (Postfachlimit ist 500)",
      },
      previewLocale: {
        label: "Vorschausprache",
        description: "Mail in dieser Sprache rendern",
      },
      testRecipient: {
        label: "Testempfänger",
        description:
          "Schickt die echte Mail nur an diese Adresse. Ohne Live-Prüfung, niemand wird als angeschrieben markiert.",
      },
    },
    response: {
      providerLive: "Neuer Anbieter live",
      targetProvider: "Neuer Anbieter",
      totalRecipients: "Kartenabonnenten",
      alreadyNotified: "Bereits angeschrieben",
      pending: "Noch anzuschreiben",
      planNotSupported:
        "Abo beim neuen Anbieter nicht verfügbar (übersprungen)",
      hourlyBudget: "Verbleibendes Stundenbudget",
      sent: "Gesendet",
      failed: "Fehlgeschlagen",
      byLocale: "Nach Sprache",
      locale: "Sprache",
      count: "Anzahl",
      recipients: "Empfänger in diesem Lauf",
      userId: "Nutzer",
      email: "E-Mail",
      status: "Status",
      deadline: "Frist",
      testSentTo: "Test gesendet an",
      previewSubject: "Vorschau Betreff",
      previewHtml: "Vorschau HTML",
    },
    widget: {
      dryRunBadge: "Testlauf",
      liveBadge: "Echter Lauf",
      notLive:
        "Neuer Anbieter noch nicht live. Ein echter Lauf wird abgelehnt.",
      run: "Starten",
      noRecipients: "Niemand mehr anzuschreiben.",
    },
    errors: {
      reminderDisabled:
        "Aktiviere SUBSCRIPTION_SWITCH_REMINDER_EMAIL_ENABLED nach Prüfung der Testmail.",
      notLive: {
        title: "Neuer Anbieter nicht live",
        description:
          "Setze SUBSCRIPTION_SWITCH_PROVIDER und SUBSCRIPTION_SWITCH_ENABLED=true und stell vor dem Versand sicher, dass der Anbieter Zahlungen annimmt.",
      },
      validation: {
        title: "Ungültige Anfrage",
        description: "Prüf die Felder und versuch es noch mal.",
      },
      unauthorized: {
        title: "Anmeldung erforderlich",
        description: "Nur für Admins.",
      },
      forbidden: {
        title: "Nicht erlaubt",
        description: "Nur für Admins.",
      },
      server: {
        title: "Lauf fehlgeschlagen",
        description: "Der Hinweis-Lauf ist fehlgeschlagen. Prüf die Logs.",
      },
      unknown: {
        title: "Unerwarteter Fehler",
        description: "Etwas Unerwartetes ist passiert.",
      },
    },
    success: {
      title: "Hinweis-Lauf fertig",
      description: "Die Zahlen stehen unten.",
    },
  },

  emailTemplate: {
    name: "Hinweis zum Planwechsel",
    description:
      "Einmalige Mail, die Kartenabonnenten bittet, ihr Abo zum neuen Zahlungsanbieter umzuziehen",
    category: "Abonnements",
    preview: {
      privateName: {
        label: "Name",
        description: "Vorname des Abonnenten",
      },
      planName: {
        label: "Abo",
        description: "Name des Abos",
      },
      deadline: {
        label: "Frist",
        description: "Letzter Tag des bezahlten Zeitraums",
      },
    },
  },

  email: {
    subject:
      "Wichtige Information zu deinem {{planName}}-Abo: Zahlungsanbieter wechseln",
    subjectPastDue:
      "Wichtige Information zu deinem {{planName}}-Abo: Verlängerung fehlgeschlagen, Zahlungsanbieter wechseln",
    subjectNoDate:
      "Wichtige Information zu deinem {{planName}}-Abo: Zahlungsanbieter wechseln",
    previewText:
      "Dein {{planName}}-Abo bleibt, wenn du den Zahlungsanbieter wechselst. Deine Credits bleiben auf deinem Konto.",
    previewTextPastDue:
      "Einmal beim neuen Anbieter bezahlen und dein {{planName}}-Abo läuft sofort weiter.",
    headline: "Zahlungsanbieter wechseln und Abo behalten",
    greeting: "Hallo {{privateName}},",
    intro:
      "Unser bisheriger Kartenzahlungsanbieter verarbeitet keine weiteren Zahlungen für {{appName}}. Damit du dein {{planName}}-Abo weiter nutzen kannst, wechsle bitte bis zum {{deadline}} zum neuen Zahlungsanbieter. Bis dahin läuft dein bezahlter Zeitraum normal weiter. Ohne Wechsel endet dein Abo am {{deadline}}. Deine Credits bleiben auf deinem Konto.",
    introPastDue:
      "Unser bisheriger Kartenzahlungsanbieter verarbeitet keine weiteren Zahlungen für {{appName}}, deshalb ist deine letzte Verlängerung fehlgeschlagen. Wechsle bitte jetzt den Zahlungsanbieter, damit du dein {{planName}}-Abo behältst. Sonst endet es.",
    introNoDate:
      "Unser bisheriger Kartenzahlungsanbieter verarbeitet keine weiteren Zahlungen für {{appName}}. Wechsle bitte zum neuen Zahlungsanbieter, damit du dein {{planName}}-Abo behältst. Ohne Wechsel endet es mit dem bezahlten Zeitraum. Deine Credits bleiben auf deinem Konto.",
    carry:
      "Beim Wechsel wird ein zusätzlicher Abo-Monat für {{amount}} berechnet, sobald du die Zahlung bestätigst. Er wird an deinen bereits bezahlten Zeitraum angehängt, dein Abo läuft dadurch bis zum {{newEnd}}. Für denselben Zeitraum zahlst du nie doppelt.",
    carryYear:
      "Beim Wechsel wird ein zusätzliches Abo-Jahr für {{amount}} berechnet, sobald du die Zahlung bestätigst. Es wird an deinen bereits bezahlten Zeitraum angehängt, dein Abo läuft dadurch bis zum {{newEnd}}. Für denselben Zeitraum zahlst du nie doppelt.",
    carryNoDate:
      "Beim Wechsel wird ein zusätzlicher Abo-Monat für {{amount}} berechnet, sobald du die Zahlung bestätigst. Er wird an deinen bereits bezahlten Zeitraum angehängt. Für denselben Zeitraum zahlst du nie doppelt.",
    carryNoDateYear:
      "Beim Wechsel wird ein zusätzliches Abo-Jahr für {{amount}} berechnet, sobald du die Zahlung bestätigst. Es wird an deinen bereits bezahlten Zeitraum angehängt. Für denselben Zeitraum zahlst du nie doppelt.",
    carryPastDue:
      "Beim Wechsel werden {{amount}} für einen Abo-Monat berechnet. Ab diesem Tag läuft dein Abo einen vollen Monat.",
    carryPastDueYear:
      "Beim Wechsel werden {{amount}} für ein Abo-Jahr berechnet. Ab diesem Tag läuft dein Abo ein volles Jahr.",
    cta: "Zahlungsanbieter wechseln und Abo behalten",
    methods: "Du kannst zwischen Kartenzahlung und Kryptowährung wählen.",
    reassurance:
      "Dein Abo und der Preis bleiben gleich. Bereits bezahlte Tage werden vollständig übernommen. Deine Credits bleiben auf deinem Konto.",
    reassurancePastDue:
      "Gleiches Abo, gleicher Preis. Die Credits für den neuen Monat bekommst du, sobald die Zahlung bestätigt ist.",
    help: "Fragen? Antworte einfach auf diese Mail. Unser Support-Team hilft dir persönlich weiter.",
    signoff:
      "Wir entschuldigen uns für den zusätzlichen Aufwand und danken dir für dein Verständnis.\nDein {{appName}}-Team",
  },
};
