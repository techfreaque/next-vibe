import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { maintenance: "Maintenance" },
  post: {
    title: "Rattacher le travail des invités à leur compte",
    titleShort: "Travail des invités",
    description:
      "Rattache les résultats Create, les chats et les dossiers créés en invité au compte ouvert par ce visiteur. Un visiteur avec deux comptes n'est pas modifié.",
    submit: "Lancer",
    dryRun: "Simulation",
    dryRunHint: "Affiche ce qui serait déplacé sans rien modifier",
    undoKeys: "Annuler ces éléments",
    undoKeysHint:
      "Clés d'annulation d'un lancement précédent. Ils reviennent à l'invité, rien d'autre ne change.",
    found: "Trouvés",
    changed: "Modifiés",
    accounts: "Comptes",
    rows: "Éléments",
    nothing: "Rien en attente",
    nothingHint:
      "Tous les éléments d'invités au propriétaire certain sont déjà dans leur compte.",
    kindLabel: "Type",
    kind: { studio: "Résultat Create", folder: "Dossier", chat: "Chat" },
    undoKey: "Clé d'annulation",
    account: "Compte",
    success: "Opération terminée",
    errors: {
      validation: {
        title: "Vérifie les clés d'annulation",
        description: "Au moins une clé n'est pas valide.",
      },
      access: {
        title: "Accès refusé",
        description: "Seuls les admins peuvent lancer cette opération.",
      },
      server: {
        title: "Échec de l'opération",
        description:
          "Rien n'a été modifié. La cause figure dans le journal d'erreurs.",
      },
      network: {
        title: "Pas de connexion",
        description: "Vérifie ta connexion et relance.",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Ta saisie n'a pas encore été envoyée.",
      },
    },
  },
};
