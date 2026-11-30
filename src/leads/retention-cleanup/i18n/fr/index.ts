import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "Maintenance",
  },
  post: {
    title: "Nettoyage des leads inactifs",
    titleShort: "Nettoyer les leads",
    description:
      "Supprime les données des visiteurs (IP, user agent, appareil) et leurs sessions après 12 mois d'inactivité, s'ils n'ont jamais eu de compte. Abonnés à la newsletter, crédits payés, contacts CRM et contenus publiés sont toujours conservés.",
    container: {
      title: "Nettoyage des leads inactifs",
      description: "Prévisualiser le nettoyage planifié",
    },
    fields: {
      batchSize: {
        label: "Suppressions max.",
        description:
          "Nombre maximal de leads supprimés par exécution. Le reste attend la suivante.",
      },
      dryRun: {
        label: "Simulation",
        description: "Compter les leads concernés sans rien supprimer",
      },
    },
    response: {
      cutoff: "Date limite",
      leadsScanned: "Leads analysés",
      eligibleLeads: "Leads concernés",
      leadsDeleted: "Leads supprimés",
      sessionsDeleted: "Sessions supprimées",
      relatedRowsDeleted: "Lignes liées supprimées",
      skippedAccountLinked: "Conservé : lié à un compte",
      skippedNotGuest: "Conservé : pas un simple visiteur",
      skippedNewsletter: "Conservé : abonné à la newsletter",
      skippedPaidCredits: "Conservé : crédits payés",
      skippedCrm: "Conservé : contact CRM",
      skippedPublished: "Conservé : contenu publié",
      skippedRecentActivity: "Conservé : actif ces 12 derniers mois",
      skippedComponentTooLarge: "Conservé : groupe de leads trop grand",
      skippedChanged: "Conservé : modifié pendant l'exécution",
      deferred: "Reporté à la prochaine exécution",
      failed: "Échecs",
      scanComplete: "Analyse terminée",
      executionTimeMs: "Durée d'exécution (ms)",
    },
    success: {
      title: "Nettoyage terminé",
      description: "Analyse des leads terminée",
    },
  },
  errors: {
    scheduledOnly:
      "Seule la tâche planifiée de production peut supprimer des leads.",
    failed: "Échec du nettoyage des leads : {{error}}",
    server: {
      title: "Erreur de nettoyage",
      description: "Échec du nettoyage des leads",
    },
  },
  task: {
    name: "Nettoyage des leads inactifs",
    description:
      "Suppression quotidienne des visiteurs inactifs depuis 12 mois qui n'ont jamais créé de compte",
  },
};
