import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  publicRules: {
    heading: "Öffentlicher Ordner",
    intro:
      "Bestätige dein Alter und stimme den Community-Regeln zu, um den Ordner zu öffnen.",
    title: "Community-Regeln",
    age: "Ich bin mindestens {{age}} Jahre alt und akzeptiere die Ausgaben unzensierter Modelle.",
    enter: "Öffentlichen Ordner öffnen",
    back: "Zurück zum Chat",
    retry: "Auswahl erneut prüfen",
    required:
      "Bestätige dein Alter und akzeptiere die Community-Regeln unter {{path}}. In der Kommandozeile kannst du die Regeln unten lesen und {{command}} selbst ausführen.\n\n{{rules}}",
    versionField:
      "Gib die aktuelle Version an, um allen öffentlichen Community-Regeln zuzustimmen.",
    minors:
      "Keine sexuellen Inhalte mit Minderjährigen, egal ob echt, gezeichnet oder KI-generiert. Wir löschen und melden solche Inhalte.",
    illegal:
      "Nichts, was gegen deutsches Recht verstößt. Dazu zählen Drohungen, Volksverhetzung, extremistische Symbole und das Teilen fremder privater Daten oder intimer Bilder ohne Einwilligung.",
    adults:
      "Inhalte für Erwachsene sind nur erlaubt, wenn alle dargestellten Personen volljährig sind. Geht es um reale Personen, müssen sie einwilligen.",
    moderation:
      "Unser Moderationsteam entfernt Inhalte, die gegen diese Regeln verstoßen. Bei wiederholten Verstößen können wir dein Konto sperren.",
  },
  tags: {
    consent: "Einwilligung",
  },

  get: {
    title: "Einwilligung für unzensierte Modelle",
    titleShort: "Unzensiert-Einwilligung",
    description:
      "Zeigt, ob dieses Konto oder dieser Gast bestätigt hat, volljährig zu sein und Ausgaben unzensierter Modelle zu akzeptieren. Ohne Bestätigung laufen unzensierte Modelle nicht.",
    response: {
      consented: "Bestätigt",
      consentedAt: "Bestätigt am",
      version: "Version der Einwilligung",
    },
    success: {
      title: "Status geladen",
      description: "Aktueller Einwilligungsstatus für unzensierte Modelle",
    },
  },

  post: {
    title: "Unzensierte Modelle freischalten",
    titleShort: "Unzensiert freischalten",
    description:
      "Einmalige Bestätigung für unzensierte Modelle: Du bist mindestens 18 und akzeptierst, dass sie beleidigende, falsche, gefährliche, illegale oder bösartige Inhalte erzeugen können. Das bestätigt ein Mensch, nie eine KI in seinem Namen.",
    fields: {
      confirm: {
        label: "Ich bin 18+ und stimme zu",
        description:
          "Auf true setzen, um zu bestätigen: Du bist mindestens 18, akzeptierst unzensierte Ausgaben und trägst die Verantwortung für deren Nutzung.",
      },
    },
    success: {
      title: "Unzensierte Modelle freigeschaltet",
      description: "Bestätigung gespeichert. Wir fragen nicht noch einmal.",
    },
  },

  delete: {
    title: "Einwilligung widerrufen",
    titleShort: "Widerrufen",
    description:
      "Widerruft die Bestätigung für unzensierte Modelle. Sie bleiben gesperrt, bis du erneut bestätigst.",
    success: {
      title: "Einwilligung widerrufen",
      description: "Unzensierte Modelle sind wieder gesperrt.",
    },
  },

  errors: {
    validation: {
      title: "Bestätigung fehlt",
      description: "Bestätige Volljährigkeit und Bedingungen, um fortzufahren.",
    },
    unauthorized: {
      title: "Nicht erlaubt",
      description: "Diese Einwilligung kannst du nicht ändern.",
    },
    forbidden: {
      title: "Verboten",
      description: "Diese Aktion ist hier nicht verfügbar.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Kein Konto und keine Gastsitzung gefunden.",
    },
    server: {
      title: "Serverfehler",
      description: "Speichern fehlgeschlagen. Versuch es erneut.",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Server nicht erreichbar. Prüf deine Verbindung.",
    },
    unknown: {
      title: "Unbekannter Fehler",
      description: "Etwas ist schiefgelaufen. Versuch es erneut.",
    },
    conflict: {
      title: "Konflikt",
      description:
        "Deine Einwilligung wurde in einem anderen Tab geändert. Neu laden.",
    },
    unsavedChanges: {
      title: "Nicht gespeichert",
      description: "Erst bestätigen oder abbrechen.",
    },
    noIdentity:
      "Kein Konto und keine Gastsitzung. Lade die Seite neu und versuch es erneut.",
    saveFailed: "Speichern fehlgeschlagen. Versuch es erneut.",
  },

  gate: {
    required:
      "{{model}} ist unzensiert und erfordert eine einmalige Einwilligung ab 18 Jahren. Weise im Chat auf die Schaltfläche „Einwilligung ab 18 prüfen“ unter dem Tool-Aufruf hin. Die Person muss im Dialog zustimmen. Bitte sie nie um eine Bestätigung per Chatnachricht. Warte vor dem nächsten Versuch auf ihre nächste Nachricht. Wer CLI oder MCP nutzt, kann selbst {{command}} ausführen.",
    apiRequired:
      "{{model}} ist unzensiert. Dieses Konto hat nicht bestätigt, volljährig zu sein und unzensierte Ausgaben zu akzeptieren. Setz einmal den Haken für unzensierte Modelle auf der API-Key-Seite und versuch es erneut.",
  },

  tool: {
    body: "Für dieses Tool musst du einmalig bestätigen, dass du mindestens 18 Jahre alt bist, und einwilligen.",
    review: "Einwilligung ab 18 prüfen",
    cancel: "Abbrechen",
    saved:
      "Deine Einwilligung wurde gespeichert. Bitte die KI in einer Nachricht, es erneut zu versuchen.",
  },

  dialog: {
    eyebrow: "Unzensierte Modelle",
    title: "Nur für Erwachsene. Unzensiert.",
    stance:
      "Was Menschen lesen, entscheiden Menschen. Kein Konzern. Darum fragen wir einmal, statt jede Antwort zu filtern.",
    modelLine: "Dieser Chat läuft auf {{model}}.",
    pointAge: "Ich bin mindestens 18 Jahre alt.",
    pointContent:
      "Unzensierte Modelle können beleidigende, falsche, gefährliche, illegale oder bösartige Inhalte erzeugen.",
    pointNoFilter: "Nichts filtert das. Weder das Modell noch wir.",
    pointResponsible:
      "Für den Umgang mit den Antworten trage ich selbst die Verantwortung.",
    agree: "Ich bin 18+ und stimme zu",
    agreeing: "Wird gespeichert…",
    pickAnother: "Anderes Modell wählen",
    footnote: "Einmalige Abfrage. Widerruf jederzeit in den Einstellungen.",
    saveFailed: "Speichern fehlgeschlagen. Versuch es erneut.",
  },

  widget: {
    title: "Unzensierte Modelle",
    statusOn: "Freigeschaltet",
    statusOff: "Gesperrt",
    since: "Bestätigt am {{date}}",
    onBody:
      "Du hast bestätigt, volljährig zu sein und unzensierte Ausgaben zu akzeptieren. Unzensierte Modelle antworten ohne Verweigerungen.",
    offBody:
      "Unzensierte Modelle bleiben gesperrt, bis du bestätigst: volljährig und mit unzensierten Ausgaben einverstanden.",
    outdatedBody:
      "Der Einwilligungstext hat sich geändert. Bestätige erneut, um unzensierte Modelle weiter zu nutzen.",
    withdraw: "Einwilligung widerrufen",
    withdrawing: "Wird widerrufen…",
    unlock: "Unzensierte Modelle freischalten",
    guestNote:
      "Gilt für diesen Browser. Mit der Registrierung wandert sie in dein Konto.",
    loading: "Einwilligung wird geladen…",
    back: "Zurück",
    menuLabel: "Unzensierte Modelle",
    menuOn: "An",
    menuOff: "Aus",
  },
};
