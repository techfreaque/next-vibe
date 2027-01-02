import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Entreprises",
  tags: {
    companies: "Entreprises",
    create: "Créer",
    list: "Liste",
    get: "Consulter",
    update: "Modifier",
    members: "Membres",
    invite: "Inviter",
    management: "Gestion",
  },
  endpointCategories: {
    companies: "Entreprises",
    companyManagement: "Gestion de l'entreprise",
    companyMembers: "Membres de l'entreprise",
  },
  roleHelp: {
    compare: "Comparer tous les rôles",
    owner:
      "Peut tout faire, changer les rôles et nommer d’autres propriétaires.",
    admin:
      "Dirige l’entreprise avec toi : réglages, accès et validations, plus tout ce que permettent les rôles suivants.",
    accountant:
      "Tient les comptes : factures, factures fournisseurs, banque et comptabilité, plus le travail quotidien d’un membre.",
    member:
      "Fait le travail quotidien : contacts, ventes, achats, stock et caisse. Peut aussi consulter les comptes.",
    viewer:
      "Consulte les comptes, les achats, le stock et les opportunités de vente, et ouvre le profil de l’entreprise. Ne peut rien modifier.",
    booksViewer:
      "Consulte la comptabilité et des états comme le compte de résultat et le bilan. Ne peut ni ouvrir le profil de l’entreprise ni modifier quoi que ce soit.",
  },
  enums: {
    companyType: {
      b2b: "Vente aux professionnels",
      b2c: "Vente aux particuliers",
      individual: "Particulier",
    },
    companyMemberRole: {
      booksViewer: "Consulter les livres uniquement",
      owner: "Propriétaire",
      admin: "Administrateur",
      member: "Membre",
      accountant: "Comptable",
      viewer: "Consulter les livres et les activités de l’entreprise",
    },
  },

  // Shared auth/repository error messages
  auth: {
    errors: {
      noAccess: {
        title:
          "Vous n'avez pas accès à cette entreprise, ou votre rôle ne le permet pas. Choisissez l'une de vos entreprises dans la liste des entreprises.",
      },
      forbidden: {
        title: "Accès refusé",
        description: "Vous n'avez pas le droit d'effectuer cette action",
      },
      notFound: {
        title: "Entreprise introuvable",
        description: "Cette entreprise n'existe pas",
      },
      server: {
        title: "Erreur serveur",
        description: "Une erreur s'est produite. Réessayez",
      },
      patchNotFound: {
        title: "Entreprise introuvable",
        description: "Impossible de trouver l'entreprise à modifier",
      },
      patchServer: {
        title: "Erreur serveur",
        description: "Échec de la mise à jour de l'entreprise",
      },
    },
  },

  // update-role endpoint translations
  updateRole: {
    patch: {
      title: "Modifier le rôle du membre",
      titleShort: "Modifier l’accès",
      description: "Changez le rôle d'un membre. Réservé au Propriétaire.",
      companyId: { label: "ID de l'entreprise", description: "Entreprise" },
      memberId: { label: "ID du membre", description: "Le membre à modifier" },
      role: {
        label: "Nouveau rôle",
        description: "Rôle à attribuer à ce membre",
        placeholder: "Choisir un rôle",
      },
      errors: {
        validation: {
          title: "Erreur de validation",
          description: "Saisie invalide",
        },
        unauthorized: {
          title: "Non connecté",
          description: "Connectez-vous pour modifier les rôles des membres",
        },
        forbidden: {
          title: "Réservé au Propriétaire",
          description:
            "Seul le Propriétaire de l'entreprise peut changer les rôles des membres",
        },
        conflict: { title: "Conflit", description: "Conflit de données" },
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
          title: "Membre introuvable",
          description: "Ce membre n'existe pas dans l'entreprise",
        },
        unsavedChanges: {
          title: "Modifications non enregistrées",
          description: "Vous avez des modifications non enregistrées",
        },
      },
      success: {
        title: "Rôle mis à jour",
        description: "Le rôle du membre a été modifié",
      },
      response: {
        memberId: "ID du membre",
        role: "Nouveau rôle",
      },
      widget: {
        back: "Retour aux membres",
        successLabel: "Rôle mis à jour",
        title: "Changer le rôle du membre",
      },
    },
  },

  // remove endpoint translations
  removeMember: {
    post: {
      title: "Retirer l’accès",
      titleShort: "Retirer l’accès",
      description:
        "Retirez un membre de l'entreprise. Le dernier Propriétaire ne peut pas être retiré.",
      companyId: { label: "ID de l'entreprise", description: "Entreprise" },
      memberId: { label: "ID du membre", description: "Le membre à retirer" },
      errors: {
        validation: {
          title: "Erreur de validation",
          description: "Saisie invalide",
        },
        unauthorized: {
          title: "Non connecté",
          description: "Connectez-vous pour retirer des membres",
        },
        forbidden: {
          title: "Accès refusé",
          description:
            "Rôle Propriétaire ou Administrateur requis. Le dernier Propriétaire ne peut pas être retiré.",
        },
        conflict: {
          title: "Dernier Propriétaire",
          description:
            "Impossible de retirer le dernier Propriétaire de l'entreprise",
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
          title: "Membre introuvable",
          description: "Ce membre n'existe pas dans l'entreprise",
        },
        unsavedChanges: {
          title: "Modifications non enregistrées",
          description: "Vous avez des modifications non enregistrées",
        },
      },
      success: {
        title: "Membre retiré",
        description:
          "Cette personne n’a plus accès à l’entreprise. Tu peux vérifier les accès dans la liste de l’équipe.",
      },
      response: {
        removedMemberId: "ID du membre retiré",
      },
      widget: {
        currentAccess: "Accès actuel",
        revokedHint:
          "{{person}} n’a plus l’accès « {{role}} » dans cette entreprise. Consultez la liste de l’équipe pour voir qui a encore accès.",
        back: "Retour aux membres",
        successLabel: "Accès retiré",
        confirmTitle: "Retirer l’accès?",
        confirmDescription:
          "Confirme pour retirer immédiatement l’accès de cette personne à l’entreprise. Tu pourras lui redonner accès plus tard.",
        confirmButton: "Retirer l’accès",
        cancelButton: "Annuler",
      },
    },
  },
};
