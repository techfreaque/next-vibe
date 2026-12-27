import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  mail: {
    subject: "Plafond quotidien de l’offre gratuite atteint à {{percent}}",
    hourly: "Offre gratuite : {{trigger}}",
    full: "Quota horaire épuisé",
    refused: "Le quota horaire a entraîné des refus",
    step: "Tranche en cours épuisée",
    reopen: "Des demandes ont attendu l’heure suivante",
    usage: "{{used}} crédits quotidiens utilisés sur {{cap}} ({{percent}}).",
    checked: "Vérifié à {{time}} UTC.",
    reset: "Le quota quotidien se réinitialise à {{time}} UTC.",
    cost: "Coût fournisseur estimé : {{used}} consommés, {{cap}} au plafond.",
    coverage:
      "Le prix fournisseur est connu pour {{priced}} crédits sur {{total}}. Le reste est estimé au tarif standard avant majoration.",
    raise: "Pour relever le plafond quotidien, exécutez {{command}}.",
    top: "Principaux consommateurs de crédits",
    pools: "Groupes",
    users: "Comptes connectés",
    leads: "Visiteurs",
    consumers: "{{group}} avec une consommation enregistrée : {{count}}",
    effect:
      "Une fois le plafond atteint, les visiteurs et les comptes sans crédits payants retrouvent leur solde gratuit après la réinitialisation. Les crédits payants restent utilisables.",
    early:
      "Une demande peut être refusée plus tôt si son coût estimé dépasse le quota restant.",
    slots: "Quotas horaires (UTC) répartis en {{steps}} tranches",
    elapsed: "Premier dépassement constaté ou refus après {{minutes}} min",
    refusals: "Refus",
    stepWait: "Attentes jusqu’à la tranche suivante",
    reopenWait: "Attentes jusqu’à l’heure suivante",
  },
  quotaAlertTitle: "Alerte de quota gratuit",
  action: "Vérifier la consommation",
  description:
    "Thea envoie un e-mail à l’équipe technique dès que la consommation de crédits gratuits atteint 80 % ou 100 % du plafond quotidien.",
  alertsSent: "Alertes envoyées",
  success: {
    title: "Consommation vérifiée",
    description: "La vérification est terminée.",
  },
  errors: {
    failed: {
      title: "Impossible de vérifier la consommation",
      description:
        "Consultez les journaux du serveur pour en connaître la cause.",
    },
  },
};
