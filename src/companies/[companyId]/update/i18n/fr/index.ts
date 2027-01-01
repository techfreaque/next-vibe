import { translations as companyTranslations } from "@/companies/i18n/fr";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    companyType: companyTranslations.enums.companyType,
    companyMemberRole: {
      owner: "Propriétaire",
      admin: "Administrateur",
      member: "Membre",
      accountant: "Comptable",
      viewer: "Lecteur",
    },
  },
  tags: {
    companies: "Entreprises",
    update: "Modifier",
    management: "Gestion",
  },
  patch: {
    logo: {
      label: "Logo",
      description:
        "Affiché sur vos factures, avoirs et devis. PNG, JPG, WebP ou SVG.",
      remove: "Retirer le logo",
      removed: "Le logo sera retiré à l'enregistrement.",
      notReadable:
        "Ce fichier n'est pas une image lisible. Choisissez un PNG, JPG, WebP ou SVG.",
    },
    title: "Modifier l'entreprise",
    titleShort: "Modifier l'entreprise",
    description:
      "Nom, adresse, numéros fiscaux et logo de votre entreprise. Propriétaires et administrateurs peuvent les modifier.",
    companyId: {
      label: "ID de l'entreprise",
      description: "L'entreprise à modifier",
    },
    name: {
      label: "Nom de l'entreprise",
      description: "Raison sociale de l'entreprise",
      placeholder: "Acme SAS",
    },
    type: {
      label: "À qui vends-tu ?",
      description: "Modèle commercial",
      placeholder: "Choisir un type",
    },
    vatNumber: {
      label: "N° de TVA",
      description: "Numéro de TVA intracommunautaire",
      placeholder: "DE123456789",
    },
    sections: {
      additional: "Autres informations sur l’entreprise",
      identity: "Identité juridique et fiscale",
      address: "Adresse du siège",
      contact: "Coordonnées",
    },
    taxId: {
      label: "Numéro fiscal",
      description: "Identifiant fiscal national",
      placeholder: "123456789",
    },
    registrationNumber: {
      label: "Numéro d'immatriculation",
      description: "SIREN, RCS ou identifiant légal",
      placeholder: "RCS Paris 123 456 789",
    },
    fiscalYearStart: {
      label: "Début de l'exercice fiscal",
      description: "Premier mois de l'exercice comptable",
      placeholder: "Janvier",
    },
    addressLine1: {
      label: "Adresse",
      description: "Rue et numéro du siège social",
      placeholder: "",
    },
    addressLine2: {
      label: "Complément d'adresse",
      description: "Bâtiment, étage ou mention complémentaire",
      placeholder: "",
    },
    postalCode: {
      label: "Code postal",
      description: "Code postal du siège",
      placeholder: "",
    },
    city: {
      label: "Ville",
      description: "Ville ou commune",
      placeholder: "",
    },
    region: {
      label: "Région",
      description: "Région ou département (facultatif)",
      placeholder: "",
    },
    country: {
      label: "Pays",
      description: "Pays d'immatriculation",
      placeholder: "Choisir un pays",
    },
    currency: {
      label: "Devise par défaut",
      description: "Devise principale de facturation",
      placeholder: "EUR",
    },
    email: {
      label: "E-mail de l'entreprise",
      description: "E-mail professionnel principal",
      placeholder: "contact@entreprise.fr",
    },
    phone: {
      label: "Téléphone de l'entreprise",
      description: "Téléphone professionnel principal",
      placeholder: "+43 1 234 5678",
    },
    website: {
      label: "Site web",
      description: "URL du site web de l'entreprise",
      placeholder: "https://entreprise.fr",
    },
    errors: {
      validation: {
        title: "Erreur de validation",
        description: "Vérifiez le formulaire et réessayez",
      },
      unauthorized: {
        title: "Non connecté",
        description: "Connectez-vous pour modifier l'entreprise",
      },
      forbidden: {
        title: "Accès refusé",
        description:
          "Le rôle Administrateur ou Propriétaire est requis pour modifier l'entreprise",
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
      title: "Entreprise mise à jour",
      description: "Informations de l'entreprise enregistrées",
    },
    response: {
      id: "ID de l'entreprise",
      name: "Nom de l'entreprise",
    },
    widget: {
      next: "Les modifications de {{name}} sont enregistrées. Tu peux les consulter ou créer une facture.",
      back: "Retour",
      successLabel: "Entreprise mise à jour",
      viewCompany: "Voir l'entreprise",
    },
  },
};
