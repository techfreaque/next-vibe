import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Kontaktaufnahme",
  pacing: {
    title: "Versandlimits für Kontaktmails",
    titleShort: "Versandlimits",
    description:
      "Zeigt Versandzahlen pro UTC-Tag, Rückläufer im Prüfzeitraum und verfügbare Versandplätze.",
  },
  verify: {
    title: "Kontaktadresse prüfen",
    titleShort: "Adresse prüfen",
    description:
      "Prüft Abmeldungen und frühere Rückläufer. Die Live-Prüfung fragt zusätzlich den empfangenden Mailserver ab.",
  },
  cold: {
    title: "Erstkontakt-Mails versenden",
    titleShort: "Erstkontakte versenden",
    description:
      "Prüft eine Warteliste vorab oder versendet die freigegebene Liste nach Live-Prüfung.",
  },
  followup: {
    title: "Erinnerungsmails versenden",
    titleShort: "Erinnerungen versenden",
    description:
      "Prüft die Warteliste vorab oder versendet sie nach einem Abgleich mit Erstkontakt und Antworten.",
  },
  run: "Ausführen",
  configMissing:
    "Richten Sie auf dem Runner das private Kontaktverzeichnis und das Postfach ein.",
  queueMissing:
    "Prüfen Sie den Wartelistennamen und den optionalen Pfad zum Prüfcache.",
  fields: {
    address: "E-Mail-Adresse",
    live: "Mailserver direkt abfragen",
    source: "Datei- oder Ordnername der Warteliste",
    execute: "Geprüfte Warteliste versenden",
    skip: "Zu überspringende Kürzel, durch Leerzeichen oder Kommas getrennt",
    scheduled: "Nur am UTC-Datum der Warteliste ausführen",
    strictWindow: "Enges Zeitfenster für Nachfass-E-Mails nutzen",
    stopFile:
      "Pfade zu den Stoppdateien im Kontaktverzeichnis, durch Kommas getrennt",
    overdueFirstTouch: "Zusätzlich zulässiger Erstkontakttag (UTC)",
    verificationCache: "Pfad zum Prüfcache im Kontaktverzeichnis",
    coldSent: "Heute versendete Erstkontakte",
    followupsSent: "Heute versendete Erinnerungen",
    coldReserved: "Erstkontakte mit offener Versandbestätigung",
    followupsReserved: "Erinnerungen mit offener Versandbestätigung",
    bounced: "Heute erfasste Rückläufer",
    verified: "Bestätigte Adressen im Prüfzeitraum",
    verifiedBounced: "Rückläufer bei bestätigten Adressen",
    allSent: "Angeschriebene Adressen im Prüfzeitraum",
    allBounced: "Rückläufer im Prüfzeitraum",
    coldMode: "Versandstatus für Erstkontakte",
    coldCap: "Tageslimit für Erstkontakte",
    followupCap: "Tageslimit für Erinnerungen",
    followupOpen: "Versandplätze für Erinnerungen verfügbar",
    status: "Prüfstatus",
    reason: "Grund",
    result: "Ergebnis des Versands",
    queued: "Einträge in der Warteliste",
    ready: "In der Vorschau versandbereit",
    skipped: "Übersprungen",
    sent: "Versendet",
    held: "Wegen Prüfung oder Anbietervorgaben zurückgestellt",
    deferred: "Verschoben",
    sentCopyFailures: "Kopien fehlen im Gesendet-Ordner",
    crmFailures: "Kontakte fehlen im CRM-Verlauf",
  },
  status: {
    verified: "Bestätigt",
    unverified: "Unbestätigt",
    fail: "Abgelehnt",
  },
  reason: {
    syntax: "Ungültige E-Mail-Adresse",
    optOut: "Empfänger hat sich abgemeldet",
    junk: "Platzhalter oder automatische Adresse",
    bounced: "Früherer Rückläufer für Adresse oder Domain",
    cache: "Ergebnis aus dem Prüfcache",
    offline: "Kein aktuelles Ergebnis im Prüfcache",
    dnsUnavailable: "DNS-Abfrage nicht verfügbar",
    noMx: "Domain hat keinen Mailserver",
    parked: "Geparkter oder weiterleitender Mailserver",
    confirmed: "Mailserver hat die Adresse bestätigt",
    nonexistent: "Mailserver hat das Postfach abgelehnt",
    catchAll: "Catch-all-Domain",
    inconclusive: "Keine eindeutige Antwort vom Mailserver",
    domainHold: "Mailanbieter vorübergehend gesperrt",
  },
  mode: {
    open: "Freigegeben",
    verifiedOnly: "Nur bestätigte Adressen",
    trickle: "Begrenzte Versandrunde für bestätigte Adressen",
    coldCap: "Tageslimit für Erstkontakte erreicht",
    hardStop: "Erstkontakte wegen Rückläufern pausiert",
    trickleCap: "Limit der Versandrunde erreicht",
  },
  result: {
    complete: "Abgeschlossen",
    stopped: "Angehalten",
    sendLockBusy:
      "Eine Versandrunde hält die Sperre oder läuft noch mit älterem Python-Code.",
    followupCap: "Tageslimit für Erinnerungen erreicht",
    hourlyCap: "Stundenlimit des Postfachs erreicht",
    mailboxUnavailable: "Postfach oder Sperrlistenprüfung nicht verfügbar",
    deliveryUncertain:
      "Versand unklar. Prüfen Sie vor der Fortsetzung das Versandprotokoll.",
    ledgerUncertain:
      "Mail angenommen. Das Versandprotokoll muss abgeglichen werden.",
  },
  errors: {
    validation: {
      title: "Ungültige Eingabe",
      description: "Markierte Felder prüfen",
    },
    unauthorized: {
      title: "Nicht angemeldet",
      description: "Als Admin anmelden",
    },
    forbidden: {
      title: "Nur für Admins",
      description: "Outreach-Werkzeuge brauchen die Admin-Rolle",
    },
    notFound: {
      title: "Nicht gefunden",
      description: "Diesen Eintrag gibt es nicht",
    },
    conflict: {
      title: "Konflikt",
      description: "Eintrag wurde zwischenzeitlich geändert, neu laden",
    },
    server: {
      title: "Serverfehler",
      description: "Anfrage konnte nicht abgeschlossen werden",
    },
    network: {
      title: "Netzwerkfehler",
      description: "Anfrage hat den Server nicht erreicht",
    },
    unknown: {
      title: "Unbekannter Fehler",
      description: "Etwas Unerwartetes ist schiefgelaufen",
    },
    unsavedChanges: {
      title: "Ungespeicherte Änderungen",
      description: "Änderungen erst speichern oder verwerfen",
    },
  },
  success: {
    title: "Erledigt",
    description: "Gespeichert",
  },
};
