import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  briefWait: "Des demandes gratuites ont attendu brièvement",
  hourClosed: "Le quota gratuit de l’heure est épuisé",
  resumed: "L’accès gratuit a repris progressivement",
  onPace:
    "Aucune intervention. À {{time}}, {{percent}} du quota quotidien était consommé, au rythme prévu.",
  delayed: "Tentatives retardées",
  previousHour: "Heure précédente : {{count}}",
  visitors: "Visiteurs ayant attendu",
  waitOffered: "Attente annoncée",
  waitMax: "Jusqu’à {{duration}}",
  abandoned: "Aucune activité de chat enregistrée dans les {{hours}} heures",
  notMeasured: "Non mesurés",
  delayedByHour: "Tentatives retardées par heure",
  peak: "Pic à {{time}}, avec {{count}} tentatives retardées.",
  quotaUsed: "Quota gratuit utilisé",
  reviewPace:
    "Vérifiez le quota si l’accès gratuit doit durer jusqu’au renouvellement.",
  projection: "À ce rythme, le quota sera épuisé vers {{time}}.",
  monitor: "Aucune intervention pour le moment.",
  closed:
    "L’accès gratuit reprend à {{time}}. Les crédits achetés restent utilisables.",
  pace: "Crédits par heure",
  action: "Que faire",
  review:
    "Vérifiez le quota si l’accès gratuit doit reprendre avant le renouvellement.",
  zone: "Fuseau horaire",
  reset: "Renouvellement du quota",
  allowance: "Quota de crédits",
  report: {
    runsOut: {
      subject:
        "Crédits gratuits épuisés vers {{time}}, environ {{count}} nouvelles personnes resteraient sans réponse",
      subjectShort: "Crédits gratuits épuisés vers {{time}}",
      summary:
        "À {{now}}, {{used}} des {{cap}} crédits gratuits du jour sont utilisés. Au rythme des dernières heures, le reste tient jusque vers {{time}}, soit {{hours}} heures avant la remise à zéro de {{reset}}.",
      ifNothing:
        "De {{time}} environ à {{reset}}, plus personne ne reçoit de réponse gratuite. Les acheteurs ne sont pas concernés.",
    },
    usedUp: {
      subject:
        "Crédits gratuits épuisés, aucune réponse gratuite avant {{reset}}",
      summary:
        "Les {{cap}} crédits gratuits du jour étaient épuisés à {{time}}. Le chat gratuit rouvre à {{reset}}.",
      ifNothing:
        "Le chat gratuit reste fermé jusqu’à {{reset}}. Les acheteurs ne sont pas concernés.",
    },
    solved: {
      subject: "Résolu : les crédits gratuits suffisent de nouveau",
      summary:
        "{{used}} crédits gratuits sur {{cap}} ont été utilisés. Nouvelles personnes sans réponse ce jour-là : {{count}}.",
    },
    effects: {
      without: "Nouvelles personnes sans réponse aujourd’hui",
      waited: "Personnes revenues qui ont dû attendre",
      people: "Personnes avec réponses gratuites",
      signups: "Nouveaux comptes",
      buyers: "Crédits gratuits utilisés aujourd’hui par les acheteurs",
      all: "Tous les crédits gratuits du jour, acheteurs compris",
      allOf: "{{total}} sur {{ceiling}} au plus",
      cost: "Coût des crédits gratuits",
      newPerHour: "Nouvelles personnes servies par heure",
    },
    cause: {
      people:
        "Plus de monde qu’hier à cette heure : {{now}} au lieu de {{before}}.",
      use: "Chacun consomme plus qu’hier : {{now}} crédits au lieu de {{before}}.",
      cap: "Autant de monde et d’usage qu’hier. {{cap}} crédits par jour n’y suffisent pas.",
      unknown: "Aucun usage d’hier pour comparer.",
      group: "{{name}} : {{now}} crédits, hier {{before}}",
    },
    raise: {
      title: "Passer les crédits gratuits à {{cap}} par jour",
      effect:
        "Prend effet tout de suite et reste jusqu’au prochain changement. Coûte au plus {{usd}} de plus par jour.",
      enough: "Au rythme actuel, cela tient jusqu’à la remise à zéro.",
      short:
        "Même ainsi, ils s’épuisent vers {{time}}. Au-delà de {{limit}}, il faut l’accord du propriétaire.",
      link: "Changer la quantité",
    },
    waves: {
      title: "Vérifier si les nouveaux comptes sont de vraies personnes",
      effect:
        "{{now}} nouveaux comptes aujourd’hui, {{before}} hier. Montre les vagues d’inscriptions des 2 derniers jours et ne change rien.",
      link: "Vagues d’inscriptions",
    },
    look: {
      title: "Voir qui utilise les crédits gratuits",
      effect: "Montre les chiffres du jour et ne change rien.",
    },
  },
};
