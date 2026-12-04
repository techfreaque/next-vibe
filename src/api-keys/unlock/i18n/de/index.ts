import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "API-Zugang",
  enums: {
    unlockSource: {
      noCardPayment: "Keine Kartenzahlung",
      waitingPeriod: "Wartezeit abgelaufen",
      verified: "Ausweis geprüft",
      admin: "Admin-Konto",
      locked: "Eingeschränkt",
    },
    verificationStatus: {
      pending: "Wartet auf Prüfung",
      approved: "Freigegeben",
      rejected: "Abgelehnt",
    },
    documentType: {
      passport: "Reisepass",
      idCard: "Personalausweis",
      drivingLicence: "Führerschein",
    },
    rejectReason: {
      nameMismatch:
        "der Name stimmt nicht mit dem Namen aus der Kartenzahlung überein",
      unreadable: "das Foto ist zu unscharf oder angeschnitten",
      notAnId:
        "die Datei zeigt keinen Reisepass, Personalausweis oder Führerschein",
      expired: "das Dokument ist abgelaufen",
      other: "auf diesem Foto konnten wir es nicht bestätigen",
    },
    decision: {
      approve: "Freigeben",
      reject: "Ablehnen",
    },
  },
  errors: {
    validation: {
      title: "Eingaben prüfen",
      description: "Einige Felder fehlen oder sind ungültig.",
    },
    unauthorized: {
      title: "Bitte zuerst anmelden",
      description:
        "Melde dich an, um deinen API-Zugang zu sehen oder freizuschalten.",
    },
    server: {
      title: "Fehler auf unserer Seite",
      description:
        "Das hat nicht geklappt. Versuch es in einer Minute noch mal.",
    },
    unknown: {
      title: "Unerwarteter Fehler",
      description: "Etwas ist schiefgelaufen. Versuch es noch mal.",
    },
    network: {
      title: "Keine Verbindung",
      description: "Prüfe deine Verbindung und versuch es noch mal.",
    },
    forbidden: {
      title: "Nicht erlaubt",
      description: "Dein Konto darf das nicht.",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Wir finden dieses Konto oder diese Ausweisprüfung nicht.",
    },
    conflict: {
      title: "Gerade nicht möglich",
      description:
        "Das passt nicht zum aktuellen Stand. Lade neu und versuch es noch mal.",
    },
    unsaved: {
      title: "Ungespeicherte Änderungen",
      description: "Sende oder verwirf zuerst deine Änderungen.",
    },
  },
  status: {
    title: "API-Freischaltung",
    titleShort: "API-Freischaltung",
    description:
      "Warum deine API-Nutzung begrenzt ist, wann sie freigeschaltet wird und wie du sie per Ausweisprüfung sofort freischaltest.",
    response: {
      status: "Freischaltungsstatus",
    },
    success: {
      title: "Status geladen",
      description: "Dein API-Freischaltungsstatus ist aktuell.",
    },
    widget: {
      lockedTitle: "Deine API-Nutzung ist vorerst begrenzt",
      why: "Mit gestohlenen Karten werden über die API KI-Credits leergeräumt, und jede Rückbuchung kostet uns obendrein eine Gebühr. Deshalb schalten per Karte bezahlte Credits die volle API erst {{days}} Tage nach deiner ersten Kartenzahlung frei, oder sofort, sobald wir deinen Ausweis geprüft haben.",
      meanwhile:
        "Im Chat funktionieren deine Credits ganz normal. Über die API gehen bis zu {{cap}} Credits am Tag, genug, um deine Integration zu testen.",
      usedToday: "Heute über die API verbraucht: {{spent}} von {{cap}} Credits",
      resets: "Das Tageskontingent wird um Mitternacht UTC zurückgesetzt.",
      trusted:
        "Dazu kommen {{credits}} Credits aus Krypto-Zahlungen oder Geschenken, die die API voll nutzen kann.",
      unlocksAt:
        "Wird am {{date}} automatisch freigeschaltet (noch {{remaining}}).",
      remainingDays: "{{count}} Tage",
      remainingHours: "{{count}} Std.",
      verifyOnly:
        "Nach einer Erstattung, einem Zahlungsstreit oder einer abgelehnten Ausweisprüfung lässt sich dieses Konto nur noch mit einer freigegebenen Ausweisprüfung freischalten.",
      pending:
        "Ausweisprüfung am {{date}} gesendet. Jemand aus unserem Team prüft sie, meist innerhalb eines Werktags. Das Ergebnis bekommst du per E-Mail.",
      rejected:
        "Deine letzte Ausweisprüfung wurde abgelehnt: {{reason}}. Du kannst eine neue senden.",
      verifyCta: "Jetzt per Ausweis freischalten",
      unlockedTitle: "Voller API-Zugang",
      source: {
        noCardPayment:
          "Auf diesem Konto gibt es keine Kartenzahlung, also auch nichts freizuschalten.",
        waitingPeriod:
          "Freigeschaltet: Deine erste Kartenzahlung liegt mehr als {{days}} Tage zurück.",
        verified: "Freigeschaltet durch deine bestätigte Ausweisprüfung.",
        admin: "Admin-Konto: nie begrenzt.",
      },
      loading: "API-Status wird geladen…",
    },
  },
  submit: {
    title: "API per Ausweisprüfung freischalten",
    titleShort: "Ausweisprüfung",
    description:
      "Sende ein Foto deines Reisepasses, Personalausweises oder Führerscheins. Wir gleichen den Namen mit dem aus deiner Kartenzahlung ab und schalten die API frei.",
    intro:
      "Sende ein Foto deines Reisepasses, Personalausweises oder Führerscheins. Wir gleichen den Namen mit dem aus deiner Kartenzahlung ab. Stimmen beide überein, ist die volle API sofort frei.",
    privacy: {
      title: "Was mit deinem Foto passiert",
      manual:
        "Ein Mensch aus unserem Team prüft es von Hand. Kein automatischer Gesichtsabgleich, kein externer Ausweisdienst.",
      noStorage:
        "Das Foto landet nie in unserer App oder Datenbank. Es liegt nur in unserem Prüfpostfach, bis wir entschieden haben.",
      deletion:
        "Sobald wir entschieden haben, löschen wir es, egal ob freigegeben oder nicht. Wir behalten nur die Entscheidung und ihr Datum.",
      redact:
        "Die Ausweisnummer darfst du schwärzen. Lesbar sein müssen nur dein Name und dein Foto.",
    },
    fields: {
      documentType: {
        label: "Dokument",
        description: "Welches Dokument auf dem Foto zu sehen ist.",
      },
      document: {
        label: "Foto des Dokuments",
        description:
          "JPG, PNG, WebP, HEIC oder PDF, bis 8 MB. Die Seite mit deinem Namen und Foto.",
        validation: {
          required: "Füge ein Foto deines Dokuments hinzu.",
          tooLarge: "Die Datei ist größer als 8 MB.",
        },
      },
      selfie: {
        label: "Selfie mit dem Dokument in der Hand (optional)",
        description:
          "Beschleunigt die Prüfung. Am Handy kannst du es direkt hier mit der Kamera aufnehmen.",
      },
      consent: {
        label:
          "Ich bin einverstanden, dass unbottled.ai dieses Dokument prüft, um meinen API-Zugang freizuschalten, und es nach der Entscheidung löscht.",
        description:
          "Pflichtfeld. Ohne deine Zustimmung dürfen wir das Dokument nicht ansehen.",
        validation: {
          required: "Setz den Haken, damit wir das Dokument prüfen dürfen.",
        },
      },
    },
    response: {
      verificationId: "Ausweisprüfung",
      status: "Status",
    },
    backButton: "Zurück",
    submitButton: {
      label: "Zur Prüfung senden",
      loading: "Wird gesendet…",
    },
    success: {
      title: "Ausweisprüfung gesendet",
      description:
        "Jemand aus unserem Team prüft sie, meist innerhalb eines Werktags. Das Ergebnis bekommst du per E-Mail.",
    },
    done: "Angekommen. Wir prüfen von Hand, meist innerhalb eines Werktags, und schicken dir das Ergebnis per E-Mail. Dein Foto löschen wir, sobald wir entschieden haben.",
    errors: {
      alreadyUnlocked:
        "Dein API-Zugang ist schon freigeschaltet. Keine Ausweisprüfung nötig.",
      alreadyPending:
        "Du hast bereits eine Ausweisprüfung gesendet. Warte das Ergebnis ab, bevor du eine neue schickst.",
      badDocument:
        "Diese Datei können wir nicht lesen. Sende ein JPG, PNG, WebP, HEIC oder PDF bis 8 MB.",
      badSelfie:
        "Das Selfie können wir nicht lesen. Sende ein JPG, PNG, WebP oder HEIC bis 8 MB.",
      mailFailed:
        "Wir konnten deine Ausweisprüfung nicht zur Prüfung weiterleiten. Nichts wurde gespeichert. Versuch es in ein paar Minuten noch mal.",
    },
  },
  review: {
    list: {
      title: "Offene Ausweisprüfungen",
      titleShort: "Ausweisprüfungen",
      description:
        "Ausweisprüfungen von Kartenkäufern, die die volle API schon vor Ende der Wartezeit wollen. Die Bilder liegen in der Prüf-Mail.",
      response: {
        pending: "Wartet auf Entscheidung",
      },
      success: {
        title: "Liste geladen",
        description: "Diese Ausweisprüfungen warten auf eine Entscheidung.",
      },
      widget: {
        empty: "Keine offenen Ausweisprüfungen.",
        submitted: "Gesendet: {{date}}",
        selfie: "Selfie angehängt",
        sameDocument: "Identische Datei von anderen Konten: {{count}}",
        approve: "Freigeben",
        reject: "Ablehnen",
      },
    },
    decide: {
      title: "Über Ausweisprüfung entscheiden",
      titleShort: "Entscheiden",
      description:
        "Ausweisprüfung freigeben oder ablehnen. Direkt danach wird die Prüf-Mail mit den Bildern gelöscht.",
      fields: {
        verificationId: {
          label: "Ausweisprüfung",
          description: "Die ID aus dem Betreff der Prüf-Mail.",
        },
        decision: {
          label: "Entscheidung",
          description: "Freigeben schaltet die API sofort frei.",
        },
        rejectReason: {
          label: "Grund (bei Ablehnung)",
          description: "Steht für den Nutzer in der Ergebnis-Mail.",
        },
      },
      response: {
        status: "Status",
        decidedAt: "Entschieden am",
        documentDeleted: "Prüf-Mail gelöscht",
      },
      backButton: "Zurück",
      submitButton: {
        label: "Entscheidung speichern",
        loading: "Wird gespeichert…",
      },
      success: {
        title: "Entscheidung gespeichert",
        description: "Der Nutzer bekommt eine E-Mail mit dem Ergebnis.",
      },
      widget: {
        deleted: "Die Prüf-Mail mit den Bildern ist gelöscht.",
        notDeleted:
          "Die Prüf-Mail ließ sich nicht löschen. Lösch sie jetzt von Hand im Postfach.",
      },
      errors: {
        reasonRequired: "Wähle einen Grund für die Ablehnung.",
        notPending:
          "Diese Ausweisprüfung gibt es nicht, oder sie ist schon entschieden.",
      },
    },
  },
  mail: {
    approved: {
      subject: "Dein API-Zugang ist freigeschaltet",
      greeting: "Hallo {{name}},",
      body: "wir haben deinen Ausweis geprüft. Dein API-Zugang ist freigeschaltet: kein Tageslimit mehr, deine Credits gelten jetzt voll für die API.",
    },
    rejected: {
      subject: "Deine Ausweisprüfung hat nicht geklappt",
      greeting: "Hallo {{name}},",
      body: "wir konnten deine Ausweisprüfung nicht freigeben: {{reason}}.",
      next: "Ein neues Foto kannst du auf deiner Seite mit den API-Schlüsseln senden. Im Chat funktionieren deine Credits weiter, und die API behält ihr Tageskontingent.",
    },
    deleted:
      "Das Foto deines Dokuments haben wir nach dieser Entscheidung gelöscht.",
    link: "Deine API-Schlüssel: {{url}}",
  },
};
