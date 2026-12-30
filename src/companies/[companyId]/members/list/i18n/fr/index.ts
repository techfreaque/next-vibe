import { translations as companyTranslations } from "@/companies/i18n/fr";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    companyType: companyTranslations.enums.companyType,
    companyMemberRole: companyTranslations.enums.companyMemberRole,
  },
  tags: {
    companies: "Entreprises",
    members: "Membres",
    list: "Liste",
  },
  record: {
    title: "Membre de l’équipe",
    description: "Consultez le rôle et les accès de ce membre.",
    notFound: "Membre introuvable",
  },
  get: {
    search: "Nom ou partie de l’adresse e-mail",
    title: "Accès à l’entreprise",
    titleShort: "Accès à l’entreprise",
    description: "Liste de tous les membres de cette entreprise",
    companyId: {
      label: "ID de l'entreprise",
      description: "L'entreprise dont vous voulez lister les membres",
    },
    errors: {
      validation: {
        title: "Erreur de validation",
        description: "ID d'entreprise invalide",
      },
      unauthorized: {
        title: "Non connecté",
        description: "Connectez-vous pour voir les membres de l'entreprise",
      },
      forbidden: {
        title: "Accès refusé",
        description: "Vous n'êtes pas membre de cette entreprise",
      },
      conflict: {
        title: "Conflit",
        description: "Conflit de données",
      },
      server: {
        title: "Erreur serveur",
        description: "Une erreur s'est produite. Réessayez",
      },
      unknown: {
        title: "Erreur inconnue",
        description: "Une erreur inattendue s'est produite",
      },
      network: {
        title: "Erreur réseau",
        description: "Vérifiez votre connexion et réessayez",
      },
      notFound: {
        title: "Entreprise introuvable",
        description: "Cette entreprise n'existe pas",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Vous avez des modifications non enregistrées",
      },
    },
    success: {
      title: "Membres chargés",
      description: "Liste des membres récupérée",
    },
    response: {
      id: "ID du membre",
      userId: "ID de l'utilisateur",
      email: "E-mail",
      name: "Nom",
      role: "Rôle",
      isActive: "Actif",
      joinedAt: "Arrivé le",
    },
    widget: {
      title: "Accès à l’entreprise",
      invite: "Donner accès",
      updateRole: "Modifier l’accès",
      remove: "Retirer l’accès",
      active: "Actif",
      inactive: "Inactif",
      empty: {
        title: "Aucun membre pour l'instant",
        hint: "Invitez vos collègues à gérer avec vous la comptabilité et les opérations de cette entreprise.",
      },
    },
  },
  personAccess: {
    title: "Autorisations",
    books: "Consulter les livres",
    booksHint: "Peut consulter les recettes et dépenses de l’entreprise.",
    otherAreas: "Autres espaces de l’entreprise",
    noAccess: "Aucun accès",
    grant: "Donner accès",
    revoke: "Retirer l’accès",
    granted: "{{email}} peut maintenant consulter les livres.",
    revoked: "{{email}} n’a plus accès aux livres.",
    failed:
      "Impossible de confirmer la modification pour {{email}}. Vérifiez l’accès et réessayez.",
    check: "Vérifier l’accès",
    team: "Voir l’équipe",
    more: "Gérer tous les accès",
    loading: "Chargement des accès…",
    loadFailed: "Impossible de charger les accès.",
    retry: "Réessayer",
  },
};
