import type { translations as enTranslations } from "../en";

/** Each app: the question it answers, the answer in one line, three things. */
export const translations: typeof enTranslations = {
  title: "{{count}} Apps.\nUnd Platz für Ihre eigenen.",
  text: "Alle sind von Anfang an dabei und kosten nichts extra. Was Sie nicht brauchen, schalten Sie ab.",
  metaTitle: "Alle Apps von {{name}}",
  metaDescription:
    "{{count}} Apps für Rechnungen, Buchhaltung, Einkauf, Lager, Projekte und Personal. Alle im Preis enthalten, für beliebig viele Mitarbeiter.",
  pageTitle: "{{app}}: {{question}}",
  open: "Selbst ausprobieren",
  all: "Alle Apps",
  worksWith: "Arbeitet zusammen mit",
  duties: "Gut zu wissen",
  enquiry: "Uns interessiert die App {{app}}.",
  /** Takes the place of the texts below where a country has its own rules. */
  country: {
    accounting: {
      DE_HGB: {
        title: "Alles für die Steuerberatung",
        text: "Ein Download im DATEV-Format, mit Buchungen und Belegen. Was noch fehlt, sehen Sie vorher.",
      },
    },
    tax: {
      DE_USTVA: {
        answer:
          "Die Umsatzsteuer aus Ihren Buchungen, die Termine gleich dazu.",
        title: "Die Voranmeldung ausrechnen",
        text: "Eingenommene Steuer, bezahlte Steuer, Unterschied. Dazu die Datei, die Sie in Mein ELSTER hochladen.",
      },
      AT_UVA: {
        answer:
          "Die Umsatzsteuer aus Ihren Buchungen, die Termine gleich dazu.",
        title: "Die UVA ausrechnen",
        text: "Eingenommene Steuer, bezahlte Steuer, Unterschied. Bei jeder Zahl steht die Kennzahl für FinanzOnline.",
      },
      SK_DPH: {
        answer:
          "Die Mehrwertsteuer aus Ihren Buchungen, die Termine gleich dazu.",
        title: "Die Steuererklärung ausrechnen",
        text: "Eingenommene Steuer, bezahlte Steuer, Unterschied, Zeile für Zeile wie im Formular. Dazu die Kontrollmeldung als Datei.",
      },
    },
  },
  /** The note on the page of an app that lies on no desk. */
  notes: {
    cancel: {
      text: "Der Telefonvertrag muss weg.",
      done: "Kündigung vermerkt. Der Brief muss noch raus.",
    },
    cash: {
      text: "Bäckerei Sommer hat bar bezahlt.",
      done: "Die Zahlung ist eingetragen.",
    },
    delivery: {
      text: "Das Kabel ist da. Ist auch alles dabei?",
      done: "Was da ist, steht im Lager.",
    },
    expense: {
      text: "Jonas hat den Diesel ausgelegt.",
      done: "Der Diesel ist freigegeben.",
    },
    handover: {
      text: "Die Steuerberatung wartet auf die Buchhaltung.",
      done: "Die Datei für die Steuerberatung ist fertig.",
    },
    logHours: {
      text: "Jonas war 3 Stunden bei Frau Berger. Das steht noch nirgends.",
      done: "3 Stunden sind eingetragen.",
    },
    newNumber: {
      text: "Kabel Nord hat eine neue Nummer: {{phone}}.",
      done: "Die neue Nummer ist gespeichert.",
    },
    nextCall: {
      text: "Hofladen Maier hat angerufen. Bevor Sie es vergessen …",
      done: "Der Anruf ist notiert.",
    },
    payBill: {
      text: "Kabel Nord ist bezahlt. Das weiß nur die Bank.",
      done: "Als bezahlt eingetragen.",
    },
    price: {
      text: "Die weiße Steckdose wird teurer.",
      done: "Der neue Preis steht.",
    },
    vatReturn: {
      text: "Das Finanzamt wartet auf die Voranmeldung.",
      done: "Die Datei für Mein ELSTER ist fertig.",
    },
  },
  items: {
    businessDocuments: {
      question: "Wer schuldet Ihnen noch Geld?",
      answer:
        "Rechnungen schreiben, im Blick behalten und freundlich nachfassen.",
      things: {
        first: {
          title: "Sehen, was offen ist",
          text: "Jede Rechnung mit Betrag, Termin und dem Rest, der noch fehlt. Wer zu spät dran ist, sehen Sie sofort.",
        },
        second: {
          title: "Freundlich erinnern",
          text: "Die KI schreibt die Erinnerung. Sie lesen kurz drüber und geben sie frei.",
        },
        third: {
          title: "Wissen, was bezahlt ist",
          text: "Kommt Geld aufs Konto, ordnen Sie es der Rechnung zu. Zahlt jemand in Raten, bleibt der Rest offen.",
        },
      },
    },
    bills: {
      question: "Was müssen Sie diese Woche zahlen?",
      answer: "Alle Rechnungen Ihrer Lieferanten, vom Eingang bis zur Zahlung.",
      things: {
        first: {
          title: "Keine Rechnung übersehen",
          text: "Jeder Lieferant, jeder Betrag, jeder Termin. Was als Nächstes fällig ist, steht dabei.",
        },
        second: {
          title: "Aus der Bestellung übernehmen",
          text: "Aus einer Bestellung machen Sie die Rechnung, ohne sie abzutippen. So fällt auf, wenn etwas nicht passt.",
        },
        third: {
          title: "Zahlungen zuordnen",
          text: "Zu jeder Abbuchung gehört eine Rechnung. Hier sehen Sie, zu welcher.",
        },
      },
    },
    bank: {
      question: "Wofür war diese Abbuchung?",
      answer: "Hier finden Kontoumsätze und Rechnungen zusammen.",
      things: {
        first: {
          title: "Kontoauszug einlesen",
          text: "Sie laden die Datei Ihrer Bank hoch und gehen die Umsätze durch. Was noch keinen Beleg hat, fällt auf.",
        },
        second: {
          title: "Zahlungseingänge zuordnen",
          text: "Ein Kunde überweist nur einen Teil? Auf seiner Rechnung steht, was noch fehlt.",
        },
        third: {
          title: "Abbuchungen erklären",
          text: "Die Rechnung vom Großhandel ist da, bezahlt ist sie auch. Hier sehen Sie beides.",
        },
      },
    },
    accounting: {
      question: "Was bleibt am Ende übrig?",
      answer: "Umsatz, Kosten und Gewinn aus Ihren gebuchten Belegen.",
      things: {
        first: {
          title: "Gewinn und Verlust sehen",
          text: "Für jeden Zeitraum, den Sie wählen. Kostenstellen zeigen, wohin das Geld geht.",
        },
        second: {
          title: "Kontoumsätze zuordnen",
          text: "Sie gehen das Konto durch und sagen, was wozu gehört. Daraus entsteht die Buchhaltung.",
        },
        third: {
          title: "Alles für die Steuerberatung",
          text: "Die Buchungen gehen als CSV-Datei raus. Jeder Beleg hängt an seiner Rechnung, da muss niemand nachfragen.",
        },
      },
    },
    tax: {
      question: "Was will das Finanzamt diesmal?",
      answer:
        "Die Umsatzsteuer aus Ihren Buchungen, nach Steuersätzen zusammengerechnet.",
      things: {
        first: {
          title: "Die Umsatzsteuer zusammenrechnen",
          text: "Eingenommene Steuer, bezahlte Steuer, Unterschied. Die Zahlen übertragen Sie ins Formular Ihres Finanzamts.",
        },
        second: {
          title: "Umsatzsteuer aus Ihren Rechnungen",
          text: "Was Sie Ihren Kunden berechnen, ist schon eingerechnet.",
        },
        third: {
          title: "Vorsteuer aus Ihren Eingangsrechnungen",
          text: "Auch was Ihre Lieferanten Ihnen an Steuer berechnen, ist schon dabei.",
        },
      },
    },
    expenses: {
      question: "Wer hat den Diesel bezahlt?",
      answer: "Auslagen, Dienstreisen und Fahrtenbuch in einer App.",
      things: {
        first: {
          title: "Auslagen zurückbekommen",
          text: "Diesel, Bohrer, Parkschein: Beleg einreichen, freigeben lassen, Geld zurückbekommen.",
        },
        second: {
          title: "Kartenzahlungen finden",
          text: "Die Tankstelle steht auf dem Konto, der Beleg fehlt noch. Das sehen Sie hier.",
        },
        third: {
          title: "Kosten auseinanderhalten",
          text: "Fahrzeuge, Material, Löhne: Die Buchhaltung zeigt, was wovon wie viel kostet.",
        },
      },
    },
    sales: {
      question: "Wer hat Ihr Angebot noch nicht beantwortet?",
      answer: "Angebot, Auftrag, Lieferung, Rechnung: ein Vorgang.",
      things: {
        first: {
          title: "Angebote nachverfolgen",
          text: "Sie sehen, wer zugesagt hat und welches Angebot bald abläuft. Der Kunde sagt direkt aus der E-Mail zu.",
        },
        second: {
          title: "Berechnen, was geliefert ist",
          text: "Aus dem Auftrag wird die Rechnung. Eine Anzahlung zieht die Schlussrechnung wieder ab.",
        },
        third: {
          title: "Vor der Zusage ins Lager sehen",
          text: "Sie sehen, was frei ist und was schon für andere Aufträge zurückgelegt wurde.",
        },
      },
    },
    crm: {
      question: "Wen sollten Sie heute anrufen?",
      answer: "Jede Anfrage mit Stand, Wert und nächstem Termin.",
      things: {
        first: {
          title: "Keine Anfrage vergessen",
          text: "Vom ersten Anruf bis zum Auftrag. Sie sehen auch, wie viel Arbeit in Aussicht steht.",
        },
        second: {
          title: "Den Kunden schon kennen",
          text: "Adresse und Zahlungsziel stehen beim Kontakt. Für das Angebot tippen Sie sie nicht noch einmal.",
        },
        third: {
          title: "Den nächsten Schritt festhalten",
          text: "Wer meldet sich, und bis wann? Daraus wird eine Aufgabe mit Namen und Termin.",
        },
      },
    },
    contacts: {
      question: "Wie hieß der vom Großhandel?",
      answer: "Kunden und Lieferanten, einmal erfasst, überall dabei.",
      things: {
        first: {
          title: "Einmal erfassen",
          text: "Adresse, Steuernummer und Bankverbindung an einer Stelle. Kunden und Lieferanten haben je ihre eigene Liste.",
        },
        second: {
          title: "Im Auftrag auswählen",
          text: "Angebot und Auftrag nehmen denselben Kontakt. Sie tippen nichts noch einmal.",
        },
        third: {
          title: "Auf der Rechnung haben",
          text: "Auch die Rechnung holt sich Name und Adresse von dort.",
        },
      },
    },
    messenger: {
      question: "Was ist heute neu?",
      answer: "Hinweise aus Ihren Apps, in einer Liste.",
      things: {
        first: {
          title: "Rechtzeitig Bescheid wissen",
          text: "Läuft ein Vertrag aus, steht es hier, bevor die Frist vorbei ist.",
        },
        second: {
          title: "Gleich zum Vertrag gehen",
          text: "Von der Mitteilung kommen Sie direkt zu dem, worum es geht.",
        },
        third: {
          title: "Zahlungen freigeben",
          text: "Wartet ein Zahlungslauf auf Ihr Ja, bekommen Sie eine Mitteilung.",
        },
      },
    },
    purchasing: {
      question: "Ist das Material schon bestellt?",
      answer: "Anfragen, bestellen, Ware annehmen, Rechnung prüfen.",
      things: {
        first: {
          title: "Bestellungen im Blick behalten",
          text: "Jede Bestellung mit Lieferant, Betrag und Liefertermin.",
        },
        second: {
          title: "Bestellen, bevor es fehlt",
          text: "Fällt ein Artikel unter den Mindestbestand, steht er hier mit Menge, Lieferant und Preis.",
        },
        third: {
          title: "Die Rechnung dazu anlegen",
          text: "Aus der Bestellung wird die Rechnung des Lieferanten, ohne Abtippen.",
        },
      },
    },
    contracts: {
      question: "Bis wann können Sie kündigen?",
      answer: "Jeder Vertrag mit Laufzeit, Frist und Monatskosten.",
      things: {
        first: {
          title: "Fristen sehen",
          text: "Der letzte Tag zum Kündigen steht beim Vertrag. Auch, was er Sie im Monat kostet.",
        },
        second: {
          title: "Erinnert werden",
          text: "Bevor die Frist vorbei ist, bekommen Sie eine Mitteilung.",
        },
        third: {
          title: "Wartung abrechnen",
          text: "Was jeden Monat gleich ist, schreiben Sie einmal. Danach läuft es als wiederkehrende Rechnung.",
        },
      },
    },
    inventory: {
      question: "Reicht das Kabel noch?",
      answer: "Was da ist, was zurückgelegt ist und was noch kommt.",
      things: {
        first: {
          title: "Wissen, was da ist",
          text: "Im Lager und im Transporter. Was schon für einen Auftrag zurückgelegt ist, zählt nicht mehr als frei.",
        },
        second: {
          title: "Rechtzeitig nachbestellen",
          text: "Wird etwas knapp, steht es hier mit Menge, Lieferant und Preis. Sie müssen nur noch bestellen.",
        },
        third: {
          title: "Wissen, was unterwegs ist",
          text: "Die Bestellung nennt den Liefertermin. Ist die Ware da, buchen Sie sie ins Lager.",
        },
      },
    },
    products: {
      question: "Was kostet das noch mal?",
      answer: "Artikel, Leistungen und Preise, für alle dieselben.",
      things: {
        first: {
          title: "Preise einmal festlegen",
          text: "Die Montagestunde steht gleich neben der Steckdose. Für Stammkunden gibt es eigene Preislisten.",
        },
        second: {
          title: "In den Auftrag übernehmen",
          text: "Artikel auswählen, Menge eintragen. Der Preis steht schon da.",
        },
        third: {
          title: "Den Bestand gleich mitsehen",
          text: "Bei Ware wissen Sie auch, wie viel davon im Lager liegt.",
        },
      },
    },
    projects: {
      question: "Wer macht was, und bis wann?",
      answer: "Aufgaben mit Namen, Termin und Stunden.",
      things: {
        first: {
          title: "Arbeit verteilen",
          text: "Jede Aufgabe hat einen Namen und einen Termin. Geplante und gebrauchte Stunden stehen daneben.",
        },
        second: {
          title: "Stunden erfassen",
          text: "Ihre Leute tragen sie selbst ein, auch auf dem Handy. Im Büro tippt niemand mehr Zettel ab.",
        },
        third: {
          title: "Stunden abrechnen",
          text: "Aus den offenen Stunden wird ein Rechnungsentwurf. Sie prüfen ihn, dann geht er raus.",
        },
      },
    },
    documents: {
      question: "Wo ist der Lieferschein?",
      answer: "Dort, wo er hingehört: beim Auftrag oder bei der Rechnung.",
      things: {
        first: {
          title: "Dateien finden",
          text: "Name eintippen, Datei da. Der Vorgang dazu steht gleich daneben.",
        },
        second: {
          title: "Belege zur Rechnung legen",
          text: "Der Lieferschein hängt an der Rechnung, zu der er gehört.",
        },
        third: {
          title: "Unterschriebenes ablegen",
          text: "Die unterschriebene Auftragsbestätigung hängt am Auftrag, nicht an der Pinnwand.",
        },
      },
    },
    hr: {
      question: "Wer ist am Montag da?",
      answer: "Urlaub, Berufsschule, neue Anträge: Sie sehen, wer fehlt.",
      things: {
        first: {
          title: "Urlaub freigeben",
          text: "Jemand fragt, Sie geben frei. Bevor Sie einteilen, sehen Sie, wer fehlt.",
        },
        second: {
          title: "Alle Mitarbeiter in einer Liste",
          text: "Mit Aufgabe, Abteilung und Eintritt. Wer sich anmelden darf, legen Sie fest.",
        },
        third: {
          title: "Löhne einlesen",
          text: "Die Abrechnung kommt als Datei von der Steuerberatung. Brutto, netto und offener Betrag stehen Monat für Monat da.",
        },
      },
    },
    payroll: {
      question: "Was kostet Ihr Team im Monat?",
      answer:
        "Die Abrechnung der Steuerberatung, und was davon noch offen ist.",
      things: {
        first: {
          title: "Die Abrechnung einlesen",
          text: "Sie laden die Datei Ihrer Steuerberatung hoch, statt sie abzutippen. Die Löhne rechnet weiterhin sie aus.",
        },
        second: {
          title: "Löhne neben den anderen Kosten sehen",
          text: "In Gewinn und Verlust stehen sie gleich unter dem Material.",
        },
        third: {
          title: "Wissen, wer dazugehört",
          text: "Wer neu ist oder geht, steht im Personal.",
        },
      },
    },
    aiChat: {
      question: "Wo steht das noch mal?",
      answer:
        "Fragen Sie. Die KI sieht in Ihren Apps nach, antwortet und erledigt, was Sie freigeben.",
      things: {
        first: {
          title: "Einfach fragen",
          text: "Sie schreiben, wie Sie reden. Die KI sieht nach und zeigt, woher die Antwort kommt.",
        },
        second: {
          title: "Sie haben das letzte Wort",
          text: "Sie legen fest, wo die KI erst fragen muss. Hier wartet sie auf Ihr Ja. Probieren Sie es aus.",
        },
        third: {
          title: "Was jeden Morgen dran ist",
          text: "Was sich wiederholt, läuft nach Plan. Auch wenn niemand daran denkt.",
        },
      },
    },
  },
};
