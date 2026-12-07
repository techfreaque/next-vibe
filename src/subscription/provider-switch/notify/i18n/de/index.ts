import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Zahlungen",
  tag: "Hinweis zum Planwechsel",

  post: {
    title: "Hinweis zum Planwechsel",
    titleShort: "Planwechsel-Hinweis",
    description:
      "Einmalige Mail an alle Kartenabonnenten: Plan zum neuen Zahlungsanbieter umziehen. Der Testlauf listet die Empfänger und rendert eine Vorschau. Ein echter Lauf schreibt jeden Nutzer genau einmal an und startet erst, wenn der neue Anbieter live ist.",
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
        "Plan beim neuen Anbieter nicht verfügbar (übersprungen)",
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
      "Einmalige Mail, die Kartenabonnenten bittet, ihren Plan zum neuen Zahlungsanbieter umzuziehen",
    category: "Abonnements",
    preview: {
      privateName: {
        label: "Name",
        description: "Vorname des Abonnenten",
      },
      planName: {
        label: "Plan",
        description: "Name des Plans",
      },
      deadline: {
        label: "Frist",
        description: "Letzter Tag des bezahlten Zeitraums",
      },
    },
  },

  email: {
    subject:
      "Handlungsbedarf: Zieh deinen {{appName}}-Plan bis zum {{deadline}} um",
    subjectPastDue:
      "Handlungsbedarf: Deine {{appName}}-Verlängerung ist fehlgeschlagen. Zieh deinen Plan jetzt um",
    subjectNoDate:
      "Handlungsbedarf: Zieh deinen {{appName}}-Plan um, damit er bleibt",
    previewText:
      "Kartenzahlungen gestoppt. Ein Klick zieht deinen {{planName}}-Plan um. Deine Credits bleiben.",
    headline: "Kartenzahlungen gestoppt. Zieh deinen Plan um, damit er bleibt.",
    greeting: "Hallo {{privateName}},",
    intro:
      "Unser Kartenzahlungsanbieter nimmt für uns keine Zahlungen mehr an, also zieh deinen {{planName}}-Plan bis zum {{deadline}} mit einem Klick um. Sonst endet der Plan am {{deadline}}, deine Credits bleiben aber auf deinem Konto.",
    introPastDue:
      "Unser Kartenzahlungsanbieter nimmt für uns keine Zahlungen mehr an, deshalb ist deine letzte Verlängerung fehlgeschlagen. Zieh deinen {{planName}}-Plan jetzt mit einem Klick um, sonst endet er und nur deine Credits bleiben auf deinem Konto.",
    introNoDate:
      "Unser Kartenzahlungsanbieter nimmt für uns keine Zahlungen mehr an, also zieh deinen {{planName}}-Plan mit einem Klick um, damit er bleibt. Sonst endet der Plan mit der bezahlten Laufzeit, deine Credits bleiben aber auf deinem Konto.",
    carry:
      "Beim Umziehen wird jetzt ein voller Monat berechnet, auch wenn du gerade erst bezahlt hast. Du verlierst nichts: Der Monat kommt nach deinem aktuellen dazu, dein Plan läuft bis zum {{newEnd}}.",
    carryYear:
      "Beim Umziehen wird jetzt ein volles Jahr berechnet, auch wenn du gerade erst bezahlt hast. Du verlierst nichts: Das Jahr kommt nach deinem aktuellen dazu, dein Plan läuft bis zum {{newEnd}}.",
    carryNoDate:
      "Beim Umziehen wird jetzt ein voller Monat berechnet, auch wenn du gerade erst bezahlt hast. Du verlierst nichts: Der Monat kommt nach deinem aktuellen dazu.",
    carryNoDateYear:
      "Beim Umziehen wird jetzt ein volles Jahr berechnet, auch wenn du gerade erst bezahlt hast. Du verlierst nichts: Das Jahr kommt nach deinem aktuellen dazu.",
    carryPastDue:
      "Beim Umziehen wird jetzt ein Monat berechnet, und ab diesem Tag läuft dein Plan einen vollen Monat.",
    carryPastDueYear:
      "Beim Umziehen wird jetzt ein Jahr berechnet, und ab diesem Tag läuft dein Plan ein volles Jahr.",
    cta: "Meinen Plan umziehen",
    methods: "Karte oder Krypto: Du wählst im nächsten Schritt.",
    reassurance:
      "Gleicher Plan, gleicher Preis. Bereits bezahlte Tage werden übernommen. Doppelt zahlst du nie, und jedes Credit auf deinem Konto ist sicher.",
    stance:
      "Eine KI, die frei antwortet, passt ihnen nicht. Uns schon. Dir auch.",
    help: "Fragen? Antworte einfach auf diese Mail. Ein Mensch liest jede einzelne.",
    signoff: "Danke, dass du hinter uns stehst,\nDein {{appName}}-Team",
  },
};
