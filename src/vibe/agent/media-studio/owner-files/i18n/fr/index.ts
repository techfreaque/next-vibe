import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    support: "Support",
  },
  fields: {
    owner: {
      label: "Propriétaire",
      description:
        "ID de l'utilisateur ou du lead à qui appartient le fichier.",
    },
    file: {
      label: "Fichier",
      description: "Référence du fichier dans la liste : dossier/nom.",
    },
  },
  get: {
    title: "Trouver les fichiers générés d'un utilisateur",
    titleShort: "Fichiers utilisateur",
    description:
      "Affiche les images, vidéos et sons enregistrés d'un utilisateur ou d'un invité : heure, modèle, taille et coût. Ni prompt ni aperçu. Pour ceux qui ont payé sans pouvoir accéder à leur fichier.",
    fields: {
      owner: {
        label: "Utilisateur, invité ou débit",
        description:
          "ID utilisateur, e-mail, ID de lead, ID de génération ou ID du débit.",
      },
      page: "Page",
      lookup: "Trouvé par",
      userId: "ID utilisateur",
      leadId: "ID de lead",
      sharedLeads: "Navigateurs partagés",
      createdAt: "Créé",
      kind: "Type",
      size: "Taille",
      model: "Modèle",
      credits: "Crédits",
      hidden: "Non affichés",
    },
    success: {
      title: "Fichiers trouvés",
      description:
        "Les fichiers enregistrés du propriétaire figurent ci-dessous.",
    },
  },
  post: {
    title: "Créer un lien vers le fichier d'un utilisateur",
    titleShort: "Lien vers le fichier",
    description:
      "Crée un lien de téléchargement vers un fichier enregistré, valable 7 jours, à envoyer à son propriétaire. Chaque lien est consigné avec l'admin, le propriétaire et le fichier.",
    fields: {
      url: "Lien de téléchargement",
      expiresAt: "Valable jusqu'au",
    },
    success: {
      title: "Lien créé",
      description:
        "Envoie-le uniquement au propriétaire. Toute personne qui a le lien peut ouvrir le fichier.",
    },
  },
  widget: {
    search: "Chercher les fichiers",
    previous: "Précédent",
    next: "Suivant",
    pageOf: "Page {{page}} sur {{count}}",
    empty: {
      title: "Aucun fichier généré",
      message:
        "Rien n'est enregistré pour ce propriétaire ou ce débit. Les fichiers anciens échappent parfois à la recherche par débit : cherche par ID utilisateur ou de lead.",
    },
    sharedHint:
      "Plusieurs comptes se sont connectés sur ces navigateurs : leurs fichiers ne figurent pas ici. Cherche l'ID de lead ou le débit lui-même :",
    hidden:
      "Fichiers importés ou supprimés non affichés sur cette page : {{count}}.",
    createLink: "Créer un lien de 7 jours",
    copy: "Copier le lien",
    copied: "Copié",
    copyFailed: "Échec de la copie. Sélectionne le lien et copie-le à la main.",
    validUntil: "Valable jusqu'au {{date}}",
    byTime: "associé d'après l'heure",
    credits: "{{credits}} crédits",
    unknownModel: "Modèle inconnu",
    privacy:
      "Métadonnées uniquement. Les créations des utilisateurs restent privées.",
    allFiles: "Tous les fichiers de ce propriétaire",
    lookup: {
      user: "Utilisateur",
      lead: "Invité ou navigateur",
      generation: "Génération",
      charge: "Débit",
    },
    kind: {
      image: "Image",
      video: "Vidéo",
      audio: "Audio",
      other: "Autre",
    },
  },
  errors: {
    unauthorized: {
      title: "Connexion requise",
      description: "Connecte-toi avec un compte administrateur.",
    },
    forbidden: {
      title: "Réservé aux admins",
      description:
        "Seuls les admins peuvent chercher des fichiers et créer des liens.",
    },
    server: {
      title: "Échec de la recherche",
      description: "La cause figure dans les logs du serveur.",
    },
    unknown: {
      title: "Un problème est survenu",
      description: "La cause figure dans les logs du serveur.",
    },
    validation: {
      title: "Vérifie ta saisie",
      description:
        "Saisis un ID d'utilisateur, de lead, de génération ou de débit, ou une adresse e-mail.",
    },
    notFound: {
      title: "Propriétaire introuvable",
      description:
        "Aucun utilisateur, lead, génération ou débit ne correspond.",
    },
    conflict: {
      title: "Fichier modifié",
      description: "Relance la recherche pour voir les fichiers actuels.",
    },
    network: {
      title: "Erreur réseau",
      description: "La requête n'a pas atteint le serveur. Réessaie.",
    },
    unsaved: {
      title: "Modifications non enregistrées",
      description: "Envoie ou abandonne d'abord le formulaire.",
    },
    fileNotFound:
      "Ce fichier généré n'est pas dans le stockage. Il a peut-être été supprimé.",
    ownerMismatch:
      "Ce fichier n'appartient pas à ce propriétaire. Aucun lien n'a été créé.",
  },
};
