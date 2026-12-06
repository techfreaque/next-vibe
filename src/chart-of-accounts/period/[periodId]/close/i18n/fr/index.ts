import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Clôturer la période",
    titleShort: "Clôturer",
    description:
      "Clôture une période comptable une fois toutes les écritures en brouillon validées ou supprimées.",
    periodId: {
      label: "Période comptable",
      description: "Choisissez la période ouverte à clôturer",
      placeholder: "Choisir une période",
    },
    errors: {
      unauthorized: {
        title: "Connexion requise",
        description: "Veuillez vous connecter pour continuer",
      },
      validation: {
        title: "Erreur de saisie",
        description: "Choisissez une période comptable valide",
      },
      forbidden: {
        title: "Accès refusé",
        description:
          "Le rôle comptable est requis pour clôturer une période",
      },
      server: {
        title: "Erreur serveur",
        description: "Impossible de clôturer la période",
      },
      unknown: {
        title: "Erreur inattendue",
        description: "Une erreur imprévue est survenue",
      },
      conflict: {
        title: "Brouillons en attente",
        description:
          "Toutes les écritures doivent être validées avant la clôture",
      },
      network: {
        title: "Erreur réseau",
        description: "Impossible de joindre le serveur",
      },
      notFound: {
        title: "Introuvable",
        description: "Période comptable introuvable",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Vous avez des modifications non enregistrées",
      },
    },
    success: {
      title: "Période clôturée",
      description: "La période comptable a été clôturée",
    },
    widget: {
      closeNamed: "Clôturer {{name}}",
      draftCount: "Écritures en brouillon",
      reviewDrafts: "Vérifier les brouillons",
      checkingPeriod: "Vérification de la période…",
      checkingDrafts: "Vérification des écritures en brouillon…",
      previewFailed: "Impossible de charger les détails de la période",
      draftCheckFailed: "Impossible de vérifier les écritures en brouillon",
      alreadyClosedTitle: "Période déjà clôturée",
      alreadyClosedMessage:
        "Cette période comptable est déjà clôturée. Aucune autre action n’est nécessaire.",
      notOpenTitle: "Impossible de clôturer cette période",
      notOpenMessage:
        "Seule une période comptable ouverte peut être clôturée. Une période verrouillée ne peut pas être clôturée à nouveau.",
      draftsBlocking:
        "{{count}} écritures en brouillon restent ouvertes sur cette période. Validez-les ou supprimez-les avant de clôturer.",
      unbalancedWarning:
        "Les débits et crédits validés ne sont pas équilibrés pour cette période. Vérifiez la balance générale et le contrôle des écritures avant de clôturer.",
      closedLabel: "Clôturée",
      failedLabel: "Échec",
      confirmTitle: "Clôturer la période comptable ?",
      confirmDescription:
        "Une fois la période fermée, il faut qu’un administrateur habilité la rouvre pour passer de nouvelles écritures.",
      confirmButton: "Oui, clôturer la période",
      cancelButton: "Annuler",
    },
  },
  title: "Clôturer la période",
  description: "Clôturer une période comptable",
  category: "Plan comptable",
  tag: "Période",
};
