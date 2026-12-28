import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  coverage:
    "Für {{priced}} von {{total}} Credits liegen Anbieterpreise vor. Der Rest ist zum Standardsatz vor Aufschlag geschätzt.",
  accounts: "Angemeldete Konten",
  usage:
    "{{used}} von {{cap}} gemeinsamen Tagescredits verbraucht ({{percent}}).",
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
  dayUsed: "Gratis-Kontingent um {{time}} zu {{percent}} verbraucht",
  exhausted: "Gratis-Kontingent um {{time}} erschöpft",
  projection: "Bei diesem Tempo reicht es bis etwa {{time}}.",
  lasts:
    "Bei diesem Tempo reicht es bis zur nächsten Freigabe des Tageskontingents.",
  monitor: "Derzeit ist nichts zu tun.",
  closed:
    "Der Gratis-Zugang ist ab {{time}} wieder verfügbar. Gekaufte Credits sind weiterhin nutzbar.",
  used: "Verbrauchte Credits",
  left: "Verbleibende Credits",
  pace: "Credits pro Stunde",
  sameTime: "Gestern zur selben Uhrzeit",
  missing: "Kein Vergleichsverbrauch erfasst",
  people: "Personen mit Gratis-Verbrauch",
  signups: "Neuanmeldungen",
  perPerson: "Credits pro Person",
  provider: "Geschätzte Anbieterkosten",
  fullLimitCost: "{{amount}} bei voller Ausschöpfung des Tageslimits",
  threshold: "Meldeschwelle",
  action: "Was jetzt zu tun ist",
  review:
    "Prüfe das Kontingent, falls der Gratis-Zugang früher wieder verfügbar sein soll.",
  zone: "Zeitzone",
  share: "Anteil am Verbrauch",
  yesterday: "Gestern",
  model: "Modell",
  country: "Land",
  source: "Anmeldequelle",
  network: "Netzwerk",
  reset: "Tageskontingent wird zurückgesetzt",
  breakdown: "Erfasster Verbrauch nach Quelle",
  allowance: "Credit-Kontingent",
};
