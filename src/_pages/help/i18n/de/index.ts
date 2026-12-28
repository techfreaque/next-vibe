import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  nav: {
    home: "Startseite",
  },
  breadcrumb: "Hilfe",
  meta: {
    contact: {
      title: "Hilfe zu {{appName}}: Credits, Chat und API",
      description:
        "Wie nutzt du Credits, startest einen unzensierten Chat oder findest deinen API-Schlüssel? Bei offenen Fragen hilft dir der Support von {{appName}}.",
      category: "Support",
      imageAlt: "{{appName}} Hilfe-Center",
      keywords:
        "{{appName}} Hilfe, {{appName}} FAQ, KI-Chat Support, unzensierte KI Hilfe, KI-Credits, KI-API Zugang",
      ogTitle: "Unzensierte KI Hilfecenter | {{appName}}",
      ogDescription:
        "Schnelle Antworten zu unzensierten KI-Modellen, Gratis-Credits, Privatsphäre, API-Keys und Self-Hosting plus Support.",
      twitterTitle: "Unzensierte KI Hilfecenter | {{appName}}",
      twitterDescription:
        "Antworten zu unzensierten KI-Modellen, Gratis-Credits, API und direktem Support.",
    },
  },
  pages: {
    help: {
      title: "Wie können wir helfen?",
      subtitle:
        "Erst die schnellen Antworten. Ratgeber für die Details. Ein Mensch, wenn du einen brauchst.",
      guide: {
        title: "Frag den Website-Wegweiser",
        body: "Öffne einen Chat mit einer Übersicht der Website. Frag nach der passenden Seite oder den ersten Schritten.",
        open: "Wegweiser-Chat öffnen",
        apiKeys: "API-Schlüssel",
        prompt:
          "Hilf mir bei der Nutzung von {{appName}}. Frag mich zuerst, was ich vorhabe. Erkläre dann kurz den nächsten Schritt und verlinke die passende Seite aus der folgenden Übersicht. Sag mir, wann ich den Support brauche.",
      },
      topics: {
        title: "Schnell zum Ziel",
        models: {
          title: "Modelle",
          body: "{{modelCount}} Chat-Modelle nach Preis, Kontext und Zensurgrad vergleichen.",
        },
        uncensored: {
          title: "Unzensierter KI-Chat",
          body: "Welche unzensierten Modelle direkt antworten und wie du startest.",
        },
        skills: {
          title: "Skills",
          body: "Fertige Spezialisten und Charaktere. Oder bau dir deinen eigenen.",
        },
        studio: {
          title: "Media Studio",
          body: "Bilder, Video, Musik, Sprachausgabe und Transkription an einem Ort.",
        },
        pricing: {
          title: "Tarife und Credits",
          body: "Was ein Tarif enthält, wie Credits funktionieren und wie du aufstockst.",
        },
        api: {
          title: "API-Doku",
          body: "OpenAI- und Anthropic-kompatible Endpunkte mit Beispielen zum Kopieren.",
        },
        selfHost: {
          title: "Selbst hosten",
          body: "Deine eigene Instanz aus dem Open-Source-Code betreiben.",
        },
        security: {
          title: "Sicherheit & Daten",
          body: "Hosting in Deutschland, TLS, aktueller Stand im Ruhezustand und AVV.",
        },
      },
      directSupport: {
        title: "Direkter Support",
        footerLabel: "Hilfe & Support",
        note: "Kontaktformular und E-Mail gehen direkt an unser Team, dazu gibt es Discord für Community-Fragen. Live-Chat oder Telefon-Support bieten wir nicht an.",
        formCta: "Nachricht schreiben",
        statusCta: "Dienststatus",
      },
      info: {
        title: "Noch Fragen? Schreib uns",
        intro:
          "Nachricht unten abschicken oder uns direkt erreichen. Wir lesen jede Anfrage.",
        discord: "Discord",
      },
      notAllowed: {
        title: "Was nicht erlaubt ist",
        intro:
          "Wir bauen keine eigenen Filter ein. Anstößige, aber legale Inhalte sind erlaubt. Folgendes ist rechtswidrig, egal welches Modell du nutzt, und auf {{appName}} verboten:",
        items: {
          csam: "Sexuelle Darstellungen von Minderjährigen in jeder Form, auch gezeichnet, fiktiv oder KI-generiert.",
          intimate:
            "Nackt- oder Sexbilder, Videos oder Audios einer echten Person ohne deren Einwilligung, Deepfakes eingeschlossen.",
          deepfakes:
            "Gefälschte Bilder oder Stimmklone echter Menschen, die als echt ausgegeben werden, um zu täuschen, zu verleumden, zu belästigen oder zu erpressen.",
          impersonation:
            "Sich als echte Person, Firma oder Behörde ausgeben, um zu betrügen oder Zugangsdaten abzufischen.",
          otherLaw:
            "Alles andere, was gegen geltendes Recht verstößt, etwa Aufrufe zu Gewalt.",
        },
        consequences:
          "Erfahren wir davon, können wir die Inhalte löschen und das Konto ohne Vorwarnung schließen. Wo das Gesetz es verlangt, vor allem bei Darstellungen sexuellen Kindesmissbrauchs, melden wir es den Behörden.",
        link: "Alle Regeln in unseren Nutzungsbedingungen",
      },
      guides: {
        title: "Beliebte Ratgeber",
      },
      faq: {
        title: "Häufige Fragen",
        more: "Mehr dazu",
        questions: {
          q1: {
            question: "Was ist {{appName}}?",
            answer:
              "{{appName}} ist eine KI-Chat-Plattform mit {{modelCount}} Modellen: Mainstream, offen und unzensiert. Du wählst das Modell und damit, wie viel Filter du willst. Dazu kommen Skills, Ordner, Mediengenerierung und eine API.",
          },
          q2: {
            question: "Welche Zahlungsmethoden gibt es?",
            answer:
              "Karte über Whop, dazu Krypto (Bitcoin, Ethereum, Stablecoins) über NOWPayments. Tarife gibt es ab {{subscriptionPrice}} im Monat. Credit-Pakete sind die Aufstockung für Abonnenten.",
          },
          q3: {
            question: "Wie funktioniert das Credit-System?",
            answer:
              "Jedes Modell kostet Credits pro Nutzung. Zum Start gibt es Gratis-Credits. Bei monatlicher Zahlung gibt es pro Tarif neue Credits: {{subscriptionPrice}} für {{subscriptionCredits}}, {{plusPrice}} für {{plusCredits}}, {{proPrice}} für {{proCredits}}, {{ultraPrice}} für {{ultraCredits}}. Mehr gebraucht? Abonnenten stocken mit Credit-Paketen auf ({{packPrice}} für {{packCredits}} Credits). Paket-Credits verfallen nie und laufen mit allen {{modelCount}} KI-Modellen.",
          },
          q4: {
            question: "Sind meine Daten privat und sicher?",
            answer:
              "Private Ordner siehst nur du. Im Inkognito-Modus landet der Chatverlauf nicht auf unseren Servern, generierte Mediendateien werden dort aber gespeichert. In den Einstellungen exportierst du alle Daten oder löschst dein Konto samt der verknüpften personenbezogenen Daten. Wir verkaufen deine Daten nie.",
          },
          q5: {
            question: "Kann ich es ohne Konto testen?",
            answer:
              "Ja. Gäste bekommen bis zu {{freeCreditsGuest}} Gratis-Credits pro Monat. Mit einem kostenlosen, bestätigten Konto werden es {{freeCreditsSignedIn}}, mit bestätigtem Newsletter-Abo {{freeCreditsMax}}.",
          },
          q6: {
            question:
              "Was unterscheidet abliterierte von unzensierten Modellen?",
            answer:
              "Abliterierte Modelle sind Mainstream-Modelle, denen das Verweigern abtrainiert wurde: Sie antworten, statt auszuweichen. Uncensored LM ist anders: Es wurde mit Büchern und Dokumenten trainiert, die im Mainstream-Internet verbannt sind. Das Ergebnis ist ein Modell mit gegenläufigen politischen Ansichten.",
          },
          longChats: {
            question:
              "Wie kann ich einen langen Chat oder eine Kampagne behalten?",
            answer:
              "Starte im Ordner Privat, damit der Chat in deinem Konto gespeichert wird. Inkognito-Chats bleiben in dem Browser, den du benutzt hast. Lade deshalb eine Kopie herunter, bevor du Websitedaten löschst oder den Browser wechselst. Wähle im Chatmenü Exportieren und dann Markdown (lesbar) oder JSON (alle Daten). Wenn die KI ältere Nachrichten zusammenfasst, kannst du die Originale weiterhin im Chat lesen. Halte wichtige Details in Cortex unter Dokumente fest. Bitte die KI, das Kampagnenprotokoll zu Beginn jeder Sitzung zu lesen und am Ende zu aktualisieren. In den Einstellungen eines Favoriten oder eines eigenen Skills kannst du das Kontextgedächtnis bis zur Modellgrenze erhöhen. Mehr Chatverlauf kann jede Antwort verteuern.",
          },
          q7: {
            question: "Wie bekomme ich API-Zugang?",
            answer:
              "API-Schlüssel werden mit deinem ersten Kauf freigeschaltet, egal ob Tarif oder Credit-Paket. Gratis-Credits schalten die API nicht frei. Danach legst du in deinem Konto einen Schlüssel an und richtest jeden OpenAI- oder Anthropic-Client auf unsere Basis-URL.",
          },
          q8: {
            question:
              "Kann ich {{appName}} auf meinem eigenen Server betreiben?",
            answer:
              "Ja. Der Code ist Open Source. Repository klonen, bun i und vibe dev ausführen, den Rest der Einrichtung erledigst du im Browser. Deine Instanz lässt sich mit deinem {{appName}}-Konto verbinden.",
          },
          q9: {
            question: "Kann die KI selbstständig arbeiten, so wie Codex?",
            answer:
              "Ja. Im Chat erledigt sie bis zu {{steps}} Tool-Schritte pro Antwort, ohne nachzufragen: Sie sucht im Web, liest Seiten, legt Erinnerungen und Dokumente an und erzeugt Bilder oder Videos. Das Limit stellst du in den Chat-Einstellungen zwischen {{minSteps}} und {{maxSteps}} ein. Autopilot arbeitet zu festen Zeiten an deinen offenen Aufgaben weiter, während du weg bist. Für Code übergibt eine selbst gehostete Instanz Aufgaben an Claude Code, Codex oder OpenCode auf deinem eigenen Rechner.",
          },
          q10: {
            question: "Warum dauert eine Antwort manchmal so lange?",
            answer:
              "Manche Modelle denken erst nach, bevor sie schreiben, und große Modelle antworten langsamer, wenn ihr Anbieter ausgelastet ist. Solange das Modell arbeitet, zeigt der Chat „Denkt nach…“ oder „Antwort kommt…“. So siehst du, dass noch etwas passiert. Ist ein Anbieter überlastet oder sein Kontingent erschöpft, versuchen wir es automatisch erneut. Bricht die Verbindung zum Anbieter ab, bekommst du sofort eine klare Meldung und kannst es neu versuchen oder das Modell wechseln. Bereits Erledigtes bleibt erhalten. Es soll schneller gehen? Nimm ein kleineres Modell.",
          },
          q11: {
            question: "Gibt es eine mobile App?",
            answer:
              "{{appName}} funktioniert in jedem mobilen Browser auf iOS und Android mit denselben Chat-, Media-Studio- und Kontofunktionen. Derzeit gibt es keine veröffentlichte App im App Store oder bei Google Play. Das Open-Source-Repository von next-vibe enthält ein Expo-/React-Native-Ziel in der Beta, das Entwickler selbst aus dem Quellcode bauen können.",
          },
        },
      },
    },
  },
};
