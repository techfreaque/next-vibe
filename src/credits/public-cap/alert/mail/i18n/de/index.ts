import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  briefWait: "Gratis-Anfragen mussten kurz warten",
  hourClosed: "Gratis-Kontingent für diese Stunde aufgebraucht",
  resumed: "Gratis-Anfragen mussten beim Neustart warten",
  onPace:
    "Kein Handlungsbedarf. Das Tageskontingent liegt im Plan, um {{time}} waren {{percent}} verbraucht.",
  delayed: "Verzögerte Versuche",
  previousHour: "Vorherige Stunde: {{count}}",
  visitors: "Besucher mit Wartezeit",
  waitOffered: "Angekündigte Wartezeit",
  waitMax: "Bis zu {{duration}}",
  abandoned: "Keine erfasste Chataktivität innerhalb von {{hours}} Stunden",
  notMeasured: "Nicht erfasst",
  delayedByHour: "Verzögerte Versuche nach Stunde",
  peak: "Die meisten Verzögerungen gab es um {{time}} mit {{count}} Versuchen.",
  quotaUsed: "Verbrauchtes Gratis-Kontingent",
  reviewPace:
    "Prüfe das Tageskontingent, wenn der Gratis-Zugang bis zum Reset halten soll.",
  projection: "Bei diesem Tempo reicht es bis etwa {{time}}.",
  monitor: "Derzeit ist nichts zu tun.",
  closed:
    "Der Gratis-Zugang ist ab {{time}} wieder verfügbar. Gekaufte Credits sind weiterhin nutzbar.",
  pace: "Credits pro Stunde",
  action: "Was jetzt zu tun ist",
  review:
    "Prüfe das Kontingent, falls der Gratis-Zugang früher wieder verfügbar sein soll.",
  zone: "Zeitzone",
  reset: "Tageskontingent wird zurückgesetzt",
  allowance: "Credit-Kontingent",
  report: {
    runsOut: {
      subject:
        "Gratis-Credits reichen bis etwa {{time}}, rund {{count}} neue Leute gingen leer aus",
      subjectShort: "Gratis-Credits reichen nur bis etwa {{time}}",
      summary:
        "Um {{now}} sind {{used}} von {{cap}} Gratis-Credits für heute verbraucht. Beim Tempo der letzten Stunden reicht der Rest bis etwa {{time}}, das ist {{hours}} Stunden vor dem Neustart um {{reset}}.",
      ifNothing:
        "Von etwa {{time}} bis {{reset}} bekommt niemand Gratis-Antworten. Käufer sind nicht betroffen.",
    },
    usedUp: {
      subject:
        "Gratis-Credits aufgebraucht, bis {{reset}} keine Gratis-Antworten",
      summary:
        "Alle {{cap}} Gratis-Credits für heute waren um {{time}} weg. Um {{reset}} öffnet der Gratis-Chat wieder.",
      ifNothing:
        "Der Gratis-Chat bleibt bis {{reset}} zu. Käufer sind nicht betroffen.",
    },
    solved: {
      subject: "Gelöst: Die Gratis-Credits reichen wieder",
      summary:
        "{{used}} von {{cap}} Gratis-Credits wurden verbraucht. {{count}} neue Leute bekamen an dem Tag keine Antwort.",
    },
    effects: {
      without: "Neue Leute ohne Antwort heute",
      waited: "Wiederkehrer, die heute warten mussten",
      people: "Leute mit Gratis-Antworten",
      signups: "Neue Konten",
      buyers: "Gratis-Credits, die Käufer heute verbraucht haben",
      all: "Alle Gratis-Credits heute, mit Käufern",
      allOf: "{{total}} von höchstens {{ceiling}}",
      cost: "Kosten der Gratis-Credits",
      newPerHour: "Neue Leute mit Antwort pro Stunde",
    },
    cause: {
      people: "Mehr Leute als gestern um diese Zeit: {{now}} statt {{before}}.",
      use: "Jeder verbraucht mehr als gestern: {{now}} Credits statt {{before}}.",
      cap: "Zahl der Leute und Verbrauch sind wie gestern. {{cap}} Credits am Tag sind dafür zu wenig.",
      unknown: "Von gestern gibt es keinen Verbrauch zum Vergleichen.",
      group: "{{name}}: {{now}} Credits, gestern {{before}}",
    },
    raise: {
      title: "Gratis-Credits auf {{cap}} am Tag anheben",
      effect:
        "Gilt sofort und bleibt, bis es jemand ändert. Kostet höchstens {{usd}} mehr am Tag.",
      enough: "Beim jetzigen Tempo reicht das bis zum Neustart.",
      short:
        "Auch dann ist gegen {{time}} Schluss. Mehr als {{limit}} braucht das Ja des Inhabers.",
      link: "Menge ändern",
    },
    waves: {
      title: "Prüfen, ob die neuen Konten echte Leute sind",
      effect:
        "Heute {{now}} neue Konten, gestern {{before}}. Zeigt Anmeldewellen der letzten 2 Tage und ändert nichts.",
      link: "Anmeldewellen",
    },
    look: {
      title: "Nachsehen, wer die Gratis-Credits verbraucht",
      effect: "Zeigt die Zahlen von heute und ändert nichts.",
    },
  },
};
