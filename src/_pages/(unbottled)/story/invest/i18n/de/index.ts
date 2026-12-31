import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "In {{appName}} investieren",
  meta: {
    title: "In {{appName}} investieren: unzensierte KI",
    description:
      "Bei {{appName}} entscheidet der Nutzer, was KI beantworten darf. Wer zahlt, was wir verdienen, was schiefgehen kann. Tickets ab {{ticket}}.",
    category: "Investieren",
    imageAlt: "In {{appName}} investieren",
    keywords:
      "in {{appName}} investieren, KI-Startup, unzensierte KI, Business Angel, Open-Source-KI",
  },
  hero: {
    eyebrow: "In {{appName}} investieren",
    title: "Investiere in KI, die antwortet.",
    subtitle:
      "{{appName}} vereint {{catalogChatCount}} Chat-Modelle in einem Konto, von streng bis unzensiert. Dazu kommen Modelle für Bilder, Videos und Musik. Welches antwortet, bestimmt der Nutzer. Wir reden ihm nicht hinein.",
    cta: "Schreib uns",
    ticket: "Tickets ab {{ticket}}",
  },
  choice: {
    title: "Eine Frage. Wer soll sie beantworten?",
    tiers: {
      mainstream: "Die Filter der Hersteller bleiben an.",
      open: "Vom Hersteller für alle freigegeben.",
      uncensored:
        "Weichen nicht aus. Nutzer bestätigen einmal, dass sie volljährig sind.",
    },
    link: "Alle Modelle ansehen",
  },
  who: {
    title: "Wer nutzt das, und wer zahlt?",
    intro:
      "Menschen, die andere KIs abgewiesen haben. Ausprobieren kostet nichts. Wem {{freeCredits}} kostenlose Credits im Monat nicht reichen, der nimmt einen Tarif.",
    items: {
      blunt: {
        title: "Menschen mit direkten Fragen",
        body: "Zu Gesundheit, Recht, Politik oder Sex. Sie wollen eine Antwort und keine Belehrung.",
      },
      writers: {
        title: "Autoren",
        body: "Ein Schurke muss ein Schurke sein dürfen. Eine KI, die mitten in der Szene aussteigt, hilft ihnen nicht.",
      },
      builders: {
        title: "Entwickler und Firmen",
        body: "Sie binden unsere Modelle in ihre eigene Software ein oder betreiben die ganze Plattform auf dem eigenen Server.",
      },
    },
  },
  why: {
    title: "Warum jetzt, und warum wir?",
    items: {
      models: {
        title: "Gute Modelle sind frei verfügbar",
        body: "Starke KI-Modelle kann heute jeder herunterladen, manche schon ohne eingebaute Verweigerung. Niemand muss mehr ein großes Labor um Erlaubnis bitten.",
      },
      live: {
        title: "Das Produkt läuft",
        body: "{{appName}} ist seit {{foundedYear}} online. Probier es aus und lies den Code, bevor du uns schreibst.",
      },
      team: {
        title: "Ein Gründer, viele KI-Agenten",
        body: "Unsere Agenten schreiben Code, beantworten Supportanfragen und beheben Fehler. Über Geld, Recht und Design entscheidet der Gründer. So bauen wir viel und zahlen wenig Gehälter.",
      },
    },
    teamLink: "So arbeiten wir mit Agenten",
  },
  moat: {
    title: "Warum machen das nicht die Großen?",
    items: {
      rules: {
        title: "Sie müssen es allen recht machen",
        body: "Schulen, Banken und Behörden nutzen dieselbe KI. Also richten sich die Regeln nach dem vorsichtigsten Kunden.",
      },
      labs: {
        title: "Sie verkaufen ihre eigenen Modelle",
        body: "Bei uns stehen Modelle aus {{catalogLabCount}} Laboren nebeneinander. Kein Labor schickt seine Kunden gern zur Konkurrenz.",
      },
      open: {
        title: "Ihr Code bleibt unter Verschluss",
        body: "Unserer ist Open Source. Jeder kann prüfen, was mit einer Frage passiert, oder die Plattform ohne uns betreiben.",
      },
    },
  },
  income: {
    title: "Wie verdient {{appName}} Geld?",
    intro:
      "Jede Antwort kostet Credits. Ein Credit ist {{creditValue}} wert. Gekauft werden sie im Monatstarif.",
    items: {
      free: {
        title: "Kostenlos",
        body: "{{guestCredits}} Credits im Monat ohne Konto, {{freeCredits}} mit Konto, {{maxCredits}} mit unserem Newsletter. Ohne Karte.",
      },
      plans: {
        title: "Tarife",
        body: "{{planList}} im Monat. Je größer der Tarif, desto mehr Credits.",
      },
      packs: {
        title: "Nachkaufen",
        body: "{{packCredits}} weitere Credits für {{packPrice}}, für alle, die schon einen Tarif haben.",
      },
      margin: {
        title: "Was bei uns bleibt",
        body: "Der Preis einer Antwort deckt das Modell, die Zahlungsgebühren, die Server und die kostenlosen Credits. Und es bleibt etwas für uns übrig.",
      },
      referrals: {
        title: "Was wir teilen",
        body: "Bis zu {{totalPct}} einer Zahlung gehen an die Leute, die den Kunden geworben haben.",
      },
    },
  },
  money: {
    title: "Was passiert mit deinem Geld?",
    items: {
      reach: {
        title: "Mehr Menschen finden uns",
        body: "Über die Suche, Creator und Communitys, in jeder Sprache, die wir anbieten.",
      },
      product: {
        title: "Mehr von ihnen bleiben",
        body: "Dank Skills, die Nutzer miteinander teilen, öffentlicher Chats und Werkzeugen, die ihnen Arbeit abnehmen.",
      },
      terms: {
        title: "Erst der Vertrag, dann das Geld",
        body: "Was du gibst, was du dafür bekommst und wofür wir es ausgeben, halten wir schriftlich fest, bevor Geld fließt.",
      },
    },
  },
  risks: {
    title: "Was kann schiefgehen?",
    intro: "Einiges. Lies das, bevor du uns schreibst.",
    items: {
      loss: {
        title: "Du kannst alles verlieren",
        body: "Wir sind ein junges Unternehmen. Investiere nur Geld, auf das du verzichten kannst.",
      },
      founder: {
        title: "Vieles hängt an einer Person",
        body: "Fällt der Gründer aus, können unsere Agenten seine Rolle nicht übernehmen.",
      },
      providers: {
        title: "Wir kaufen bei anderen ein",
        body: "Modellanbieter können Preise erhöhen oder ein Modell streichen. Wir arbeiten mit mehreren, spüren würden wir es trotzdem.",
      },
      law: {
        title: "Gesetze ändern sich",
        body: "Viele Staaten schreiben gerade eigene KI-Regeln. Bei unzensierter KI wird man genauer hinsehen als bei anderer.",
      },
      rivals: {
        title: "Andere können das auch",
        body: "Unser Code ist offen, und kleine Konkurrenten sind schnell. Wir müssen besser bleiben.",
      },
    },
  },
  start: {
    title: "Wie fängst du an?",
    steps: {
      write: {
        title: "Du schreibst uns",
        body: "Wer du bist, an welchen Betrag du ungefähr denkst und was du wissen willst.",
      },
      talk: {
        title: "Wir reden",
        body: "Du fragst. Wir zeigen dir auch Zahlen, die nicht auf dieser Seite stehen.",
      },
      decide: {
        title: "Du entscheidest",
        body: "Nimm dir Zeit und lass dich unabhängig beraten. Vereinbart ist erst etwas, wenn beide Seiten unterschrieben haben.",
      },
    },
    notice:
      "Diese Seite ist eine Einladung zum Gespräch. Sie ist kein Angebot zum Kauf von Anteilen oder anderen Wertpapieren, und wir versprechen keine Rendite.",
  },
};
