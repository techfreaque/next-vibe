import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  cases: {
    wave: {
      subject: "{{count}} automatische Anmeldungen am {{day}}",
      summary:
        "Ein Skript hat am {{day}} {{count}} Konten angelegt. An dem Tag gab es {{all}} Anmeldungen, normal sind {{normal}}.",
      ifNothing:
        "Mehr passiert nicht. Die Konten teilen sich ein Guthaben, und kaufen geht weiterhin.",
    },
    limits: {
      subject:
        "Limits für Gratis-Credits {{count}} Mal in einer Stunde erreicht",
      summary:
        "In einer Stunde sind {{count}} Versuche aus {{networks}} Netzen an unsere Limits für Gratis-Credits gestoßen. Die Limits haben gehalten.",
      ifNothing:
        "Es fällt nichts aus. Jeder kann sich weiter anmelden und kaufen.",
    },
  },
  cause: {
    unopened:
      "Anmeldecodes wurden angefordert, ohne dass unsere App je in einem Browser lief. Das macht nur ein Skript.",
    pattern:
      "Die Konten entstanden in kurzer Zeit auf dieselbe Weise: {{label}}",
    limits: "Am häufigsten: {{limit}} ({{network}}).",
  },
  limit: {
    accounts: "zu viele Konten in einem Netz",
    signups: "zu viele Anmeldungen in einem Netz",
    hosting: "zu viele Konten bei einem Hoster",
    visitors: "zu viele Besucher auf einer Adresse",
    related: "zusammengehörige Besucher teilen sich ein Guthaben",
  },
  steps: {
    shared: {
      title: "Die Konten teilen sich ein Gratis-Guthaben",
      effect:
        "Sie können die Gratis-Credits nicht vervielfachen. Gekaufte Credits bleiben beim jeweiligen Konto, und niemand ist gesperrt.",
    },
    look: {
      title: "Prüfen, ob echte Personen dabei sind",
      effect:
        "Zeigt die Welle und wie viele ihrer Konten wirklich genutzt werden. Ändert nichts.",
      link: "Wellen öffnen",
    },
    undo: {
      title: "Die Welle freigeben, falls es echte Personen sind",
      effect:
        "Jedes Konto bekommt sein eigenes Gratis-Guthaben zurück, und die Regel lässt diese Welle dauerhaft in Ruhe.",
      link: "Freigabe öffnen",
    },
    report: {
      title: "Die Netze ansehen",
      effect: "Prüfen, ob eine Schule oder Firma dabei ist. Ändert nichts.",
      link: "Bericht öffnen",
    },
  },
  figures: {
    accounts: "Konten",
    credits: "Verbrauchte Gratis-Credits",
    cost: "Kosten für uns",
    signups: "Anmeldungen an dem Tag",
    signals: "Versuche",
    networks: "Netze",
    wave: "Welle",
  },
  tables: {
    networks: "Netze",
    limit: "Limit",
    count: "Versuche",
  },
  over: {
    subject: "Gelöst: {{subject}}",
    wave: "Es kamen keine Konten mehr dazu. Am Ende haben {{count}} Konten {{credits}} Gratis-Credits verbraucht, das hat uns {{cost}} gekostet.",
    limits: "Die Versuche haben aufgehört. Es ist nichts mehr zu tun.",
  },
};
