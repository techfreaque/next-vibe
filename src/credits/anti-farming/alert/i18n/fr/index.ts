import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  cases: {
    wave: {
      subject: "{{count}} inscriptions automatiques le {{day}}",
      summary:
        "Un script a créé {{count}} comptes le {{day}}. Il y a eu {{all}} inscriptions ce jour-là, contre {{normal}} en temps normal.",
      ifNothing:
        "Il ne se passe rien de plus. Les comptes partagent un seul quota gratuit et les achats marchent toujours.",
    },
    limits: {
      subject:
        "Limites de crédits gratuits atteintes {{count}} fois en une heure",
      summary:
        "En une heure, {{count}} tentatives depuis {{networks}} réseaux ont buté sur nos limites de crédits gratuits. Les limites ont tenu.",
      ifNothing:
        "Rien ne tombe en panne. Chacun peut toujours s'inscrire et acheter.",
    },
  },
  cause: {
    unopened:
      "Des codes d'inscription ont été demandés sans que notre application ait jamais tourné dans un navigateur. Seul un script fait cela.",
    pattern:
      "Les comptes ont été créés de la même façon en peu de temps : {{label}}",
    limits: "Le plus souvent : {{limit}} ({{network}}).",
  },
  limit: {
    accounts: "trop de comptes sur un réseau",
    signups: "trop d'inscriptions sur un réseau",
    hosting: "trop de comptes chez un même hébergeur",
    visitors: "trop de visiteurs sur une adresse",
    related: "les visiteurs liés partagent un seul quota",
  },
  steps: {
    shared: {
      title: "Les comptes partagent un seul quota gratuit",
      effect:
        "Ils ne peuvent pas multiplier les crédits gratuits. Les crédits achetés restent sur chaque compte et personne n'est bloqué.",
    },
    look: {
      title: "Vérifier qu'il n'y a pas de vraies personnes",
      effect:
        "Montre la vague et combien de ses comptes servent vraiment. Ne change rien.",
      link: "Ouvrir les vagues",
    },
    undo: {
      title: "Libérer la vague si ce sont de vraies personnes",
      effect:
        "Chaque compte retrouve son propre quota gratuit et la règle laisse cette vague tranquille pour de bon.",
      link: "Ouvrir la libération",
    },
    report: {
      title: "Regarder les réseaux",
      effect:
        "Vérifier si une école ou une entreprise en fait partie. Ne change rien.",
      link: "Ouvrir le rapport",
    },
  },
  figures: {
    accounts: "Comptes",
    credits: "Crédits gratuits utilisés",
    cost: "Coût pour nous",
    signups: "Inscriptions ce jour-là",
    signals: "Tentatives",
    networks: "Réseaux",
    wave: "Vague",
  },
  tables: {
    networks: "Réseaux",
    limit: "Limite",
    count: "Tentatives",
  },
  over: {
    subject: "Résolu : {{subject}}",
    wave: "Aucun compte ne s'est ajouté. Au final, {{count}} comptes ont utilisé {{credits}} crédits gratuits, qui nous ont coûté {{cost}}.",
    limits: "Les tentatives ont cessé. Il n'y a plus rien à faire.",
  },
};
