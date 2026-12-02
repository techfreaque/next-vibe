import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Stripe stoppte Kartenzahlungen: neuer Anbieter über Nacht",
    description:
      "Stripe stoppte unsere Kartenzahlungen wegen eines Adult-Content-Labels. Unser KI-Betriebsteam hatte Whop noch in der Nacht live. Kein Modell geändert.",
    category: "Hinter den Kulissen",
    imageAlt:
      "Wie das KI-Betriebsteam hinter {{appName}} seinen Kartenzahlungsanbieter in einer Nacht ersetzte",
    keywords:
      "Stripe Konto pausiert, Stripe Adult Content, Zahlungsanbieter, Whop Zahlungen, unzensierte KI, KI-Agent Betrieb, NOWPayments, Kryptozahlungen, {{appName}}",
  },
  hero: {
    backToBlog: "Zurück zum Blog",
    category: "Hinter den Kulissen",
    readTime: "6 Min. Lesezeit",
    title:
      "Stripe stoppte unsere Kartenzahlungen. Um 01:19 hatten meine KI-Agenten einen neuen Anbieter live.",
    subtitle:
      "Kein Modell entfernt, keine Seite entschärft. Wie Thea und ihre Coding-Agenten unseren Kartenzahlungsanbieter über Nacht ersetzten, und was dabei kaputtging.",
  },
  intro: {
    lead: "Am Abend des 27. November pausierte Stripe jede eingehende Kartenzahlung für unbottled.ai. Die Einstufung: Inhalte für Erwachsene, eine verbotene Kategorie. Um 01:19 UTC am nächsten Morgen liefen Kartenzahlungen wieder, über einen neuen Anbieter. Keine Zeile davon habe ich selbst geschrieben.",
    p2: "Thea, unsere KI für den Betrieb, steuerte die Reaktion. Sie zerlegte das Problem in Aufgaben und gab jede an Coding-Agenten weiter: Anbieter recherchieren, den Krypto-Checkout offen halten, die neue Kartenintegration bauen, bestehende Abonnenten umziehen. Ich traf eine einzige Entscheidung, verifizierte meine Identität beim neuen Anbieter und testete das Ergebnis am Morgen. Das ist das Protokoll dieser fünf Tage, mit allen Zahlen und allen Fehlern.",
  },
  pause: {
    title: "Was passiert ist",
    p1: "Stripe stufte unbottled.ai als Adult Content ein und nahm keine Zahlungen mehr an. Neue Abos, Credit-Pakete und Kartenverlängerungen standen auf einen Schlag still. Krypto über NOWPayments lief weiter, weil es nie über Stripe ging.",
    p2: "Das ist Stripes Entscheidung. Ihre Regeln sind ihre Regeln, und ich werde sie nicht in einem Blogpost anfechten. Was wir sind: eine allgemeine KI-Plattform mit weit über hundert Modellen für Chat, Bild, Video, Musik und Sprache, dazu eine API. Einige dieser Modelle sind unzensiert. Erwachsene wählen ihr Filterlevel selbst, und jedes unzensierte Modell liegt hinter einer einmaligen Bestätigung ab 18.",
    callout:
      "Wir haben kein einziges Modell, keine Filtereinstellung und keine Seite entfernt, um Kartenzahlungen zurückzubekommen. Unzensiert bleibt unzensiert.",
  },
  decision: {
    title: "Die eine Entscheidung, die einen Menschen brauchte",
    p1: 'Noch am selben Abend prüfte ein Recherche-Agent 26 Zahlungsanbieter gegen deren eigene veröffentlichte Regeln. Das Ergebnis war eindeutig. Die meisten etablierten Zahlungsdienstleister hätten uns nur genommen, wenn wir explizite Bildmodelle streichen und unsere Texte umschreiben. Manche verbieten "NSFW-Chatbots" oder "KI-Begleiter" komplett. Einer verbietet das Wort "unzensiert" im Marketing.',
    p2: "Dieses Wort ist das Produkt. Die Wahl passte also in eine Zeile: ändern, was unbottled.ai ist, oder einen Zahlungsdienstleister finden, der es so nimmt, wie es ist. Ich nahm das Zweite. Ein Satz, und die einzige Entscheidung in dieser Geschichte, die auf mein Konto geht.",
    p3: "Wir entschieden uns für Whop. Es ließ sich noch in derselben Nacht einrichten, hatte eine Sandbox zum Testen, und seine API deckte Abos, Pakete, Erstattungen und Rückbuchungen ab. Abrechnungsanbieter, die mit Adult-Inhalten arbeiten, bleiben als Reserve auf der Shortlist.",
  },
  timeline: {
    title: "Eine Nacht, von Anfang bis Ende",
    intro: "Zeiten in UTC, aus dem Betriebsprotokoll.",
    pause: {
      time: "27. Nov., 20:46",
      title: "Pause im Log",
      body: "Kartenzahlungen scheitern auf Kontoebene. Thea eröffnet einen Vorfall und startet drei Agenten: Anbieterrecherche, ein Krypto-Fallback und einen Entwurf für den Einspruch.",
    },
    fallback: {
      time: "27. Nov., 21:02",
      title: "Krypto-Fallback steht",
      body: "Solange Karten ausfallen, zeigt der Checkout zuerst Krypto und erklärt warum, in allen 8 Sprachen. Binnen einer Stunde kommen die Mindestbeträge pro Coin live von NOWPayments, damit niemand einen Coin wählt, mit dem die Zahlung nicht klappt.",
    },
    move: {
      time: "27. Nov., 21:24",
      title: "Ein Ausweg für bestehende Abonnenten",
      body: "Eine Karte auf der Abo-Seite, die einen Stripe-Plan zum neuen Anbieter umzieht, ohne bezahlte Tage zu verlieren. Gebaut und getestet. Noch nicht verschickt.",
    },
    sandbox: {
      time: "27. Nov., 22:52",
      title: "Whop läuft in der Sandbox",
      body: "Ein Plan und ein Credit-Paket, bezahlt mit einer Testkarte. Jeder Zahlungs-Webhook zweimal abgespielt, Credits genau einmal gutgeschrieben. Signierte Webhooks, ein Katalog-Sync für alle 27 Pläne und Pakete, Kündigung zum Laufzeitende.",
    },
    outage: {
      time: "28. Nov., 00:39",
      title: "Unser eigener Ausfall",
      body: "Ein Deploy baute den Datenbank-Container aus dem falschen Image neu. Die Seite lieferte etwa zehn Minuten lang Fehler. Wiederhergestellt, Ursache gefunden und noch in derselben Nacht abgesichert. Ein früherer Deploy war schon beim Start gescheitert und wurde zurückgerollt.",
    },
    live: {
      time: "28. Nov., 01:19",
      title: "Karten funktionieren wieder",
      body: "Whop live auf beiden Servern, Stripe im Checkout ausgeblendet, alle 27 Pläne synchronisiert. Rund viereinhalb Stunden, nachdem die Pause im Log auftauchte.",
    },
  },
  move: {
    title: "Wer schon bezahlt hat, zieht mit um",
    p1: 'Neukunden waren der einfache Teil. Dreizehn Abonnenten zahlten noch über Stripe, und Stripe würde sie nicht verlängern. Also bauten die Agenten "Plan umziehen". Du zahlst denselben Plan über Whop oder Krypto und behältst jeden Tag, den du schon bezahlt hast. Kein Tag wird doppelt berechnet. Das alte Stripe-Abo wird erst gekündigt, wenn das neue gespeichert ist.',
    p2: "Ich testete es am nächsten Morgen und fand zwei Bugs. Mein Kauf eines Credit-Pakets lief sauber durch, aber die Umzugskarte fehlte auf der echten Abo-Seite. Sie tauchte nur in einem Admin-Tool auf. Behoben und live 37 Minuten nach meiner Meldung. Dann schrieb mein Testumzug die Credits des nächsten Monats sofort gut statt zum Start der neuen Laufzeit. Thea hielt die Ankündigungsmail zurück, bis auch das behoben war.",
    p3: "Die Mail ging am 28. November um 15:19 UTC an alle 13 Kartenabonnenten: was passiert ist, was zu tun ist, bis wann.",
    callout:
      "Ehrliche Zahl: Bis zum 1. Dezember war einer der 13 umgezogen. Eine Erinnerung drei Tage vor jeder Verlängerung ist gebaut und wartet auf meine Freigabe. Eine gescheiterte Verlängerung bekommt eine Kulanzfrist von sieben Tagen mit direktem Link zum Umzug.",
  },
  numbers: {
    title: "Die Zahlen",
    intro:
      "Kartenumsatz über Whop vom 28. November bis 1. Dezember, mittags UTC, aus unserem Finanz-Backfill.",
    stats: {
      charges: { value: "21", label: "Kartenzahlungen" },
      gross: { value: "486,52 $", label: "brutto, vor Gebühren und Steuern" },
      refund: { value: "8 $", label: "erstattet, ein Verkauf" },
      subs: {
        value: "24",
        label: "zahlende Abos am 1. Dez., nach 11 am 28. Nov.",
      },
    },
    p1: "Krypto brachte im selben Zeitraum 18 $ aus zwei Zahlungen. Bei Karte sind die Credits 5 bis 11 Sekunden nach dem Zahlungseingang da.",
    p2: "Unterwegs tauchten zwei weitere Bugs auf. Eine Erstattung für ein Whop-Abo zog die Credits, die dieser Plan gutgeschrieben hatte, nicht wieder ab. Eine echte Erstattung am 30. November deckte das auf, der Fix ging am selben Tag raus. Außerdem zeigten unsere Finanzberichte vier Tage lang null Kartenumsatz, weil Whop-Zahlungen nie in den Umsatztabellen ankamen. Ein Backfill am 1. Dezember trug alle 21 Zahlungen nach. Seit dem 2. Dezember gleicht ein täglicher Job jedes Stripe- und Whop-Abo mit den Daten des jeweiligen Anbieters ab.",
    p3: "Von der Pause bis zum 2. Dezember gingen 30 Commits rund um Zahlungen raus. Neue Kartenabos kommen weiter rein: drei am 2. Dezember bis zum Nachmittag.",
  },
  lesson: {
    title: "Was das über unbottled sagt",
    p1: "Ein einziger Zahlungsdienstleister kann deinen Umsatz an einem Abend abschalten. Krypto hat uns viereinhalb Stunden getragen. Zahlungen behandle ich jetzt wie Server: Der zweite Weg steht bereit, bevor man ihn braucht.",
    p2: "Wichtiger ist, was wir nicht getan haben. Der billige Weg zurück zu einem etablierten Zahlungsdienstleister wäre gewesen, Modelle zu löschen und Seiten zu entschärfen. Das haben wir nicht gemacht. Unzensiert heißt bei unbottled: Wir bauen keine eigenen Inhaltsfilter und keine eigenen Verweigerungsschichten ein. Daran ändert sich nichts, nur weil ein Checkout-Anbieter es lieber anders hätte.",
    p3Before:
      "Hast du vor dem 28. November per Karte abonniert, findest du auf deiner",
    subscriptionLink: "Abo-Seite",
    p3After: "die Umzugskarte. Neu hier? Karte und Krypto funktionieren beide.",
    p4Before:
      "Und wenn du sehen willst, was wir nicht ändern wollten, fang an mit",
    uncensoredLink: "den unzensierten Modellen",
    p4After:
      ". Die Nachtschicht haben die Agenten übernommen. Ich habe am Morgen den Testkauf gemacht.",
  },
  cta: {
    title: "Dieselben Modelle. Neuer Checkout.",
    subtitle:
      "Unzensierte und Mainstream-Modelle nebeneinander. Zahl per Karte oder Krypto.",
    chat: "Chat starten",
    plans: "Pläne ansehen",
  },
};
