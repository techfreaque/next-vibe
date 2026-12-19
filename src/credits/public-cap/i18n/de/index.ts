import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    publicCap: "public-cap",
    admin: "admin",
  },
  get: {
    perDayUnit: "Credits/Tag",
    lead: "Besucher",
    ip: "IP-Adresse",
    globalCap: "Tageslimit erreicht",
    leadCap: "Besucherlimit erreicht",
    ipCap: "IP-Limit erreicht",
    singleRequest: "Anfrage zu teuer",
    taper: "Drosselung: leichteres Modell angeboten",
    highDemandCap: "Nachfragelimit (alt)",
    tierLimit: "Tageslimit der Nutzerstufe erreicht",
    slotFull: "Stundenkontingent voll",
    stagePrompt: "Stunde ausgelastet: Hinweise aktiv",
    stageLimited: "Stunde ausgelastet: Tageslimits aktiv",
    stageSlotFull: "Stundenkontingent aufgebraucht",
    slotStepFull: "Stundenanteil aufgebraucht",
    slotReopenWait: "Wartet auf eigene Startminute",
    newcomerOnly: "Reserve für Erstnutzer",
    failClosed: "Blockiert, Limitprüfung fehlgeschlagen",
    poolReserved: "Credits reserviert",
    threshold50: "50 % des Limits verbraucht (alt)",
    threshold80: "80 % des Limits verbraucht",
    threshold100: "Limit ausgeschöpft",
    other: "Sonstiges",
    changeCap: "Limit ändern",
    limits: "Limits",
    capHint: "Gilt gemeinsam für alle Besucher ohne bezahlten Tarif",
    usedOfCap: "{{used}} von {{cap}} verbraucht",
    exceededHint: "Kostenlose Besucher sind bis zum täglichen Reset gesperrt.",
    resetAt: "Zuletzt zurückgesetzt {{time}}",
    title: "Öffentliches Gratis-Tageslimit abrufen",
    titleShort: "Gratis-Limit",
    description: "Heutige globale Gratis-Guthaben-Ausgaben und Limit anzeigen",
    container: {
      title: "Öffentliches Gratis-Tageslimit",
      description: "Globales Tageslimit für nicht zahlende Nutzer",
    },
    spendToday: {
      content: "Heute ausgegeben",
    },
    capAmount: {
      content: "Tageslimit",
    },
    remainingToday: {
      content: "Heute verbleibend",
    },
    percentUsed: {
      content: "genutzt",
    },
    lastResetAt: {
      content: "Letzter Reset",
    },
    capExceeded: {
      content: "Limit überschritten",
    },
    perLeadCap: { content: "Limit pro Lead" },
    perIpCap: { content: "Limit pro IP" },
    stage: { content: "Stufe dieser Stunde" },
    slotHourUtc: { content: "Stunde (UTC)" },
    slotBudget: { content: "Stundenbudget" },
    slotCarryOver: { content: "Übertrag" },
    slotAvailable: { content: "Diese Stunde verfügbar" },
    slotSpend: { content: "Diese Stunde verbraucht" },
    slotPressurePercent: { content: "Auslastung der Stunde" },
    nextSlotAt: { content: "Nächste Stunde" },
    slotReleased: { content: "Bisher freigegeben" },
    slotReleaseStep: { content: "Freigabeschritt" },
    nextReleaseAt: { content: "Nächste Freigabe" },
    stageSwitchedAt: { content: "Stufe seit" },
    stageThresholds: { content: "Schwellen der Stufen" },
    tierDailyLimits: { content: "Tageslimits je Nutzerstufe" },
    funnel: { content: "Conversion je Stufe (letzte 7 Tage)" },
    stages: {
      normal: "Normal",
      prompt: "Ausgelastet: Hinweise",
      limited: "Ausgelastet: Tageslimits",
      slotFull: "Stunde voll",
      exhausted: "Tag aufgebraucht",
    },
    slotTitle: "Stunde {{from}} bis {{to}}",
    slotUsed: "{{spend}} von {{available}} ({{percent}} %)",
    slotSplit: "Budget {{budget}} + Übertrag {{carry}}",
    slotRelease:
      "Anteil {{step}} von {{steps}}: {{released}} freigegeben, nächste Freigabe {{time}}",
    stageHint:
      "Hinweise ab {{prompt}} %, Tageslimits ab {{limited}} %, Pause ab {{full}} %",
    phaseSwitchedAt: "Stufe seit {{time}}",
    tierLimitsHint:
      "Tageslimits bei Auslastung: Gast {{guest}}, Konto {{account}}, Newsletter {{newsletter}}",
    funnelCols: {
      stage: "Stufe",
      visitors: "Besucher",
      clicked: "Geklickt",
      dismissed: "Geschlossen",
      notify: "Mail-Anfragen (versendet)",
      signups: "Registrierungen",
      newsletter: "Newsletter",
      checkouts: "Checkouts",
    },
    funnelHint:
      "Besucher, die in dieser Stufe einen Hinweis oder eine Karte gesehen haben. Conversions zählen nur, wenn der Schritt nach dem ersten Hinweis kam.",
    topSpenders: { content: "Größte Gratis-Nutzer heute" },
    recentEvents: { content: "Letzte Limit-Ereignisse" },
    noData: "Heute noch nichts.",
    success: {
      title: "Limit-Status abgerufen",
      description: "Status des Gratis-Tageslimits erfolgreich abgerufen",
    },
    errors: {
      validation: {
        title: "Validierungsfehler",
        description: "Ungültige Anfrageparameter",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Netzwerkverbindung fehlgeschlagen",
      },
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Authentifizierung erforderlich",
      },
      forbidden: {
        title: "Verboten",
        description: "Admin-Zugriff erforderlich",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Limit-Konfiguration nicht gefunden",
      },
      server: {
        title: "Serverfehler",
        description: "Limit-Status konnte nicht abgerufen werden",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      unsavedChanges: {
        title: "Nicht gespeicherte Änderungen",
        description: "Sie haben nicht gespeicherte Änderungen",
      },
      conflict: {
        title: "Konflikt",
        description: "Ressourcenkonflikt aufgetreten",
      },
    },
  },
  settings: {
    pacing: "Budgetverteilung",
    alerts: "E-Mail-Warnungen",
    hourlyWeights: "Stundengewichte (UTC)",
    promptPercent: "Hinweise ab (%)",
    limitedPercent: "Stufenlimits ab (%)",
    slotFullPercent: "Gratisnutzung pausieren ab (%)",
    guestDailyLimit: "Gast (Credits/Tag)",
    accountDailyLimit: "Konto (Credits/Tag)",
    newsletterDailyLimit: "Newsletter (Credits/Tag)",
    exhaustedPercent: "Erschöpft bei Restanteil (%)",
    taperStartPercent: "Drosselung ab Tagesverbrauch (%)",
    taperRequestPercent: "Je Anfrage bei Drosselung (% vom Rest)",
    taperMinCredits: "Kleinste Drosselgrenze (Credits)",
    dailyThresholds: "Schwellen für Tageswarnungen (%)",
    hourlyAlertEnabled: "E-Mail bei ausgeschöpftem Stundenbudget",
    hourlyDigestHours: "Stunden zwischen Zusammenfassungen",
    pool: "Gemeinsamer Pool und Drosselung",
    weightsHint:
      "Die Gewichte werden auf 100 % normiert. Jede Stunde zeigt den effektiven Anteil und die Credits vor dem Übertrag.",
    weightsError: "Mindestens ein Stundengewicht muss größer als null sein.",
    weightRange: "24 Gewichte zwischen 0 und 100 eingeben.",
    stageError:
      "Die Hinweisschwelle muss unter der Stufenschwelle liegen. Diese darf höchstens so hoch sein wie die Pausenschwelle.",
    hourPreview: "{{percent}} % · {{credits}} Credits",
    dailyThresholdHint:
      "Ganze Prozentwerte durch Kommas trennen. Leer lassen, um Tageswarnungen abzuschalten.",
    dailyThresholdError: "Ganze Prozentwerte von 1 bis 100 eingeben.",
    reset: "Auf Standardwerte zurücksetzen",
    resetHint: "Speichern, um die Standardwerte anzuwenden.",
    saved: "Gratislimit-Einstellungen gespeichert",
  },
  post: {
    perDayUnit: "Credits pro Tag",
    back: "Zurück",
    decrease: "Um 100 senken",
    increase: "Um 100 erhöhen",
    title: "Öffentliches Gratis-Tageslimit aktualisieren",
    titleShort: "Limit ändern",
    description: "Globales Tageslimit für nicht zahlende Nutzer aktualisieren",
    capAmount: {
      label: "Tageslimit (Credits)",
      description:
        "Maximale Credits, die nicht zahlende Nutzer täglich gemeinsam ausgeben können",
      placeholder: "z.B. 500",
    },
    perLeadCap: {
      label: "Tageslimit pro Lead (Credits)",
      description:
        "Maximale Gratis-Credits, die ein Gast pro Tag verbrauchen darf",
      placeholder: "z.B. 20",
    },
    perIpCap: {
      label: "Tageslimit pro IP (Credits)",
      description:
        "Maximale Gratis-Credits, die eine IP pro Tag verbrauchen darf",
      placeholder: "z.B. 40",
    },
    message: {
      content: "Ergebnis",
    },
    success: {
      title: "Limit aktualisiert",
      description: "Tageslimit erfolgreich aktualisiert",
    },
    errors: {
      validation: {
        title: "Validierungsfehler",
        description:
          "Jedes Limit muss über 0 und unter 10 Milliarden Credits liegen.",
      },
      network: {
        title: "Netzwerkfehler",
        description: "Netzwerkverbindung fehlgeschlagen",
      },
      unauthorized: {
        title: "Nicht autorisiert",
        description: "Authentifizierung erforderlich",
      },
      forbidden: {
        title: "Verboten",
        description: "Admin-Zugriff erforderlich",
      },
      notFound: {
        title: "Nicht gefunden",
        description: "Limit-Konfiguration nicht gefunden",
      },
      server: {
        title: "Serverfehler",
        description: "Limit konnte nicht aktualisiert werden",
      },
      unknown: {
        title: "Unbekannter Fehler",
        description: "Ein unerwarteter Fehler ist aufgetreten",
      },
      unsavedChanges: {
        title: "Nicht gespeicherte Änderungen",
        description: "Sie haben nicht gespeicherte Änderungen",
      },
      conflict: {
        title: "Konflikt",
        description: "Ressourcenkonflikt aufgetreten",
      },
    },
  },
  repository: {
    capAmountOverflow:
      "Eines der Limits ist zu hoch. Gib einen niedrigeren Wert ein.",
    capUpdated: "Tageslimit auf {{capAmount}} Credits gesetzt",
    poolExhausted:
      "Das Gratiskontingent der gesamten Plattform ist für heute wegen hohem Andrang aufgebraucht. Mit deinem eigenen Guthaben hat das nichts zu tun. Um 00:00 UTC wird es zurückgesetzt. Bezahlte Tarife sind nicht betroffen.",
    capExceeded:
      "Das Gratiskontingent der gesamten Plattform ist für heute wegen hohem Andrang fast aufgebraucht, und diese Anfrage braucht mehr als noch übrig ist. Mit deinem eigenen Guthaben hat das nichts zu tun. Ein günstigeres Modell passt vielleicht noch. Um 00:00 UTC wird zurückgesetzt. Bezahlte Tarife sind nicht betroffen.",
    leadCapExceeded:
      "Tageslimit für Gratis-Nutzung auf diesem Gerät oder Netzwerk erreicht. Deine Gratis-Credits bleiben erhalten und funktionieren morgen wieder. Bezahlte Credits gehen sofort.",
    tierLimit:
      "Du hast deine {{limit}} Gratis-Credits für heute verbraucht. Zu Stoßzeiten ist die kostenlose Nutzung auf {{limit}} Credits pro Tag begrenzt. Um 00:00 UTC wird zurückgesetzt. Mit einem bezahlten Tarif geht es sofort weiter.",
    slotFull:
      "Die Gratis-Credits dieser Stunde sind für alle aufgebraucht. An deinem Guthaben liegt das nicht: Zur vollen Stunde gibt es neue. Mit einem bezahlten Tarif geht es sofort weiter.",
    slotStepFull:
      "Die Gratis-Credits werden über die Stunde verteilt freigegeben, und der aktuelle Anteil ist aufgebraucht. An deinem Guthaben liegt das nicht: In wenigen Minuten kommt der nächste. Mit einem bezahlten Tarif geht es sofort weiter.",
    reservedByRunningReply:
      "Deine Gratis-Credits decken gerade noch eine laufende Antwort. Warte, bis sie fertig ist, und sende dann erneut.",
    heldByRunningReply:
      "Laufende Anfragen belegen noch deine Credits. Warte, bis sie abgeschlossen sind, und sende dann erneut.",
    capUnavailable:
      "Gratis-Credits sind gerade nicht verfügbar. Versuch es später erneut.",
    getCapFailed: "Gratis-Limit-Konfiguration konnte nicht abgerufen werden",
    updateCapFailed: "Gratis-Limit konnte nicht aktualisiert werden",
    incrementFailed: "Gratis-Ausgaben konnten nicht erfasst werden",
  },
};
