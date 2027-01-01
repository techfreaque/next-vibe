import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  credits: "{{count}} Credits",
  unknown: "unbekannt",
  more: "{{count}} weitere",
  open: "{{provider}} öffnen",
  nothingEarned: "nichts eingenommen",
  allModels: "Alle Modelle",
  allProviders: "Alle Anbieter",
  steps: {
    topUp: {
      title: "{{amount}} bei {{provider}} aufladen",
      effect:
        "Reicht zusammen mit dem Rest beim aktuellen Verbrauch etwa {{covers}}. Nur Max kann zahlen. Eingezahltes Geld bleibt dort.",
    },
    assign: {
      title: "{{unassigned}} bei {{provider}} dem API-Schlüssel zuweisen",
      effect:
        "Die Credits sind gekauft, aber Anfragen können nur nutzen, was auf dem Schlüssel liegt. Kostet nichts.",
    },
    reread: {
      title: "Guthaben neu abfragen",
      effect:
        "Nach der Zahlung ausführen. Der Fall schließt sich innerhalb einer Stunde von selbst, sobald das Geld {{enough}} reicht.",
      link: "Guthaben abfragen",
    },
    usage: {
      title: "Nachsehen, wer {{provider}} nutzt",
      effect:
        "Zeigt Personen, Modelle und Kosten der letzten 7 Tage. Ändert nichts.",
      link: "Nutzungsbericht öffnen",
    },
    compare: {
      title: "Die Aufrufe bei {{provider}} mit unseren vergleichen",
      effect:
        "Achte auf Zeiten und Modelle, die wir nicht kennen. Gibt es welche, erstelle dort einen neuen Schlüssel, trage ihn auf beiden Servern in {{setting}} ein und lösche den alten. Das stoppt einen gestohlenen Schlüssel sofort.",
    },
    key: {
      title: "Zugang bei {{provider}} prüfen",
      effect:
        "Anmelden und nachsehen, ob der Schlüssel noch gilt. Er steht in {{setting}}.",
    },
    write: {
      title: "{{provider}} anschreiben",
      effect:
        "Mitteilen, dass ihr Guthaben bei {{hosts}} aufgebraucht ist. Nur sie können es auffüllen.",
    },
    absorbed: {
      title: "Nachsehen, was wir bezahlt und niemandem berechnet haben",
      effect:
        "Listet fehlgeschlagene und abgebrochene Antworten je Anbieter und Tag. Ändert nichts.",
      link: "Übernommene Kosten öffnen",
    },
    margins: {
      title: "Marge jedes Modells neu berechnen",
      effect:
        "Zeigt Kosten und Einnahmen je Anbieter und Modell für den letzten vollen Tag. Ändert nichts.",
      link: "Margenprüfung öffnen",
    },
    prices: {
      title: "Unsere Preise mit denen der Anbieter vergleichen",
      effect:
        "Zeigt veraltete Listenpreise. Mit --write kommen die neuen in den Code und gehen mit dem nächsten Release live.",
    },
    reconcile: {
      title: "Die letzten 3 Tage neu vergleichen",
      effect:
        "Zeigt berechnete und gebuchte Beträge je Modell. Verspätete Buchungen verschwinden aus der Liste. Speichert nichts.",
      link: "Vergleich öffnen",
    },
    refunds: {
      title: "Erstattungen der letzten 7 Tage ansehen",
      effect:
        "Zeigt, wer Geld zurückbekam und für welche Zahlung. Ändert nichts.",
      link: "Erstattungen öffnen",
    },
    disputes: {
      title: "Die Anfechtungen beantworten",
      effect:
        "Zeigt jede offene Anfechtung mit dem Tag, an dem die Bank unsere Antwort braucht.",
      link: "Anfechtungen öffnen",
    },
    cancellations: {
      title: "Die beendeten Abos ansehen",
      effect:
        "Zeigt, wer gegangen ist, mit welchem Abo und welcher Zahlungsart. Ändert nichts.",
      link: "Beendete Abos öffnen",
    },
    supplier: {
      title: "Die Zahlungen zu diesen Belegen finden",
      effect:
        "Zeigt die Belege, die auf die Bank warten. Importiere den neuesten Kontoauszug oder ordne die Zahlung von Hand zu.",
      link: "Belege öffnen",
    },
    checkout: {
      title: "Die Bezahlvorgänge neu zählen",
      effect:
        "Zeigt, wie viele Käufer es versucht und wie viele bezahlt haben. Verschickt nichts.",
      link: "Neu zählen",
    },
    attempts: {
      title: "Die letzten Kartenversuche ansehen",
      effect: "Zeigt jeden Versuch mit der Antwort der Bank. Ändert nichts.",
      link: "Versuche öffnen",
    },
    topUpOpen: {
      title: "Bei {{provider}} aufladen",
      effect: "Nur Max kann zahlen. Eingezahltes Geld bleibt dort.",
    },
    freeLimit: {
      title: "Das heutige Limit für kostenlose Credits ansehen",
      effect:
        "Zeigt, wie viel davon verbraucht ist und von wem. Ändert nichts.",
      link: "Limit öffnen",
    },
  },
  cause: {
    unassigned:
      "Gekaufte Credits für {{unassigned}} liegen nicht auf dem API-Schlüssel. Anfragen können sie deshalb nicht nutzen.",
    autoTopUpFailed:
      "Unter {{trigger}} sollte automatisch aufgeladen werden, aber das ist fehlgeschlagen.",
    autoTopUpDue:
      "Das Guthaben liegt unter {{trigger}}, die automatische Aufladung ist noch nicht eingegangen.",
    moreUse:
      "Mehr Verbrauch als sonst: {{spend}} in den letzten 24 Stunden statt {{normal}}.",
    normalUse:
      "Normaler Verbrauch. Die letzte Aufladung ist fast aufgebraucht.",
    unreadable: "Der Anbieter antwortete: {{reason}}",
    hosts:
      "{{provider}} reicht unsere Anfragen an andere Hoster weiter, und deren Guthaben bei {{hosts}} ist aufgebraucht. Unseres ist in Ordnung.",
    unexplained:
      "Aufrufe, die wir nicht erfasst haben, oder jemand anderes nutzt unseren Schlüssel.",
    absorbed:
      "{{absorbed}} gingen in Antworten, die niemandem berechnet wurden. Die Preise sind nicht die Ursache.",
    onePerson: "Ein einzelnes Konto verursacht {{share}} davon.",
    manyPeople:
      "Mehrere Personen nutzen gleichzeitig mehr. Konten: {{accounts}}.",
    nothingBooked: "Wir haben für diese Modelle an dem Tag nichts gebucht.",
    bookedLess: "Der Anbieter hat mehr berechnet, als wir gebucht haben.",
    bookedMore: "Wir haben mehr gebucht, als der Anbieter berechnet hat.",
    declined: "Die Banken haben {{declines}} Versuche abgelehnt.",
    notReached:
      "Kein Versuch erreichte eine Bank. Vielleicht ist die Bezahlseite defekt, oder die Meldungen des Zahlungsanbieters kommen nicht an.",
    usedUp: "Normaler Verbrauch. Die letzte Aufladung ist aufgebraucht.",
    free: "{{freeShare}} davon liefen über kostenlose Credits, und die zahlen wir.",
  },
  ifNothing: {
    bookedMore:
      "Niemand verliert Geld. Die angezeigte Marge ist um diesen Betrag niedriger als die echte.",
    stop: "Modelle, die ausfallen, weil kein anderer Anbieter sie hat ({{stopCount}}): {{stopNames}}.",
    noStop: "Kein Modell fällt aus, andere Anbieter haben sie alle.",
    move: "Modelle, die zu einem anderen Anbieter wechseln: {{moveCount}}. Das kann mehr kosten.",
    unreadable:
      "Wir würden nicht merken, wenn das Geld dort ausgeht. Anfragen schlügen dann ohne Vorwarnung fehl.",
    hosts: "Die Modelle antworten weiter, aber jede Antwort kostet uns mehr.",
    covered:
      "Nichts fällt aus, die Einnahmen decken es. Das Guthaben von {{left}} ist nur früher aufgebraucht.",
    loss: "Wir verlieren mit jeder dieser Antworten Geld.",
    unexplained:
      "Ist es ein gestohlener Schlüssel, geht es weiter, bis das Geld dort weg ist.",
    search:
      "Die Websuche läuft mit einer anderen Suchmaschine weiter. Nur wer {{provider}} selbst ausgewählt hat, bekommt einen Fehler.",
    searchStops:
      "Die Websuche fällt aus, weil keine andere Suchmaschine eingerichtet ist.",
  },
  proof: {
    calls: "Aufrufe: {{calls}}, Konten: {{accounts}}",
    split:
      "Durch unsere Buchungen erklärt: {{explained}}. Wird noch gebucht: {{timing}}. Ungeklärt: {{unexplained}}",
    estimate:
      "Die Kosten sind aus unseren eigenen Buchungen berechnet, weil der Anbieter sie nicht nennt",
    read: "Guthaben abgefragt am {{time}}: {{left}}",
    prices: "Preise je 1 Mio. Token, Eingabe/Ausgabe: {{prices}}",
    lastPaid: "Letzte Zahlung: {{time}}",
  },
  over: {
    money: {
      subject: "{{provider}}: {{left}} reichen {{lasts}}",
      summary:
        "Das genügt beim aktuellen Verbrauch. Es ist nichts mehr zu tun.",
    },
    subject: "{{provider}}: wieder normal",
    named: "Erledigt: {{subject}}",
    summary: "Die Prüfungen finden nichts mehr. Es ist nichts mehr zu tun.",
  },
  figures: {
    left: "Übrig",
    lasts: "Reicht noch",
    daySpend: "In 24 Stunden ausgegeben",
    stop: "Modelle, die ausfielen",
    paid: "Von unseren Nutzern bezahlt",
    loss: "Verlust",
    unexplained: "Ungeklärt",
    limit: "Warngrenze",
    topAccount: "Größtes Konto",
    window: "Zeitraum",
    missing: "Fehlt bis zum Ziel",
    margin: "Marge von {{name}}",
    billed: "Vom Anbieter berechnet",
    booked: "Von uns gebucht",
    refunded: "An Kunden erstattet",
    sales: "Umsatz an dem Tag",
    protective: "Erstattungen zum Betrugsschutz",
    disputes: "Anfechtungen",
    atRisk: "Geld in Gefahr",
    ended: "Beendete Abos",
    receipts: "Belege ohne Zahlung",
    buyers: "Käufer mit Versuch",
    paying: "Käufer mit Zahlung",
    cost: "An Anbieter bezahlt",
    earned: "Eingenommen",
  },
  tables: {
    below: "Unter dem Ziel",
    gaps: "Über unserem Listenpreis berechnet",
    perModel: "Je Modell",
    margin: "Marge",
    cost: "Kosten",
    earned: "Eingenommen",
    why: "Warum",
    host: "Hoster",
    listed: "Nach Listenpreis",
    billed: "Berechnet",
    answers: "Antworten",
    difference: "Unterschied",
  },
  cases: {
    low: {
      subject: "{{provider}} ist in {{lasts}} leer: noch {{left}}",
      summary:
        "{{provider}} hat noch {{left}} und verbraucht {{rate}}. Das reicht {{lasts}}.",
    },
    spent: {
      subject: "{{provider}} ist leer",
      summary:
        "Der Kontostand bei {{provider}} ist {{left}}. Aufrufe dort scheitern, bis wir aufladen.",
    },
    empty: {
      subject:
        "{{provider}} lehnt unsere Anfragen ab: das Geld ist aufgebraucht",
      summary:
        "{{provider}} lehnt seit {{since}} Anfragen ab, weil unser Geld dort aufgebraucht ist. Übrig: {{left}}.",
    },
    unreadable: {
      subject: "{{provider}}: Guthaben seit {{stale}} nicht lesbar",
      summary:
        "Wir können das Guthaben bei {{provider}} seit {{stale}} nicht abfragen.",
    },
    hosts: {
      subject:
        "{{provider}} hat bei einem Hoster kein Guthaben: Antworten kosten mehr",
      summary:
        "{{provider}} hat bei {{hosts}} kein Guthaben mehr und nutzt für unsere Anfragen teurere Hoster.",
    },
    covered: {
      subject:
        "{{provider}}: {{ratio}}-mal so viel Ausgaben wie sonst, gedeckt",
      summary:
        "{{provider}} kostete in {{hours}} {{spend}}, normal sind {{normal}}. Unsere Nutzer haben dafür {{billed}} bezahlt, wir verlieren also nichts.",
    },
    coveredNew: {
      subject: "{{provider}}: {{spend}} in {{hours}}, gedeckt",
      summary:
        "{{provider}} kostete in {{hours}} {{spend}}. In der Woche davor hat es niemand genutzt. Unsere Nutzer haben dafür {{billed}} bezahlt, wir verlieren also nichts.",
    },
    loss: {
      subject: "{{provider}}: {{loss}} Verlust in {{hours}}",
      summary:
        "{{provider}} kostete in {{hours}} {{spend}}, aber unsere Nutzer haben dafür nur {{billed}} bezahlt.",
    },
    unexplained: {
      subject: "{{provider}}: {{unexplained}} ohne Erklärung ausgegeben",
      summary:
        "{{provider}} hat in {{hours}} {{spend}} von unserem Guthaben abgebucht. {{unexplained}} davon erklären unsere Buchungen nicht.",
    },
    margin: {
      subject: "{{name}} bringt {{margin}} statt {{target}}",
      summary:
        "Am {{day}} fehlen {{missing}} bis zum Ziel von {{target}}. Anbieter oder Modelle darunter: {{count}}.",
      cause: "Die Preise decken die Kosten nicht.",
      ifNothing:
        "Der gleiche Verlust entsteht an jedem Tag, an dem diese Modelle genutzt werden.",
    },
    listPrice: {
      subject: "{{name}} kostet mehr als unser Listenpreis, {{missing}} am Tag",
      summary:
        "Hoster, die am {{day}} mehr berechnet haben, als wir anzeigen: {{count}}. Unsere Nutzer zahlen den angezeigten Preis, also haben wir {{missing}} bezahlt.",
      cause:
        "Der Anbieter hat seinen Preis geändert, unsere Liste hat noch den alten.",
      ifNothing: "Wir zahlen den Unterschied bei jeder Antwort.",
    },
    dayMargin: {
      subject: "{{day}}: {{margin}} Marge",
      summary:
        "Am {{day}} haben die Anbieter mehr von unseren Einnahmen gekostet als geplant. Übrig blieben {{amount}}.",
      cause:
        "Kostenlose Nutzung, nicht berechnete Antworten oder zu niedrige Preise.",
      ifNothing: "Morgen kann dasselbe wieder passieren.",
    },
    billingGap: {
      subject: "{{provider}} und unsere Bücher weichen um {{amount}} ab",
      summary:
        "Die Rechnung von {{provider}} für den {{day}} und unsere Buchungen weichen ab. Modelle: {{count}}. Größter Unterschied: {{name}}.",
      cause: "Einige Aufrufe wurden berechnet, aber nicht gebucht.",
      ifNothing:
        "Die angezeigte Marge ist um diesen Betrag falsch, und solche Aufrufe bleiben unbezahlt.",
    },
    refunds: {
      subject: "{{rate}} der Zahlungen vom {{day}} wurden erstattet",
      summary:
        "{{refunded}} von {{paid}} Zahlungen vom {{day}} gingen zurück, zusammen {{amount}}. Erstattungen zum Betrugsschutz zählen nicht mit.",
      cause: "Noch nicht bekannt. Die Gründe stehen bei den Erstattungen.",
      ifNothing:
        "Nichts fällt aus. Gibt es eine gemeinsame Ursache, verlangen weitere Personen ihr Geld zurück.",
    },
    disputes: {
      subject: "{{count}} Kartenanfechtungen am {{day}}: {{amount}}",
      summary:
        "Am {{day}} haben {{count}} Karteninhaber eine Zahlung angefochten, zusammen {{amount}}.",
      cause:
        "Gestohlene Karten oder Kunden, die die Abbuchung nicht erkannt haben.",
      ifNothing:
        "Ohne Antwort entscheidet die Bank meist für den Karteninhaber. Zu viele Anfechtungen können uns die Kartenzahlung kosten.",
    },
    cancellations: {
      subject:
        "{{count}} bezahlte Abos am {{day}} beendet, normal sind {{normal}}",
      summary:
        "Am {{day}} endete bei {{count}} Kunden das bezahlte Abo. Normal sind {{normal}} am Tag.",
      cause:
        "Gekündigte Abos am letzten Tag und fehlgeschlagene Verlängerungen.",
      ifNothing: "Die Kunden sind weg, und wir wissen nicht, warum.",
    },
    supplier: {
      subject: "{{supplier}}: {{count}} Belege ohne Zahlung",
      summary:
        "Zu {{count}} Belegen von {{supplier}} fehlt die Zahlung auf der Bank. Der älteste ist vom {{since}}.",
      cause:
        "Der Kontoauszug ist noch nicht importiert, oder die Zahlung kam von einem anderen Konto.",
      ifNothing:
        "Die Bücher bleiben bei diesen Belegen offen, und die Kosten fehlen im Bankabgleich.",
    },
    checkout: {
      subject: "Seit {{lasts}} hat niemand mit {{provider}} bezahlt",
      summary:
        "{{buyers}} Käufer wollten mit {{provider}} bezahlen, niemand kam ans Ziel. Normal zahlen {{normal}}.",
      cause: "Der Bezahlvorgang kommt nicht zum Ende.",
      ifNothing:
        "Solange das Bezahlen nicht klappt, verlieren wir jeden Verkauf.",
    },
    lowUnknown: {
      subject: "{{provider}} geht zur Neige: noch {{left}}",
      summary:
        "{{provider}} hat noch {{left}}. Die Warngrenze liegt bei {{threshold}}.",
    },
  },
  marginCauses: {
    shownPrice: "Kosten über dem angezeigten Preis",
    paidPrice: "Preise bei bezahlter Nutzung decken die Zielmarge nicht",
    ledgerMargin: "Verbuchte Nutzung unter Zielmarge",
    absorbed: "Fehlgeschlagene oder nicht berechnete Anfragen",
    unsettled: "Anbieterbelege fehlen im Buchungsjournal",
    unexplained: "Ungeklärte Abbuchungen vom Guthaben",
  },
  perHour: "{{amount}} pro Stunde",
  perDay: "{{amount}} pro Tag",
};
