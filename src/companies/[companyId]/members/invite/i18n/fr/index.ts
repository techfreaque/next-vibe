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
    invite: "Inviter",
  },
  post: {
    title: "Donner accès",
    titleShort: "Donner accès",
    description:
      "Utilisez l'e-mail avec lequel la personne se connecte. Pas encore de compte ? Après l'envoi, vous obtenez le lien d'inscription à lui transmettre. Aucun e-mail n'est envoyé.",
    companyId: {
      label: "ID de l'entreprise",
      description: "L'entreprise dans laquelle inviter l'utilisateur",
    },
    email: {
      required:
        "Saisissez l'adresse e-mail de la personne, par exemple name@example.com.",
      label: "E-mail de l'utilisateur",
      description: "E-mail de l'utilisateur inscrit à inviter",
      placeholder: "collegue@entreprise.fr",
    },
    role: {
      label: "Rôle",
      description: "Le rôle attribué au nouveau membre",
      placeholder: "Choisir un rôle",
    },
    errors: {
      validation: {
        title: "Erreur de validation",
        description: "Vérifiez l'e-mail et réessayez",
      },
      unauthorized: {
        title: "Non connecté",
        description: "Connectez-vous pour inviter des membres",
      },
      forbidden: {
        title: "Accès refusé",
        description:
          "Le rôle Administrateur ou Propriétaire est requis pour inviter des membres",
      },
      conflict: {
        title: "Déjà membre",
        description:
          "Cette adresse a déjà accès à l’entreprise. Retrouve-la dans la liste de l’équipe pour modifier son accès.",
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
        title: "Utilisateur introuvable",
        description: "Aucun utilisateur inscrit avec cet e-mail",
      },
      unsavedChanges: {
        title: "Modifications non enregistrées",
        description: "Vous avez des modifications non enregistrées",
      },
    },
    success: {
      title: "Invitation traitée",
      description:
        "Si l’e-mail a un compte, cette personne est maintenant membre. Pas encore de compte ? Demandez-lui de s’inscrire avec cet e-mail, puis invitez-la à nouveau.",
    },
    response: {
      email: "E-mail",
      role: "Rôle",
    },
    widget: {
      notInTeam: "Pas encore d'accès",
      notInTeamHint:
        "{{email}} ne fait pas encore partie de l'équipe. Envoie-lui le lien. Dès son inscription avec cette adresse, donne-lui de nouveau accès ici.",
      copySignup: "Copier le lien d'inscription",
      signupCopied: "Lien copié",
      checkAccess: "Vérifier l’accès",
      granted: "Accès accordé",
      grantedHint:
        "{{person}} a désormais accès à l’entreprise avec le rôle {{role}}.",
      back: "Retour aux membres",
      invited: "Invitation traitée",
      invitedHint:
        "Si {{email}} a un compte, cette personne est maintenant membre. Pas encore de compte ? Demandez-lui de s’inscrire avec cet e-mail, puis invitez-la à nouveau.",
    },
  },
};
