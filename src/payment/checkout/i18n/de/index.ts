import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  guardianConsent:
    "Bist du unter 18, brauchst du für Käufe und Abos die Zustimmung deiner Eltern oder eines anderen gesetzlichen Vertreters.",
  // Main checkout titles and descriptions
  title: "Abonnement-Checkout erstellen",
  titleShort: "Kasse",
  description: "Eine Stripe-Checkout-Sitzung für Abonnements erstellen",
  category: "Abonnement",

  // Tags
  tags: {
    subscription: "abonnement",
    checkout: "checkout",
    stripe: "stripe",
  },

  // Form configuration
  form: {
    title: "Checkout-Konfiguration",
    description: "Checkout-Sitzungsparameter konfigurieren",
    fields: {
      planId: {
        label: "Abo",
        description: "Abo auswählen",
        placeholder: "Abo auswählen",
      },
      billingInterval: {
        label: "Abrechnungsintervall",
        description: "Abrechnungshäufigkeit auswählen",
        placeholder: "Abrechnungsintervall auswählen",
      },
      payOnce: {
        label: "Einmal für 30 Tage zahlen",
        description:
          "UPI, nur in Indien. Eine Zahlung deckt 30 Tage zum Monatspreis und verlängert sich nie.",
      },
      prefillPaymentEmail: {
        label: "E-Mail auf der Zahlungsseite vorausfüllen",
        description:
          "Nur für Krypto und Kartenzahlung über NOWPayments. Wir geben deine bestätigte E-Mail-Adresse an ChangeNOW weiter, den Betreiber dieser Zahlungsseite, damit du sie nicht abtippen musst. Ausgeschaltet bleibt das Feld leer.",
      },
      provider: {
        label: "Zahlungsanbieter",
        description: "Wähle aus, wie du bezahlen willst",
        placeholder: "Zahlungsanbieter auswählen",
      },
      metadata: {
        label: "Metadaten",
        description: "Zusätzliche Metadaten für die Checkout-Sitzung",
        placeholder: "Metadaten als JSON eingeben",
      },
    },
  },

  // Response fields
  response: {
    success: "Checkout-Sitzung erfolgreich erstellt",
    sessionId: "Stripe-Sitzungs-ID",
    checkoutUrl: "Checkout-URL",
    message: "Statusmeldung",
  },

  // Error types
  errors: {
    validation: {
      title: "Validierungsfehler",
      description: "Ungültige Anfrageparameter",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Netzwerkverbindungsfehler",
    },
    unauthorized: {
      title: "Nicht autorisiert",
      description: "Authentifizierung erforderlich",
    },
    forbidden: {
      title: "Verboten",
      description: "Zugriff verboten",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Ressource nicht gefunden",
    },
    serverError: {
      title: "Serverfehler",
      description: "Interner Serverfehler aufgetreten",
    },
    unknown: {
      title: "Unbekannter Fehler",
      description: "Ein unbekannter Fehler ist aufgetreten",
    },
    unsavedChanges: {
      title: "Nicht gespeicherte Änderungen",
      description: "Du hast deine Änderungen noch nicht gespeichert",
    },
    conflict: {
      title: "Konflikt",
      description: "Datenkonflikt aufgetreten",
    },
  },

  // Success types
  success: {
    title: "Erfolg",
    description: "Checkout-Sitzung erfolgreich erstellt",
  },

  // POST endpoint specific translations
  post: {
    title: "Checkout-Sitzung erstellen",
    description: "Eine neue Abonnement-Checkout-Sitzung erstellen",
    form: {
      title: "Checkout-Sitzungs-Konfiguration",
      description: "Checkout-Sitzungsparameter konfigurieren",
    },
    response: {
      title: "Checkout-Antwort",
      description: "Checkout-Sitzungsantwortdaten",
    },
    errors: {
      planUnknown:
        "Wir konnten dein aktuelles Abo nicht lesen und haben deshalb keine Zahlung geöffnet. Es wurde nichts abgebucht. Versuch es gleich noch einmal.",
      alreadySubscribed: {
        detail: "Du hast bereits ein aktives Abonnement (Benutzer {{userId}})",
        title: "Bereits abonniert",
        description: "Du hast bereits ein aktives Abo",
      },
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Checkout-Parameter",
        reason: {
          yearlyNotAvailable:
            "Jährliche Abrechnung gibt es nur für das Abo {{plan}}. Wähle monatlich.",
        },
      },
      network: {
        title: "Netzwerkfehler",
        description: "Netzwerkverbindungsfehler",
      },
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Authentifizierung erforderlich",
      },
      forbidden: {
        title: "Verboten",
        description: "Zugriff verboten",
      },
      notFound: {
        detail: "Kein Konto für Benutzer {{userId}} gefunden",
        title: "Nicht gefunden",
        description: "Checkout-Sitzung nicht gefunden",
      },
      server: {
        detail: "Bezahlvorgang konnte nicht gestartet werden: {{error}}",
        title: "Serverfehler",
        description: "Interner Serverfehler aufgetreten",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unbekannter Fehler ist aufgetreten",
      },
      unsavedChanges: {
        title: "Nicht gespeicherte Änderungen",
        description: "Du hast deine Änderungen noch nicht gespeichert",
      },
      conflict: {
        title: "Konflikt",
        description: "Datenkonflikt aufgetreten",
      },
    },
    success: {
      title: "Erfolg",
      description: "Checkout-Sitzung erfolgreich erstellt",
    },
  },

  // General error message
  error: "Ein Fehler ist beim Checkout aufgetreten",
  errorDetail: "Checkout fehlgeschlagen: {{error}}",

  // Subscription plan labels
  plans: {
    starter: {
      title: "Starter",
    },
    plus: {
      title: "Plus",
    },
    pro: {
      title: "Pro",
    },
    ultra: {
      title: "Ultra",
    },
  },

  enums: {
    paymentProvider: {
      stripe: "Stripe",
      nowpayments: "NowPayments",
      whop: "Whop",
    },
  },

  // Billing interval labels
  billing: {
    monthly: "Monatlich",
    yearly: "Jährlich",
  },
  partialCrypto: {
    shortfall: "Es fehlen {{shortfall}} {{currency}}.",
    proportional: "{{credits}} von {{fullCredits}} Credits gutgeschrieben.",
    scheduled:
      "{{credits}} von {{fullCredits}} Credits sind für den Beginn des bezahlten Zeitraums vorgesehen.",
    active:
      "Dein Abo wurde für den regulären Abrechnungszeitraum aktiviert. Die nächste Verlängerung kostet den vollen Preis.",
    remainderHelp: "Restbetrag mit dem Support klären",
    credited: "{{credits}} Credits gutgeschrieben.",
    title: "Kryptozahlung nicht vollständig",
    checkTitle: "Kryptozahlung prüfen",
    reference: "NOWPayments-Referenz {{paymentId}}.",
    amounts: "{{received}} von {{expected}} {{currency}} erhalten.",
    body: "Für diese Zahlungen wurden noch keine Credits gutgeschrieben. Kontaktiere den Support, bevor du weiteres Geld sendest.",
    checkBody:
      "Die Aktualisierung kann einen Moment dauern. Lade diese Seite neu, um den Status zu prüfen, oder kontaktiere den Support, bevor du weiteres Geld sendest.",
    support: "Support kontaktieren",
    sendExact:
      "Bei Kryptozahlungen muss der beim Bezahlen angezeigte Betrag vollständig bei NOWPayments ankommen. Wenn deine Wallet oder Börse eine Auszahlungsgebühr abzieht, rechne sie zum Sendebetrag hinzu.",
  },
  availability: {
    purchaseDeclined:
      "Diese Bestellung kann nicht per Karte bezahlt werden. Wende dich über dein Konto an den Support.",
    purchaseDeclinedCrypto:
      "Diese Bestellung kann nicht per Karte bezahlt werden. Wenn dir beim Bezahlen Krypto angeboten wird, kannst du diese Option wählen. Du kannst dich auch über dein Konto an den Support wenden.",
    purchaseDeclinedForNow:
      "Kartenzahlung ist gerade nicht möglich. Es wurde nichts abgebucht. Versuche es in {{minutes}} Minuten noch einmal mit Karte.",
    upiLabel: "UPI",
    upiDescription:
      "Einmal zahlen, {{days}} Tage nutzen. Verlängert sich nicht von selbst. Du zahlst in Rupien zum Wechselkurs von Whop.",
    upiUnavailable:
      "UPI gibt es nur in Indien und nur zum Monatspreis. Wähle eine andere Zahlungsart.",
    cardRenewsDescription:
      "Visa, Mastercard und mehr. Verlängert sich monatlich, bis du kündigst.",
    whopCardLabel: "Karte",
    whopCardDescription:
      "Visa, Mastercard und mehr. Sicherer Checkout über Whop.",
    cardPaused:
      "Kartenzahlung ist gerade pausiert. Krypto funktioniert sofort.",
    cardPausedError:
      "Kartenzahlung ist gerade pausiert. Wähle Krypto, um den Kauf abzuschließen.",
    cardBlocked:
      "Kartenzahlungen sind für dieses Konto zum Schutz vor Betrug mit gestohlenen Karten deaktiviert. Du kannst weiterhin mit Krypto bezahlen.",
    cardBlockedNoCrypto:
      "Kartenzahlungen sind für dieses Konto zum Schutz vor Betrug mit gestohlenen Karten deaktiviert.",
    cardBlockedAppeal: "Einspruch einlegen",
    prefillEmail:
      "Meine E-Mail auf der Zahlungsseite eintragen (geht an ChangeNOW)",
    continueToPayment: "Weiter zur Zahlung",
    nowpaymentsCardLabel: "Karte oder Krypto (NOWPayments)",
    nowpaymentsCardDescription:
      "Visa, Mastercard, Apple Pay, Google Pay oder Bitcoin, Ethereum u.v.m.",
    cryptoAmountBelowMinimum:
      "Der Betrag liegt unter dem Krypto-Minimum. Nimm ein Paket mehr oder ein größeres Abo.",
    providerFailedError:
      "Die Kartenzahlung antwortet gerade nicht. Versuch es in einer Minute erneut oder zahl mit Krypto.",
    cryptoFailedError:
      "Die Krypto-Zahlung antwortet gerade nicht. Versuch es in einer Minute erneut.",
  },
  processing: {
    bankAlreadyPending:
      "Für diesen Kauf läuft bereits eine Lastschrift. Warte, bis die Zahlung abgeschlossen ist, bevor du es erneut versuchst.",
    failed:
      "Die Zahlung ist nicht durchgegangen. Du kannst eine andere Zahlungsart wählen.",
    title: "Zahlung wird verarbeitet",
    bank: "Eine Lastschrift dauert meist 2 bis 5 Werktage. Bei manchen Banken dauert es länger.",
    delayed:
      "Dein Zahlungsanbieter verarbeitet die Zahlung noch. Das kann mehrere Werktage dauern.",
    plan: "Dein Abo startet automatisch, sobald die Zahlung bestätigt ist.",
    credits:
      "Sobald die Zahlung bestätigt ist, schreiben wir dir die Credits automatisch gut.",
    switchCard: "Jetzt mit Karte zahlen",
    switchHelp:
      "Falls beide Zahlungen durchgehen, erstatten wir dir eine davon.",
    switchError:
      "Die Kartenzahlung ließ sich nicht öffnen. Versuch es erneut oder warte auf die Bestätigung deiner Zahlung.",
  },
  retry: {
    pendingItem: "{{item}}: noch nicht bezahlt",
    failedItem: "{{item}}: Zahlung nicht durchgegangen",
    failedTitle: "Deine Zahlung ist nicht durchgegangen",
    pendingTitle: "Dein Checkout ist nicht abgeschlossen",
    nothingCharged: "Es wurde nichts abgebucht.",
    confirmingTitle: "Zahlung wird bestätigt",
    confirmingBody: "Das dauert nur ein paar Sekunden.",
    confirmingSlow:
      "Die Bestätigung läuft noch. Sobald sie durch ist, bekommst du eine E-Mail.",
    idCheck: "ID-Prüfung anfragen",
    pendingBody: "Mach dort weiter, wo du aufgehört hast, oder zahl anders.",
    reason: {
      funds: "Laut deiner Bank ist die Karte nicht ausreichend gedeckt.",
      bankDeclined: "Deine Bank hat die Zahlung abgelehnt.",
      notAllowed:
        "Deine Karte sperrt diese Art von Kauf. Online- oder Auslandszahlungen sind in der Banking-App oft ausgeschaltet.",
      security:
        "Deine Bank hat die Zahlung zur Sicherheit gestoppt. Gib sie in deiner Banking-App frei oder nimm eine andere Karte.",
      cardDetails:
        "Die Kartendaten wurden nicht akzeptiert. Prüf Nummer, Ablaufdatum und CVC.",
      other: "Die Zahlung wurde abgelehnt.",
      verificationFailed:
        "Die Bestätigung bei deiner Bank wurde nicht abgeschlossen.",
      verificationExpired:
        "Die Zeit für die Bestätigung bei deiner Bank ist abgelaufen.",
      reviewVoided: "Unsere Sicherheitsprüfung hat diese Zahlung gestoppt.",
    },
    resumeCheckout: "Zurück zur Kasse",
    resumeCheckoutHint:
      "Deine Auswahl bleibt erhalten. An der Kasse siehst du die verfügbaren Zahlungsarten.",
    retryCard: "Erneut mit Karte zahlen",
    retryCardHint: "Eine andere Karte geht auf derselben Seite.",
    payCrypto: "Mit Krypto zahlen",
    payCryptoHint:
      "Bitcoin, USDT, Ethereum und über 100 weitere Coins. Ohne Bank dazwischen.",
    packMethods:
      "Karte klappt nicht? Auf derselben Bezahlseite gehen auch Apple Pay, Google Pay und in manchen Ländern SEPA-Lastschrift.",
    planMethods:
      "Abos verlängern sich jede Periode, deshalb brauchen sie Karte oder Krypto.",
    seePlans: "Abos ansehen",
    seePacks: "Credits kaufen",
    dismiss: "Später",
    opening: "Checkout wird geöffnet",
  },
};
