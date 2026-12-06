import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Rouvrir la période",
  titleShort: "Rouvrir la période",
  description:
    "Levez le verrouillage interne pour reprendre la comptabilisation. Vérifiez d’abord le statut de la clôture de l’exercice.",
  tag: "Période comptable",
  periodId: {
    label: "Période comptable",
    description: "Choisissez une période comptable fermée.",
    placeholder: "Choisir une période",
  },
  closedAt: "Date et heure du verrouillage",
  reason: {
    label: "Motif de la réouverture",
    description: "Indiquez pourquoi la période doit être rouverte.",
  },
  confirm: {
    label:
      "J’ai vérifié qu’il s’agit d’un verrouillage interne et que tous les exercices concernés peuvent encore être modifiés.",
    description:
      "Vérifiez les justificatifs d’approbation et de dépôt avant de confirmer.",
  },
  success: {
    title: "Période rouverte",
    description:
      "Vous pouvez à nouveau passer des écritures. Le motif figure dans l’historique de la période.",
  },
  widget: {
    back: "Retour",
    loading: "Vérification de la période…",
  },
  history: {
    title: "Dernières réouvertures",
    event: "{{reopenedAt}} UTC · Utilisateur {{actor}}",
  },
  errors: {
    unauthorized: {
      title: "Connexion requise",
      description: "Connectez-vous pour rouvrir une période.",
    },
    validation: {
      title: "Confirmation incomplète",
      description:
        "Saisissez un motif et confirmez que la période peut être rouverte.",
    },
    forbidden: {
      title: "Accès refusé",
      description:
        "Seuls les administrateurs et le propriétaire de l’entreprise peuvent rouvrir la période.",
    },
    server: {
      title: "Échec de la réouverture",
      description: "Réessayez ou contactez l’assistance.",
    },
    unknown: {
      title: "Erreur inattendue",
      description: "Réessayez de rouvrir la période.",
    },
    conflict: {
      title: "Réouverture indisponible",
      description:
        "Le verrouillage a changé, une clôture légale est enregistrée ou le verrouillage interne n’a pas pu être vérifié. Rechargez la période.",
    },
    network: {
      title: "Connexion interrompue",
      description: "Vérifiez votre connexion, puis réessayez.",
    },
    notFound: {
      title: "Période indisponible",
      description: "Impossible de charger la période comptable.",
    },
    unsavedChanges: {
      title: "Modifications non enregistrées",
      description: "Votre motif n’a pas encore été enregistré.",
    },
  },
};
