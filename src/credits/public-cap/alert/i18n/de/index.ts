import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  mail: {
    subject: "Tageslimit der kostenlosen Nutzung zu {{percent}} erreicht",
    hourly: "Kostenlose Nutzung: {{trigger}}",
    full: "Stundenkontingent aufgebraucht",
    refused: "Anfragen am Stundenlimit abgelehnt",
    step: "Aktuelle Freigabestufe aufgebraucht",
    reopen: "Anfragen warteten auf die nächste Stunde",
    usage:
      "{{used}} von {{cap}} gemeinsamen Tagescredits verbraucht ({{percent}}).",
    checked: "Geprüft um {{time}} UTC.",
    reset: "Das Tageskontingent wird um {{time}} UTC zurückgesetzt.",
    cost: "Geschätzte Anbieterkosten: {{used}} verbraucht, {{cap}} bei voller Nutzung.",
    coverage:
      "Für {{priced}} von {{total}} Credits liegen Anbieterpreise vor. Der Rest ist zum Standardsatz vor Aufschlag geschätzt.",
    raise: "Erhöhe das Tageslimit mit {{command}}.",
    top: "Größte Verbraucher nach Credits",
    pools: "Pools",
    users: "Angemeldete Konten",
    leads: "Besucher",
    consumers: "{{group}} mit erfasstem Verbrauch: {{count}}",
    effect:
      "Ist das Tageslimit erreicht, können Gäste und Konten ohne bezahltes Guthaben ihre übrigen kostenlosen Credits nach dem Zurücksetzen verwenden. Bezahlte Credits funktionieren weiter.",
    early:
      "Eine Anfrage kann schon früher abgelehnt werden, wenn ihre geschätzten Kosten das Restkontingent übersteigen.",
    slots: "Stundenkontingente (UTC), freigegeben in {{steps}} Stufen",
    elapsed:
      "Erste erfasste Überschreitung oder Ablehnung nach {{minutes}} Min.",
    refusals: "Ablehnungen",
    stepWait: "Wartefälle bis zur nächsten Stufe",
    reopenWait: "Wartefälle bis zur nächsten Stunde",
  },
  quotaAlertTitle: "Warnung zum Gratislimit",
  action: "Verbrauch prüfen",
  description:
    "Sobald 80 % oder 100 % des Gratis-Tageslimits erreicht sind, schickt Thea dem Betriebsteam eine E-Mail.",
  alertsSent: "Gesendete Warnungen",
  success: {
    title: "Verbrauch geprüft",
    description: "Die Prüfung ist abgeschlossen.",
  },
  errors: {
    failed: {
      title: "Verbrauch konnte nicht geprüft werden",
      description: "Die Ursache steht im Serverprotokoll.",
    },
  },
};
