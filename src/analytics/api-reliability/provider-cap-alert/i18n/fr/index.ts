import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  cases: {
    empty: {
      subject: "{{provider}} refuse nos requêtes : plus de crédit",
      summary:
        "{{provider}} refuse nos requêtes, car notre crédit y est épuisé. Nous ne pouvons pas lire ce solde nous-mêmes.",
    },
    outage: {
      subject: "{{model}} ne répond plus via {{provider}}",
      summary:
        "{{count}} requêtes ont échoué en {{hours}}, aucune n'est passée. {{others}}",
    },
    near: {
      subject: "{{provider}} : {{percent}} de la limite du jour utilisés",
      summary:
        "{{spent}} sur {{cap}} sont dépensés aujourd'hui. À la limite, {{provider}} refuse tout jusqu'à minuit UTC.",
    },
    cap: {
      subject: "{{provider}} a atteint sa limite du jour",
      summary:
        "{{provider}} refuse nos requêtes jusqu'à minuit UTC, car notre clé a atteint sa limite du jour. Dépensé aujourd'hui : {{spent}}.",
    },
  },
  others: {
    some: "D'autres fournisseurs l'ont aussi : {{names}}.",
    none: "Aucun autre fournisseur ne l'a, donc personne ne peut l'utiliser.",
  },
  cause: {
    empty:
      "{{provider}} indique lui-même que notre crédit ne couvre pas la requête.",
    concurrency:
      "{{provider}} n'accepte pas plus de requêtes en même temps (429).",
    context:
      "Les requêtes sont plus longues que ce qu'accepte {{provider}} (400).",
    worker: "{{provider}} n'a pas de machine libre pour cela (546).",
    stream: "{{provider}} interrompt ses réponses.",
    http: "{{provider}} répond par l'erreur {{status}}.",
    cap: "La limite est réglée dans notre compte chez {{provider}}, pas dans notre application.",
  },
  ifNothing: {
    empty: "Les modèles que seul {{provider}} propose restent en panne.",
    some: "Chaque requête perd d'abord du temps chez {{provider}}.",
    none: "Quiconque choisit {{model}} reçoit une erreur.",
    cap: "Les modèles que seul {{provider}} propose échouent jusqu'à minuit UTC.",
  },
  steps: {
    topUp: {
      title: "Recharger {{provider}}",
      effect:
        "Les modèles répondent de nouveau quelques minutes après le paiement.",
    },
    errors: {
      title: "Lire les messages d'erreur",
      effect: "Montre les erreurs de ce modèle. Ne change rien.",
      link: "Ouvrir les erreurs",
    },
    provider: {
      title: "Vérifier notre compte chez {{provider}}",
      effect: "Chercher une panne, une limite ou un nouveau nom de modèle.",
      link: "Ouvrir {{provider}}",
    },
    off: {
      title: "Retirer le modèle de {{provider}}",
      effect:
        "Désactiver cette route dans la liste des modèles et publier la version.",
      undo: "Réactiver la route.",
    },
    raise: {
      title: "Relever ou supprimer la limite du jour",
      effect:
        "À régler dans notre compte chez {{provider}}. Les modèles répondent de nouveau aussitôt.",
    },
  },
  figures: {
    failed: "Requêtes échouées",
    spent: "Dépensé aujourd'hui",
    cap: "Limite du jour",
    route: "Route",
  },
  over: {
    empty:
      "{{provider}} n'a refusé aucune requête faute de crédit depuis {{hours}}.",
    unused:
      "Rien n'est passé par {{provider}} vers {{model}} depuis {{hours}} : impossible de dire s'il répond de nouveau.",
    subject: "Résolu : {{subject}}",
    outage: "{{model}} répond de nouveau via {{provider}}.",
    cap: "Depuis minuit UTC, la limite repart de zéro.",
  },
};
