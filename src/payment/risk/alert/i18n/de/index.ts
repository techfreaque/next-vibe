import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  event: {
    fraudRule: "Eine Betrugsregel hat angeschlagen",
    flagged: "Eine Zahlung wurde gemeldet",
    manyMethods: "Mehrere Zahlungsarten probiert",
    refunded: "Zahlung erstattet",
    disputed: "Kartenreklamation",
    held: "Reservierte Zahlung nicht entschieden",
  },
  flaggedBy: {
    issuer: "Die Kartenbank",
    resolutionCenter: "Der Kunde, im Resolution Center von Whop,",
  },
  trigger: {
    manual: "Ein Admin hat die Erstattung gestartet.",
    blockedCard:
      "Die Karte gehört zu einem Konto, für das Kartenzahlungen gesperrt sind. Deshalb hat die App erstattet.",
    riskRule: "Eine Betrugsregel hat erstattet.",
    flagged:
      "Die Bank oder der Kunde hat eine Zahlung dieses Kontos gemeldet. Deshalb hat die App erstattet.",
    issuerAlert:
      "Die Kartenbank hat vor Betrug gewarnt, und der Zahlungsanbieter hat erstattet.",
    provider: "Der Zahlungsanbieter hat von sich aus erstattet.",
    admin: "Ein Admin hat erstattet.",
    duplicate:
      "Der Kunde hat beim Kartenwechsel doppelt bezahlt. Deshalb hat die App eine Zahlung erstattet.",
    standard: "Der Zahlungsanbieter hat die Erstattung gemeldet.",
  },
  deleted: "gelöschtes Konto",
  noAmount: "unbekannter Betrag",
  noDeadline: "keine Frist genannt",
  steps: {
    dossier: {
      title: "Alle Kartenversuche des Kontos ansehen",
      effect:
        "Zeigt Karten, Namen, Adressen und verbundene Konten. Ändert nichts.",
      link: "Zahlungen des Kontos öffnen",
    },
    refund: {
      title: "{{amount}} erstatten",
      effect:
        "Richtig, wenn die Versuche unten nicht nach einem einzelnen echten Menschen aussehen. Das Geld geht auf die Karte zurück, das Abo endet, ungenutzte Credits verfallen, Kartenzahlungen sind für das Konto gesperrt, und der Kunde bekommt eine Mail. Lässt sich nicht rückgängig machen.",
      link: "Erstattung öffnen",
    },
    keep: {
      title: "Geld behalten",
      effect:
        "Richtig, wenn es nach einem echten Menschen aussieht. Schließt den Fall und ändert sonst nichts.",
      link: "Fall schließen",
      note: "Geprüft: ein echter Mensch, wir behalten die Zahlungen.",
    },
    block: {
      undoReason: "Geprüft: eine echte Person.",
      title: "Kartenzahlung für dieses Konto sperren",
      effect:
        "Richtig, wenn die Versuche unten nach gestohlenen Karten aussehen. Das Konto behält seine Credits und kann weiter mit Krypto zahlen.",
      link: "Sperre öffnen",
      reason:
        "Mehrere Zahlungsarten in wenigen Minuten, sieht nach gestohlenen Karten aus.",
    },
    sweep: {
      title: "Reservierte Zahlung jetzt entscheiden",
      effect:
        "Prüft alle reservierten Zahlungen noch einmal und bucht sie dann ab oder gibt sie frei. Eine abgebuchte Zahlung lässt sich später erstatten.",
      link: "Prüfung öffnen",
    },
    dispute: {
      title: "Reklamation beantworten bis: {{deadline}}",
      effect:
        "Zeigt die Reklamation, ihren Grund und unsere Belege. Die Antwort selbst geben wir beim Zahlungsanbieter.",
      link: "Reklamation öffnen",
    },
    told: {
      title: "Nachsehen, ob der Kunde die Mail bekommen hat",
      effect:
        "Zeigt unsere gesendeten Mails an {{email}}. Geht keine davon um die Erstattung, schreib dem Kunden. Eine zweite Mail schadet nicht.",
      link: "Gesendete Mails öffnen",
      close: "Fall schließen, sobald der Kunde Bescheid weiß",
      closeEffect: "Schließt diesen Fall und ändert sonst nichts.",
      closeNote: "Der Kunde weiß von der Erstattung.",
    },
  },
  figures: {
    attempts: "Kartenversuche",
    amount: "Betrag",
    paid: "Bisher von diesem Konto bezahlt",
    score: "Risikowert",
    fee: "Gebühr, die beim Anbieter bleibt",
    told: "Kunde informiert",
    yes: "ja",
    no: "nein",
    deadline: "Antwort bis",
    account: "Konto",
    payments: "Zahlungen",
  },
  cases: {
    decided: {
      subject: "Erledigt: Konto {{account}}",
      summary: "Zu Konto {{account}} ist nichts mehr zu entscheiden.",
    },
    fraudRule: {
      subject: "{{amount}} entscheiden: Betrugsregel bei Konto {{account}}",
      summary:
        "Eine Betrugsregel hat bei einer Kartenzahlung von Konto {{account}} angeschlagen. Das Geld ist noch bei uns. Behalten oder erstatten?",
      ifNothing:
        "Wir behalten das Geld. Meldet der Karteninhaber die Zahlung, holt die Bank es zurück und berechnet uns eine Gebühr.",
    },
    flagged: {
      subject: "{{amount}} entscheiden: Konto {{account}} wurde gemeldet",
      summary:
        "{{who}} hat eine Zahlung von Konto {{account}} gemeldet. Zahlungen, die die App selbst erstattet: {{returning}}. Zahlungen, die auf dich warten: {{count}}.",
      ifNothing:
        "Wir behalten das Geld. Meldet der Karteninhaber die Zahlung, holt die Bank es zurück und berechnet uns eine Gebühr.",
    },
    flaggedReturned: {
      subject: "Konto {{account}} wurde gemeldet, nichts zu entscheiden",
      summary:
        "{{who}} hat eine Zahlung von Konto {{account}} gemeldet. Keine weitere Zahlung wartet auf dich. Zahlungen, die die App selbst erstattet: {{returning}}.",
      ifNothing: "Nichts. Zu jeder Erstattung kommt eine Mail.",
    },
    methodsPaid: {
      subject:
        "{{amount}} entscheiden: Konto {{account}} hat mehrere Zahlungsarten probiert",
      summary:
        "Konto {{account}} hat in wenigen Minuten mehrere Zahlungsarten probiert, {{amount}} wurden abgebucht. Behalten oder erstatten?",
      ifNothing:
        "Wir behalten das Geld. Meldet der Karteninhaber die Zahlung, holt die Bank es zurück und berechnet uns eine Gebühr.",
    },
    methodsUnpaid: {
      subject:
        "Konto {{account}} hat mehrere Zahlungsarten probiert, nichts abgebucht",
      summary:
        "Konto {{account}} hat in wenigen Minuten mehrere Zahlungsarten probiert. Kein Versuch ging durch, es gibt also nichts zu erstatten.",
      ifNothing:
        "Das Konto kann es weiter versuchen. Jede Kartenzahlung, die durchgeht, bekommt einen Risikowert. Nach einem Tag ohne neue Versuche schließt sich der Fall.",
    },
    refunded: {
      subject: "{{amount}} an Konto {{account}} erstattet",
      summary:
        "{{amount}} sind an Konto {{account}} zurückgegangen. Es ist nichts mehr zu tun.",
      ifNothing: "Nichts. Die Erstattung ist gebucht.",
    },
    refundedUntold: {
      subject:
        "{{amount}} an Konto {{account}} erstattet, Kunde weiß es vielleicht nicht",
      summary:
        "{{amount}} sind an Konto {{account}} zurückgegangen. Ob unsere Mail beim Kunden ankam, ist nicht bestätigt.",
      ifNothing:
        "Der Kunde wundert sich vielleicht über die Erstattung und schreibt uns.",
    },
    disputed: {
      subject: "Kartenreklamation über {{amount}}, Konto {{account}}",
      summary:
        "Die Bank von Konto {{account}} reklamiert {{amount}}. Antwort bis: {{deadline}}.",
      ifNothing:
        "Ohne Antwort entscheidet die Bank meist für den Karteninhaber, und das Geld ist weg.",
    },
    disputeClosed: {
      subject:
        "Kartenreklamation über {{amount}} abgeschlossen, Konto {{account}}",
      summary:
        "Die Reklamation über {{amount}} von Konto {{account}} ist abgeschlossen. Es gibt nichts mehr zu beantworten.",
      ifNothing: "Nichts.",
    },
    held: {
      subject:
        "{{amount}} seit {{minutes}} Minuten reserviert, nicht entschieden",
      summary:
        "Eine Kartenzahlung von Konto {{account}} ist reserviert, aber weder abgebucht noch freigegeben.",
      ifNothing:
        "Die App versucht es von selbst noch einmal. Nach {{hours}} Stunden bucht Whop die Karte ab, auch ohne Entscheidung.",
    },
  },
};
