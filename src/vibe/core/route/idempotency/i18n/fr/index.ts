import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  cleanup: {
    tag: "Maintenance",
    post: {
      title: "Nettoyage des verrous d'idempotence",
      titleShort: "Nettoyage des verrous",
      description:
        "Supprime par petits lots les verrous d'idempotence de plus de 24 heures",
      container: {
        title: "Résultat du nettoyage",
        description: "Verrous expirés supprimés lors de cette exécution",
      },
      response: {
        deleted: "Verrous supprimés",
        batches: "Lots",
        retentionHours: "Conservation (heures)",
      },
      success: {
        title: "Verrous nettoyés",
        description: "Les verrous d'idempotence expirés ont été supprimés",
      },
    },
    errors: {
      server: {
        title: "Échec du nettoyage",
        description:
          "Impossible de supprimer les verrous d'idempotence expirés. La prochaine exécution réessaiera.",
      },
    },
    name: "Nettoyage des verrous d'idempotence",
    description: "Suppression horaire des verrous d'idempotence expirés",
  },
};
