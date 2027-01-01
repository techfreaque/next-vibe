import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: {
    now: "Trop de trafic en ce moment",
    today: "Trop de trafic aujourd'hui",
    share: "Votre part gratuite du jour est utilisée",
    shareSmall: "Votre part gratuite du jour ne suffit plus",
    running: "La réponse précédente est encore en cours",
    open: "Le chat gratuit est rouvert",
    openShare: "Vous avez une nouvelle part gratuite",
  },
  reason: {
    now: "Il y a en ce moment plus d'utilisateurs gratuits que nous ne pouvons en servir.",
    day: "Il y a aujourd'hui plus de monde que nous ne pouvons en servir gratuitement.",
    sameForAll: "C'est pareil pour tous.",
    sameForReturning: "Tous ceux qui ont déjà chatté attendent.",
    sameForOthers: "D'autres que vous attendent aussi.",
    modelsChat:
      "Le chat gratuit avec les grands modèles est en pause pour tous.",
    modelsAny: "L'usage gratuit des grands modèles est en pause pour tous.",
    shareWhy:
      "L'usage gratuit est réparti en une part par jour, pour que beaucoup en profitent.",
    deviceWhy:
      "Le chat gratuit prévoit une part par jour pour chaque appareil et chaque réseau.",
    runningWhy:
      "Cette réponse utilise le reste de vos crédits gratuits. Dès qu'elle est terminée, vous pourrez envoyer ce message.",
    wasPaused: "Un trafic trop élevé l'avait mis en pause.",
  },
  credits: {
    none: "Par ailleurs, vous n'avez plus de crédits gratuits ce mois-ci.",
    renewed: "Vos crédits gratuits sont renouvelés au même moment.",
    keep: "Vous gardez vos {{balance}} crédits gratuits pour les prochains jours.",
    keepUnknown:
      "Vous gardez le reste de vos crédits gratuits pour les prochains jours.",
  },
  when: {
    again: "Il rouvre {{when}}.",
    latest: "Vous pourrez continuer {{when}} au plus tard.",
    soon: "dans moins d'une minute",
    todayAt: "aujourd'hui à {{time}}",
    tomorrowAt: "demain à {{time}}",
    dateAt: "le {{date}} à {{time}}",
  },
  action: {
    sendNow: "Envoyer mon message",
    autoSend: "Envoyer alors mon message",
    keepOpen: "Gardez cette page ouverte",
    sending: "Envoi de votre message.",
    skip: "Sans attendre : {{plan}}, {{price}}/mois",
    signUp: "Inscription gratuite",
    account: "{{credits}} crédits/mois, chat conservé",
    tryModel: "Continuer avec {{model}}",
    notify: "Me prévenir par e-mail",
    booked: "C'est noté. Nous vous écrirons {{when}}.",
  },
  message: "{{title}}. {{text}}",
  bar: "Trafic élevé : en pause",
};
